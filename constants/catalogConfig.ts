/**
 * Remote catalog JSON URL (e.g. hosted on Cloudflare R2 with a custom domain).
 * Leave empty to use the built-in local tracks/lyrics, or set
 * EXPO_PUBLIC_CATALOG_URL in your environment / paste your URL below.
 */
export const CATALOG_URL: string =
  process.env.EXPO_PUBLIC_CATALOG_URL?.trim() || '';
