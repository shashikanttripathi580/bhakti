const SAFE_ID_PATTERN = /^[a-zA-Z0-9_-]{1,80}$/;
const SAFE_MEDIA_KEY_PATTERN = /^(audio|image)_[a-zA-Z0-9_-]{4,100}\.(mp3|m4a|wav|aac|ogg|jpg|jpeg|png|webp)$/i;

const MAX_AUDIO_BYTES = 24 * 1024 * 1024; // 24 MiB (within 25 MiB KV limit)
const MAX_IMAGE_BYTES = 8 * 1024 * 1024; // 8 MiB

const AUDIO_EXT_TO_MIME: Record<string, string> = {
  mp3: 'audio/mpeg',
  m4a: 'audio/mp4',
  aac: 'audio/aac',
  wav: 'audio/wav',
  ogg: 'audio/ogg',
};

const IMAGE_EXT_TO_MIME: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
};

export type CatalogSection = 'aartis' | 'stutis' | 'mantras';

export interface CatalogRow {
  id: string;
  section: CatalogSection;
  sort_order: number;
  title: string;
  deity_name: string;
  aarti_title: string;
  tagline: string;
  type: string;
  url: string;
  thumbnail_url: string;
  mantra_preview: string;
  blessing: string;
  lyrics_json: string;
  audio_kv_key: string;
  image_kv_key: string;
  created_at: number;
  updated_at: number;
}

interface MediaKvMetadata {
  contentType?: string;
  size?: number;
  fileName?: string;
  uploadedAt?: number;
}

function parseLyricsArray(raw: unknown): string[] {
  if (Array.isArray(raw)) {
    return raw.map((line) => (typeof line === 'string' ? line.trimEnd() : String(line)));
  }
  if (typeof raw === 'string') {
    const normalized = raw.replace(/\r\n/g, '\n');
    return normalized.trim().length > 0 ? normalized.split('\n') : [];
  }
  return [];
}

function safeJsonLyrics(lyricsJson: string): string[] {
  try {
    const parsed = JSON.parse(lyricsJson);
    return Array.isArray(parsed) ? parsed.map((line) => String(line)) : [];
  } catch {
    return [];
  }
}

function buildTrackId(section: CatalogSection, title: string): string {
  const prefix = section === 'aartis' ? 'aarti' : section === 'stutis' ? 'stuti' : 'mantra';
  const asciiSlug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 28);
  const rand = crypto.randomUUID().replace(/-/g, '').slice(0, 8);
  return asciiSlug ? `${prefix}_${asciiSlug}_${rand}` : `${prefix}_${rand}`;
}

function detectExtension(fileName: string, mimeType: string, kind: 'audio' | 'image'): string | null {
  const lowerName = fileName.toLowerCase();
  const dotIdx = lowerName.lastIndexOf('.');
  const extFromName = dotIdx >= 0 ? lowerName.slice(dotIdx + 1).trim() : '';

  if (kind === 'audio') {
    if (extFromName && AUDIO_EXT_TO_MIME[extFromName]) {
      return extFromName;
    }
    if (mimeType.includes('mpeg') || mimeType.includes('mp3')) return 'mp3';
    if (mimeType.includes('mp4') || mimeType.includes('m4a')) return 'm4a';
    if (mimeType.includes('aac')) return 'aac';
    if (mimeType.includes('wav')) return 'wav';
    if (mimeType.includes('ogg')) return 'ogg';
    return null;
  }

  if (extFromName && IMAGE_EXT_TO_MIME[extFromName]) {
    return extFromName === 'jpeg' ? 'jpg' : extFromName;
  }
  if (mimeType.includes('jpeg') || mimeType.includes('jpg')) return 'jpg';
  if (mimeType.includes('png')) return 'png';
  if (mimeType.includes('webp')) return 'webp';
  return null;
}

async function deleteUnusedKvKey(env: Env, kvKey: string): Promise<void> {
  if (!kvKey || !SAFE_MEDIA_KEY_PATTERN.test(kvKey)) {
    return;
  }
  const ref = await env.DB.prepare(
    'SELECT id FROM catalog_items WHERE audio_kv_key = ?1 OR image_kv_key = ?1 LIMIT 1'
  )
    .bind(kvKey)
    .first<{ id: string }>();

  if (!ref) {
    await env.MEDIA_KV.delete(kvKey);
  }
}

