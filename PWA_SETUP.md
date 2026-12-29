# Installing FormFit

Run npm ci and npm run build in FormFit_ui using Node 22. Serve dist over HTTPS or localhost. Use npm run preview for a local check. Development mode deliberately skips registration. The Vercel project should use FormFit_ui as its root. Verify /sw.js returns JavaScript and /manifest.webmanifest returns JSON after deployment.

Open /download. Its QR code targets https://form-fit-blue.vercel.app/. Chromium can provide an installation prompt on supported platforms. The button invokes it only after a click. Otherwise follow the visible Android, iOS/iPadOS, Windows, macOS or ChromeOS instructions. Standalone display, iOS standalone mode and the appinstalled event indicate installation where available. Browser tabs cannot reliably query all existing installations.

## Cache and updates

scripts/shell.mjs reads generated entry assets after prerendering and emits a versioned worker. Installation stores the root HTML, entry JavaScript and CSS, manifest and two icons. Navigations try the network and fall back to the cached root. Other caching is limited to same-origin static asset paths. Previously opened tools may work offline. Browser eviction, additional fonts, worker modules, OCR data and model downloads can still require a connection.

A waiting worker offers Reload or Later. Save exports before reloading. Activation removes older FormFit caches. The worker does not intercept API paths or POST requests. To clear the offline shell, remove site data in browser settings. This also clears saved preferences.

## Verification

npm run test:matrix uses a local preview and a test-only worker revision to exercise an update and reload. Chromium reported zero installability errors. A real home-screen installation, OS integration and deployed update still need physical-device checks.
