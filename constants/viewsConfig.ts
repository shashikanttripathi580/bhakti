/**
 * Global Play/View Counter endpoint hosted on Cloudflare Workers + D1.
 */
export const VIEWS_API_URL: string =
  process.env.EXPO_PUBLIC_VIEWS_API_URL?.trim() ||
  'https://bhakti-views-api.gramauto-backend.workers.dev/api/views';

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