export async function getPublicCatalogPayload(env: Env): Promise<{
  aartis: Record<string, unknown>[];
  mantras: Record<string, unknown>[];
  stutis: Record<string, unknown>[];
}> {
  const { results } = await env.DB.prepare(
    `SELECT id, section, sort_order, title, deity_name, aarti_title, tagline, type,
            url, thumbnail_url, mantra_preview, blessing, lyrics_json,
            audio_kv_key, image_kv_key, created_at, updated_at
     FROM catalog_items
     ORDER BY sort_order ASC, created_at DESC`
  ).all<CatalogRow>();

  const aartis: Record<string, unknown>[] = [];
  const mantras: Record<string, unknown>[] = [];
  const stutis: Record<string, unknown>[] = [];

  for (const row of results ?? []) {
    const lyrics = safeJsonLyrics(row.lyrics_json);
    if (row.section === 'mantras') {
      mantras.push({
        id: row.id,
        title: row.title,
        type: row.type || 'Mantra',
        url: row.url,
        thumbnailUrl: row.thumbnail_url || undefined,
        lyrics,
      });
    } else {
      const target = row.section === 'stutis' ? stutis : aartis;
      target.push({
        id: row.id,
        title: row.title,
        deityName: row.deity_name || row.title,
        aartiTitle: row.aarti_title || row.title,
        tagline: row.tagline,
        type: row.type || (row.section === 'stutis' ? 'स्तुति' : 'आरती'),
        url: row.url,
        thumbnailUrl: row.thumbnail_url || undefined,
        mantraPreview: row.mantra_preview,
        blessing: row.blessing,
        lyrics,
      });
    }
  }

  return { aartis, mantras, stutis };
}

