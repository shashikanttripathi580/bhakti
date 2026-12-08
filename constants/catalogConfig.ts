/**
 * Remote catalog JSON URL hosted on Cloudflare Worker + D1 + KV.
 * Updating items via the Admin Studio updates songs, images, and lyrics
 * in the app automatically without requiring an APK rebuild or OTA publish.
 */
export const CATALOG_URL: string =
  process.env.EXPO_PUBLIC_CATALOG_URL?.trim() ||
  'https://bhakti-views-api.gramauto-backend.workers.dev/api/catalog';

export const ADMIN_PANEL_URL: string =
  process.env.EXPO_PUBLIC_ADMIN_PANEL_URL?.trim() ||
  'https://bhakti-views-api.gramauto-backend.workers.dev/admin';

export const ADMIN_ALLOWED_EMAIL = 'shashikanttripathi580@gmail.com';
