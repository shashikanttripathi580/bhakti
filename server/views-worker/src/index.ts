const TRACK_ID_PATTERN = /^[a-zA-Z0-9_-]{1,80}$/;

const CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

function jsonResponse(body: unknown, status = 200, extraHeaders?: Record<string, string>): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...CORS_HEADERS,
      ...extraHeaders,
    },
  });
}

async function handleGetViews(env: Env): Promise<Response> {
  const { results } = await env.DB.prepare('SELECT track_id, views FROM track_views').all<{
    track_id: string;
    views: number;
  }>();

  const counts: Record<string, number> = {};
  let total = 0;

  for (const row of results ?? []) {
    const safeViews = Number.isFinite(row.views) && row.views > 0 ? Math.trunc(row.views) : 0;
    counts[row.track_id] = safeViews;
    total += safeViews;
  }

  return jsonResponse(
    { counts, total },
    200,
    { 'Cache-Control': 'no-store, max-age=0' }
  );
}

async function handleIncrementView(request: Request, env: Env): Promise<Response> {
  let trackId = '';
  try {
    const contentLength = Number(request.headers.get('content-length') || '0');
    if (contentLength > 2048) {
      return jsonResponse({ error: 'Payload too large' }, 413);
    }
    const payload = (await request.json()) as { trackId?: unknown };
    if (typeof payload?.trackId === 'string') {
      trackId = payload.trackId.trim();
    }
  } catch {
    return jsonResponse({ error: 'Invalid JSON body' }, 400);
  }

  if (!TRACK_ID_PATTERN.test(trackId)) {
    return jsonResponse({ error: 'Invalid trackId' }, 400);
  }

  const now = Math.floor(Date.now() / 1000);
  const row = await env.DB.prepare(
    `INSERT INTO track_views (track_id, views, updated_at)
     VALUES (?1, 1, ?2)
     ON CONFLICT(track_id) DO UPDATE SET
       views = views + 1,
       updated_at = excluded.updated_at
     RETURNING track_id, views`
  )
    .bind(trackId, now)
    .first<{ track_id: string; views: number }>();

  const views = row?.views ?? 1;
  console.log(JSON.stringify({ event: 'view_incremented', trackId, views }));

  return jsonResponse({ trackId, views }, 200);
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    const url = new URL(request.url);
    try {
      if (url.pathname === '/api/health' && request.method === 'GET') {
        return jsonResponse({ ok: true, service: 'bhakti-views-api' }, 200);
      }

      if ((url.pathname === '/api/views' || url.pathname === '/views') && request.method === 'GET') {
        return await handleGetViews(env);
      }

      if ((url.pathname === '/api/views' || url.pathname === '/views') && request.method === 'POST') {
        return await handleIncrementView(request, env);
      }

      return jsonResponse({ error: 'Not found' }, 404);
    } catch (err) {
      console.error(
        JSON.stringify({
          event: 'worker_error',
          path: url.pathname,
          message: err instanceof Error ? err.message : String(err),
        })
      );
      return jsonResponse({ error: 'Internal server error' }, 500);
    }
  },
} satisfies ExportedHandler<Env>;
