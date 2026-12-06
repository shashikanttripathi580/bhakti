# Remote Song & Lyrics Catalog (Cloudflare R2 / CDN)

1. Convert your `.wav` files to `.mp3` (128 kbps) and upload `audio/*.mp3`, `images/*.jpg`, and `catalog.json` (based on `catalog.example.json`) to a **Cloudflare R2** bucket with a public custom domain.
2. Paste your `catalog.json` URL into `constants/catalogConfig.ts` (or set `EXPO_PUBLIC_CATALOG_URL`).
3. Publish an OTA update (`npm run ota -- --platform android --message "Connect remote catalog"`). After that, adding or editing songs, lyrics, or photos in `catalog.json` on your server updates the app automatically without even an OTA publish!
