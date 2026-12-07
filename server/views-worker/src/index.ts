const TRACK_ID_PATTERN = /^[a-zA-Z0-9_-]{1,80}$/;

const CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

interface YoutubeVideoEntry {
  videoId: string;
  title: string;
  url: string;
  thumbnailUrl: string;
  publishedAt: string;
}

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

function decodeXmlEntities(text: string): string {
  return text
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex: string) =>
      String.fromCodePoint(parseInt(hex, 16))
    )
    .replace(/&#(\d+);/g, (_, dec: string) =>
      String.fromCodePoint(parseInt(dec, 10))
    )
    .trim();
}

function extractXmlTag(block: string, tagName: string): string {
  const escaped = tagName.replace(':', '\\:');
  const match = block.match(new RegExp(`<${escaped}[^>]*>([\\s\\S]*?)<\\/${escaped}>`, 'i'));
  return match ? decodeXmlEntities(match[1]) : '';
}

function parseYoutubeFeedEntries(xml: string, limit = 6): YoutubeVideoEntry[] {
  const entries: YoutubeVideoEntry[] = [];
  const entryRegex = /<entry>([\s\S]*?)<\/entry>/gi;
  let match: RegExpExecArray | null;

  while ((match = entryRegex.exec(xml)) !== null && entries.length < limit) {
    const block = match[1];
    const videoId = extractXmlTag(block, 'yt:videoId');
    if (!videoId) continue;

    const mediaTitle = extractXmlTag(block, 'media:title');
    const title = mediaTitle || extractXmlTag(block, 'title') || 'New Bhakti Video';
    const publishedAt = extractXmlTag(block, 'published') || extractXmlTag(block, 'updated');
    const linkMatch = block.match(/<link[^>]+rel=["']alternate["'][^>]+href=["']([^"']+)["']/i);
    const thumbMatch = block.match(/<media:thumbnail[^>]+url=["']([^"']+)["']/i);

    entries.push({
      videoId,
      title,
      url: linkMatch?.[1] || `https://www.youtube.com/watch?v=${videoId}`,
      thumbnailUrl: thumbMatch?.[1] || `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
      publishedAt,
    });
  }

  return entries;
}

async function handleGetYoutubeLatest(env: Env, forceRefresh: boolean): Promise<Response> {
  const channelId = env.YOUTUBE_CHANNEL_ID;
  const feedUrl = `https://www.youtube.com/feeds/videos.xml?channel_id=${encodeURIComponent(channelId)}`;

  const rssResponse = await fetch(feedUrl, {
    headers: { 'User-Agent': 'NirakaarBhaktimay/1.0' },
    cf: forceRefresh ? { cacheTtl: 0 } : { cacheTtl: 180, cacheEverything: true },
  });

  if (!rssResponse.ok) {
    throw new Error(`YouTube RSS fetch failed (${rssResponse.status})`);
  }

  const xml = await rssResponse.text();
  const channelTitle =
    extractXmlTag(xml.split('<entry>')[0] || '', 'title') || 'Nirakaar TMM Bhaktimay';
  const videos = parseYoutubeFeedEntries(xml, 6);

  console.log(
    JSON.stringify({
      event: 'youtube_latest_fetched',
      channelId,
      count: videos.length,
      latestVideoId: videos[0]?.videoId ?? null,
    })
  );

  return jsonResponse(
    {
      channelId,
      channelTitle,
      channelUrl: env.YOUTUBE_CHANNEL_URL,
      latest: videos[0] ?? null,
      videos,
    },
    200,
    {
      'Cache-Control': forceRefresh ? 'no-store' : 'public, max-age=180',
    }
  );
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

      if (url.pathname === '/api/youtube-latest' && request.method === 'GET') {
        const forceRefresh = url.searchParams.has('t') || url.searchParams.get('fresh') === '1';
        return await handleGetYoutubeLatest(env, forceRefresh);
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
