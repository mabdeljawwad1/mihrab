# MIHRAB Android TV

MIHRAB is packaged as a dedicated Android TV WebView display application.

The web application is built with Vite and copied automatically into `android/app/src/main/assets` by `npm run build:android`.

The Android layer uses `WebViewAssetLoader` and loads:

`https://appassets.androidplatform.net/assets/index.html`

This avoids the `file://` origin/CORS problem that can produce a white WebView screen.

The application is configured for landscape, immersive full screen, Android TV launcher support, automatic startup after boot/update, and `FLAG_KEEP_SCREEN_ON`.
