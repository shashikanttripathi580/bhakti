const SAFE_USER_KEY_PATTERN = /^[a-zA-Z0-9_.+:@-]{4,140}$/;

export interface AppUserRow {
  user_key: string;
  name: string;
  email: string;
  photo_url: string;
  auth_provider: string;
  platform: string;
  app_version: string;
  last_seen_at: number;
  created_at: number;
}

export async function handleSyncUser(
  request: Request,
  env: Env
): Promise<{ status: number; body: Record<string, unknown> }> {
  let payload: Record<string, unknown> | null = null;
  try {
    const contentLength = Number(request.headers.get('content-length') || '0');
    if (contentLength > 4096) {
      return { status: 413, body: { error: 'Payload too large' } };
    }
    payload = (await request.json()) as Record<string, unknown>;
  } catch {
    return { status: 400, body: { error: 'Invalid JSON payload' } };
  }

  const userKey = typeof payload?.userKey === 'string' ? payload.userKey.trim().slice(0, 140) : '';
  const name = typeof payload?.name === 'string' ? payload.name.trim().slice(0, 80) : '';
  if (!SAFE_USER_KEY_PATTERN.test(userKey) || !name) {
    return { status: 400, body: { error: 'Valid userKey and name are required' } };
  }

  const email = typeof payload?.email === 'string' ? payload.email.trim().toLowerCase().slice(0, 140) : '';
  const photoUrl = typeof payload?.photoUrl === 'string' ? payload.photoUrl.trim().slice(0, 1000) : '';
  const rawProvider = payload?.authProvider;
  const authProvider =
    rawProvider === 'google' ? 'google' : rawProvider === 'guest' ? 'guest' : 'name';
  const rawPlatform = typeof payload?.platform === 'string' ? payload.platform.trim().toLowerCase() : 'android';
  const platform = ['android', 'ios', 'web'].includes(rawPlatform) ? rawPlatform : 'android';
  const appVersion = typeof payload?.appVersion === 'string' ? payload.appVersion.trim().slice(0, 32) : '';

  const now = Math.floor(Date.now() / 1000);

  await env.DB.prepare(
    `INSERT INTO app_users (
       user_key, name, email, photo_url, auth_provider, platform, app_version, last_seen_at, created_at
     ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?8)
     ON CONFLICT(user_key) DO UPDATE SET
       name = excluded.name,
       email = CASE WHEN excluded.email != '' THEN excluded.email ELSE app_users.email END,
       photo_url = CASE WHEN excluded.photo_url != '' THEN excluded.photo_url ELSE app_users.photo_url END,
       auth_provider = excluded.auth_provider,
       platform = excluded.platform,
       app_version = CASE WHEN excluded.app_version != '' THEN excluded.app_version ELSE app_users.app_version END,
       last_seen_at = excluded.last_seen_at`
  )
    .bind(userKey, name, email, photoUrl, authProvider, platform, appVersion, now)
    .run();

  return { status: 200, body: { ok: true } };
}

export async function getAdminUsersPayload(env: Env): Promise<{
  users: Record<string, unknown>[];
  stats: {
    totalUsers: number;
    googleUsers: number;
    nameUsers: number;
    active24h: number;
    active7d: number;
  };
}> {
  const { results } = await env.DB.prepare(
    `SELECT user_key, name, email, photo_url, auth_provider, platform, app_version, last_seen_at, created_at
     FROM app_users
     ORDER BY last_seen_at DESC
     LIMIT 500`
  ).all<AppUserRow>();

  const now = Math.floor(Date.now() / 1000);
  const cutoff24h = now - 86_400;
  const cutoff7d = now - 86_400 * 7;

  let googleUsers = 0;
  let nameUsers = 0;
  let active24h = 0;
  let active7d = 0;

  const users = (results ?? []).map((row) => {
    if (row.auth_provider === 'google') googleUsers += 1;
    else nameUsers += 1;
    if (row.last_seen_at >= cutoff24h) active24h += 1;
    if (row.last_seen_at >= cutoff7d) active7d += 1;

    return {
      userKey: row.user_key,
      name: row.name,
      email: row.email,
      photoUrl: row.photo_url,
      authProvider: row.auth_provider,
      platform: row.platform,
      appVersion: row.app_version,
      lastSeenAt: row.last_seen_at,
      createdAt: row.created_at,
    };
  });

  return {
    users,
    stats: {
      totalUsers: users.length,
      googleUsers,
      nameUsers,
      active24h,
      active7d,
    },
  };
}
