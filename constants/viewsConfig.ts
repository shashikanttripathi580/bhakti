/**
 * Global Play/View Counter and YouTube Latest Feed endpoints hosted on Cloudflare Workers.
 */
export const VIEWS_API_URL: string =
  process.env.EXPO_PUBLIC_VIEWS_API_URL?.trim() ||
  'https://bhakti-views-api.gramauto-backend.workers.dev/api/views';

export const YOUTUBE_LATEST_API_URL: string =
  process.env.EXPO_PUBLIC_YOUTUBE_LATEST_API_URL?.trim() ||
  'https://bhakti-views-api.gramauto-backend.workers.dev/api/youtube-latest';

export const USER_SYNC_API_URL: string =
  process.env.EXPO_PUBLIC_USER_SYNC_API_URL?.trim() ||
  'https://bhakti-views-api.gramauto-backend.workers.dev/api/users/sync';

export function formatViewCount(count?: number): string {
  const safe =
    typeof count === 'number' && Number.isFinite(count) && count > 0
      ? Math.trunc(count)
      : 0;
  if (safe >= 1_000_000) {
    return `${(safe / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
  }
  if (safe >= 1_000) {
    return `${(safe / 1_000).toFixed(1).replace(/\.0$/, '')}K`;
  }
  return String(safe);
}

export function formatShortDate(isoDate?: string): string {
  if (!isoDate) return '';
  const parsed = Date.parse(isoDate);
  if (Number.isNaN(parsed)) return '';
  const date = new Date(parsed);
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}