export async function getAdminCatalogPayload(env: Env): Promise<{
  items: Record<string, unknown>[];
  totalViews: number;
}> {
  const [{ results: rows }, { results: viewRows }] = await Promise.all([
    env.DB.prepare(
      `SELECT id, section, sort_order, title, deity_name, aarti_title, tagline, type,
              url, thumbnail_url, mantra_preview, blessing, lyrics_json,
              audio_kv_key, image_kv_key, created_at, updated_at
       FROM catalog_items
       ORDER BY section ASC, sort_order ASC, created_at DESC`
    ).all<CatalogRow>(),
    env.DB.prepare('SELECT track_id, views, updated_at FROM track_views').all<{
      track_id: string;
      views: number;
      updated_at: number;
    }>(),
  ]);

  const viewsMap = new Map<string, { views: number; updatedAt: number }>();
  let totalViews = 0;
  for (const row of viewRows ?? []) {
    const count = Number.isFinite(row.views) && row.views > 0 ? Math.trunc(row.views) : 0;
    viewsMap.set(row.track_id, { views: count, updatedAt: row.updated_at || 0 });
    totalViews += count;
  }

  const items = (rows ?? []).map((row) => {
    const viewEntry = viewsMap.get(row.id);
    return {
      id: row.id,
      section: row.section,
      sortOrder: row.sort_order,
      title: row.title,
      deityName: row.deity_name,
      aartiTitle: row.aarti_title,
      tagline: row.tagline,
      type: row.type,
      url: row.url,
      thumbnailUrl: row.thumbnail_url,
      mantraPreview: row.mantra_preview,
      blessing: row.blessing,
      lyrics: safeJsonLyrics(row.lyrics_json),
      audioKvKey: row.audio_kv_key,
      imageKvKey: row.image_kv_key,
      views: viewEntry?.views ?? 0,
      viewsUpdatedAt: viewEntry?.updatedAt ?? 0,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  });

  return { items, totalViews };
}

export async function handleMediaGet(
  request: Request,
  env: Env,
  key: string,
  corsHeaders: Record<string, string>
): Promise<Response> {
  if (!SAFE_MEDIA_KEY_PATTERN.test(key)) {
    return new Response('Invalid media key', { status: 400, headers: corsHeaders });
  }

  const { value, metadata } = await env.MEDIA_KV.getWithMetadata<MediaKvMetadata>(
    key,
    'arrayBuffer'
  );

  if (!value) {
    return new Response('Media not found', { status: 404, headers: corsHeaders });
  }

  const totalSize = value.byteLength;
  const contentType =
    metadata?.contentType ||
    (key.startsWith('audio_') ? 'audio/mpeg' : 'image/jpeg');

  const baseHeaders: Record<string, string> = {
    ...corsHeaders,
    'Content-Type': contentType,
    'Accept-Ranges': 'bytes',
    'Cache-Control': 'public, max-age=31536000, immutable',
  };

  const rangeHeader = request.headers.get('Range');
  if (rangeHeader && totalSize > 0) {
    const match = /^bytes=(\d*)-(\d*)$/i.exec(rangeHeader.trim());
    if (!match) {
      return new Response('Invalid Range header', {
        status: 416,
        headers: {
          ...baseHeaders,
          'Content-Range': `bytes */${totalSize}`,
        },
      });
    }

    const rawStart = match[1];
    const rawEnd = match[2];
    let start = rawStart ? Number(rawStart) : 0;
    let end = rawEnd ? Number(rawEnd) : totalSize - 1;

    if (!rawStart && rawEnd) {
      const suffixLength = Number(rawEnd);
      start = Math.max(0, totalSize - suffixLength);
      end = totalSize - 1;
    }

    if (
      !Number.isFinite(start) ||
      !Number.isFinite(end) ||
      start < 0 ||
      end < start ||
      start >= totalSize
    ) {
      return new Response('Range Not Satisfiable', {
        status: 416,
        headers: {
          ...baseHeaders,
          'Content-Range': `bytes */${totalSize}`,
        },
      });
    }

    end = Math.min(end, totalSize - 1);
    const slice = value.slice(start, end + 1);

    return new Response(slice, {
      status: 206,
      headers: {
        ...baseHeaders,
        'Content-Length': String(slice.byteLength),
        'Content-Range': `bytes ${start}-${end}/${totalSize}`,
      },
    });
  }

  return new Response(value, {
    status: 200,
    headers: {
      ...baseHeaders,
      'Content-Length': String(totalSize),
    },
  });
}

export async function handleAdminMediaUpload(
  request: Request,
  env: Env,
  origin: string
): Promise<{ status: number; body: Record<string, unknown> }> {
  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return { status: 400, body: { error: 'Expected multipart/form-data payload' } };
  }

  const fileEntry = formData.get('file');
  const rawKind = formData.get('kind');
  const kind: 'audio' | 'image' = rawKind === 'image' ? 'image' : 'audio';

  if (!(fileEntry instanceof File)) {
    return { status: 400, body: { error: 'Missing file upload field' } };
  }

  const ext = detectExtension(fileEntry.name || '', (fileEntry.type || '').toLowerCase(), kind);
  if (!ext) {
    return {
      status: 400,
      body: {
        error:
          kind === 'audio'
            ? 'Unsupported audio format. Upload MP3, M4A, AAC, WAV, or OGG.'
            : 'Unsupported image format. Upload JPG, PNG, or WEBP.',
      },
    };
  }

  const maxBytes = kind === 'audio' ? MAX_AUDIO_BYTES : MAX_IMAGE_BYTES;
  if (fileEntry.size <= 0 || fileEntry.size > maxBytes) {
    const maxMb = Math.round(maxBytes / (1024 * 1024));
    return {
      status: 413,
      body: { error: `File size must be between 1 byte and ${maxMb} MB.` },
    };
  }

  const contentType =
    kind === 'audio'
      ? AUDIO_EXT_TO_MIME[ext] || 'audio/mpeg'
      : IMAGE_EXT_TO_MIME[ext] || 'image/jpeg';

  const key = `${kind}_${Date.now()}_${crypto.randomUUID().replace(/-/g, '').slice(0, 8)}.${ext}`;
  const buffer = await fileEntry.arrayBuffer();

  await env.MEDIA_KV.put(key, buffer, {
    metadata: {
      contentType,
      size: buffer.byteLength,
      fileName: fileEntry.name.slice(0, 120),
      uploadedAt: Math.floor(Date.now() / 1000),
    } satisfies MediaKvMetadata,
  });

  console.log(
    JSON.stringify({
      event: 'admin_media_uploaded',
      kind,
      key,
      bytes: buffer.byteLength,
    })
  );

  return {
    status: 201,
    body: {
      key,
      url: `${origin}/media/${key}`,
      contentType,
      size: buffer.byteLength,
    },
  };
}

interface CatalogMutationBody {
  id?: string;
  section?: string;
  sortOrder?: number;
  title?: string;
  deityName?: string;
  aartiTitle?: string;
  tagline?: string;
  type?: string;
  url?: string;
  thumbnailUrl?: string;
  mantraPreview?: string;
  blessing?: string;
  lyrics?: unknown;
  audioKvKey?: string;
  imageKvKey?: string;
}

