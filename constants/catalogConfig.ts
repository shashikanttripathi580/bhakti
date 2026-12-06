/**
 * Remote catalog JSON URL hosted on Cloudflare Pages CDN.
 * Updating catalog.json on Cloudflare Pages updates songs, images, and lyrics
 * in the app automatically without requiring an APK rebuild or OTA publish.
 */
export const CATALOG_URL: string =
  process.env.EXPO_PUBLIC_CATALOG_URL?.trim() ||
  'https://bhakti-media-ekq.pages.dev/catalog.json';
