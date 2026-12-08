const SESSION_COOKIE_NAME = 'bhakti_admin_session';
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

const encoder = new TextEncoder();

function toExactBuffer(bytes: Uint8Array): ArrayBuffer {
  const buf = new ArrayBuffer(bytes.byteLength);
  new Uint8Array(buf).set(bytes);
  return buf;
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function fromBase64Url(value: string): Uint8Array | null {
  try {
    const padded = value.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((value.length + 3) % 4);
    const binary = atob(padded);
    const buf = new ArrayBuffer(binary.length);
    const out = new Uint8Array(buf);
    for (let i = 0; i < binary.length; i += 1) {
      out[i] = binary.charCodeAt(i);
    }
    return out;
  } catch {
    return null;
  }
}

export async function timingSafeTextEqual(provided: string, expected: string): Promise<boolean> {
  const [providedHash, expectedHash] = await Promise.all([
    crypto.subtle.digest('SHA-256', toExactBuffer(encoder.encode(provided))),
    crypto.subtle.digest('SHA-256', toExactBuffer(encoder.encode(expected))),
  ]);
  const a = new Uint8Array(providedHash);
  const b = new Uint8Array(expectedHash);
  let diff = a.length ^ b.length;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a[i] ^ b[i];
  }
  return diff === 0;
}

async function derivePbkdf2Hex(password: string, saltHex: string): Promise<string> {
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    toExactBuffer(encoder.encode(password)),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const derived = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: toExactBuffer(encoder.encode(saltHex)),
      iterations: 100_000,
      hash: 'SHA-256',
    },
    keyMaterial,
    256
  );
  return Array.from(new Uint8Array(derived))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function hashPasswordForStorage(password: string): Promise<string> {
  const saltBytes = new Uint8Array(16);
  crypto.getRandomValues(saltBytes);
  const saltHex = Array.from(saltBytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  const hashHex = await derivePbkdf2Hex(password, saltHex);
  return `pbkdf2$${saltHex}$${hashHex}`;
}

async function verifyPbkdf2Record(password: string, stored: string): Promise<boolean> {
  const parts = stored.split('$');
  if (parts.length !== 3 || parts[0] !== 'pbkdf2') {
    return false;
  }
  const [, saltHex, expectedHex] = parts;
  const computedHex = await derivePbkdf2Hex(password, saltHex);
  return timingSafeTextEqual(computedHex, expectedHex);
}

export async function isAdminPasswordConfigured(env: Env): Promise<boolean> {
  if ((env.ADMIN_PASSWORD ?? '').trim().length > 0) {
    return true;
  }
  const row = await env.DB.prepare('SELECT value FROM admin_config WHERE key = ?1')
    .bind('password_hash')
    .first<{ value: string }>();
  return Boolean(row?.value);
}

export async function verifyAdminCredentials(env: Env, candidate: string): Promise<boolean> {
  const cleaned = candidate.trim();
  if (!cleaned) {
    return false;
  }

  const storedRow = await env.DB.prepare('SELECT value FROM admin_config WHERE key = ?1')
    .bind('password_hash')
    .first<{ value: string }>();

  if (storedRow?.value) {
    return verifyPbkdf2Record(cleaned, storedRow.value);
  }

  const secretPassword = (env.ADMIN_PASSWORD ?? '').trim();
  if (!secretPassword) {
    return false;
  }

  return timingSafeTextEqual(cleaned, secretPassword);
}

async function getSessionSigningKey(env: Env): Promise<CryptoKey | null> {
  const secret = (env.ADMIN_SESSION_SECRET || env.ADMIN_PASSWORD || '').trim();
  if (!secret) {
    return null;
  }
  return crypto.subtle.importKey(
    'raw',
    toExactBuffer(encoder.encode(secret)),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify']
  );
}

export async function createAdminSessionToken(env: Env): Promise<string | null> {
  const key = await getSessionSigningKey(env);
  if (!key) {
    return null;
  }

  const now = Math.floor(Date.now() / 1000);
  const payload = JSON.stringify({
    sub: 'admin',
    jti: crypto.randomUUID(),
    iat: now,
    exp: now + SESSION_TTL_SECONDS,
  });
  const payloadB64 = toBase64Url(encoder.encode(payload));
  const signature = await crypto.subtle.sign('HMAC', key, toExactBuffer(encoder.encode(payloadB64)));
  const sigB64 = toBase64Url(new Uint8Array(signature));
  return `${payloadB64}.${sigB64}`;
}

function readCookieValue(cookieHeader: string | null, name: string): string | null {
  if (!cookieHeader) return null;
  const pairs = cookieHeader.split(';');
  for (const pair of pairs) {
    const idx = pair.indexOf('=');
    if (idx === -1) continue;
    const key = pair.slice(0, idx).trim();
    if (key === name) {
      return pair.slice(idx + 1).trim();
    }
  }
  return null;
}

export async function verifyAdminRequest(request: Request, env: Env): Promise<boolean> {
  const key = await getSessionSigningKey(env);
  if (!key) {
    return false;
  }

  const authHeader = request.headers.get('Authorization');
  const bearerToken =
    authHeader && authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;
  const cookieToken = readCookieValue(request.headers.get('Cookie'), SESSION_COOKIE_NAME);
  const token = bearerToken || cookieToken;

  if (!token) {
    return false;
  }

  const dotIdx = token.indexOf('.');
  if (dotIdx <= 0) {
    return false;
  }

  const payloadB64 = token.slice(0, dotIdx);
  const sigB64 = token.slice(dotIdx + 1);
  const sigBytes = fromBase64Url(sigB64);
  const payloadBytes = fromBase64Url(payloadB64);
  if (!sigBytes || !payloadBytes) {
    return false;
  }

  const validSig = await crypto.subtle.verify(
    'HMAC',
    key,
    toExactBuffer(sigBytes),
    toExactBuffer(encoder.encode(payloadB64))
  );
  if (!validSig) {
    return false;
  }

  try {
    const parsed = JSON.parse(new TextDecoder().decode(payloadBytes)) as {
      sub?: string;
      exp?: number;
    };
    const now = Math.floor(Date.now() / 1000);
    return parsed.sub === 'admin' && typeof parsed.exp === 'number' && parsed.exp > now;
  } catch {
    return false;
  }
}

export function buildSessionCookie(token: string, clear = false): string {
  if (clear) {
    return `${SESSION_COOKIE_NAME}=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0`;
  }
  return `${SESSION_COOKIE_NAME}=${token}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${SESSION_TTL_SECONDS}`;
}