export async function handleUpsertCatalogItem(
  env: Env,
  body: CatalogMutationBody,
  explicitId?: string
): Promise<{ status: number; body: Record<string, unknown> }> {
  const section = body.section?.trim();
  if (section !== 'aartis' && section !== 'stutis' && section !== 'mantras') {
    return { status: 400, body: { error: 'section must be aartis, stutis, or mantras' } };
  }

  const title = (body.title ?? '').trim();
  const url = (body.url ?? '').trim();
  if (!title) {
    return { status: 400, body: { error: 'Title is required' } };
  }
  if (!url || (!url.startsWith('https://') && !url.startsWith('http://'))) {
    return { status: 400, body: { error: 'A valid audio URL or uploaded audio file is required' } };
  }

  const targetId = explicitId ? explicitId.trim() : (body.id ?? '').trim() || buildTrackId(section, title);
  if (!SAFE_ID_PATTERN.test(targetId)) {
    return {
      status: 400,
      body: { error: 'Track ID must be 1-80 letters, numbers, underscores, or hyphens' },
    };
  }

  const existing = await env.DB.prepare('SELECT * FROM catalog_items WHERE id = ?1')
    .bind(targetId)
    .first<CatalogRow>();

  if (explicitId && !existing) {
    return { status: 404, body: { error: 'Track not found' } };
  }

  const now = Math.floor(Date.now() / 1000);
  const sortOrder =
    typeof body.sortOrder === 'number' && Number.isFinite(body.sortOrder)
      ? Math.trunc(body.sortOrder)
      : existing?.sort_order ?? 100;

  const lyrics = parseLyricsArray(body.lyrics);
  const audioKvKey = (body.audioKvKey ?? existing?.audio_kv_key ?? '').trim();
  const imageKvKey = (body.imageKvKey ?? existing?.image_kv_key ?? '').trim();

  await env.DB.prepare(
    `INSERT INTO catalog_items (
       id, section, sort_order, title, deity_name, aarti_title, tagline, type,
       url, thumbnail_url, mantra_preview, blessing, lyrics_json,
       audio_kv_key, image_kv_key, created_at, updated_at
     ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14, ?15, ?16, ?17)
     ON CONFLICT(id) DO UPDATE SET
       section = excluded.section,
       sort_order = excluded.sort_order,
       title = excluded.title,
       deity_name = excluded.deity_name,
       aarti_title = excluded.aarti_title,
       tagline = excluded.tagline,
       type = excluded.type,
       url = excluded.url,
       thumbnail_url = excluded.thumbnail_url,
       mantra_preview = excluded.mantra_preview,
       blessing = excluded.blessing,
       lyrics_json = excluded.lyrics_json,
       audio_kv_key = excluded.audio_kv_key,
       image_kv_key = excluded.image_kv_key,
       updated_at = excluded.updated_at`
  )
    .bind(
      targetId,
      section,
      sortOrder,
      title,
      (body.deityName ?? '').trim() || title,
      (body.aartiTitle ?? '').trim() || title,
      (body.tagline ?? '').trim(),
      (body.type ?? '').trim() || (section === 'mantras' ? 'Mantra' : section === 'stutis' ? 'स्तुति' : 'आरती'),
      url,
      (body.thumbnailUrl ?? '').trim(),
      (body.mantraPreview ?? '').trim(),
      (body.blessing ?? '').trim(),
      JSON.stringify(lyrics),
      audioKvKey,
      imageKvKey,
      existing?.created_at ?? now,
      now
    )
    .run();

  // Clean up replaced KV media blobs if no longer referenced
  if (existing?.audio_kv_key && existing.audio_kv_key !== audioKvKey) {
    await deleteUnusedKvKey(env, existing.audio_kv_key);
  }
  if (existing?.image_kv_key && existing.image_kv_key !== imageKvKey) {
    await deleteUnusedKvKey(env, existing.image_kv_key);
  }

  console.log(
    JSON.stringify({
      event: existing ? 'catalog_item_updated' : 'catalog_item_created',
      id: targetId,
      section,
    })
  );

  return {
    status: existing ? 200 : 201,
    body: { ok: true, id: targetId },
  };
}

export async function handleDeleteCatalogItem(
  env: Env,
  id: string
): Promise<{ status: number; body: Record<string, unknown> }> {
  const cleanId = id.trim();
  if (!SAFE_ID_PATTERN.test(cleanId)) {
    return { status: 400, body: { error: 'Invalid track ID' } };
  }

  const existing = await env.DB.prepare('SELECT id, audio_kv_key, image_kv_key FROM catalog_items WHERE id = ?1')
    .bind(cleanId)
    .first<{ id: string; audio_kv_key: string; image_kv_key: string }>();

  if (!existing) {
    return { status: 404, body: { error: 'Track not found' } };
  }

  await env.DB.prepare('DELETE FROM catalog_items WHERE id = ?1').bind(cleanId).run();

  if (existing.audio_kv_key) {
    await deleteUnusedKvKey(env, existing.audio_kv_key);
  }
  if (existing.image_kv_key) {
    await deleteUnusedKvKey(env, existing.image_kv_key);
  }

  console.log(JSON.stringify({ event: 'catalog_item_deleted', id: cleanId }));

  return { status: 200, body: { ok: true, deletedId: cleanId } };
}
