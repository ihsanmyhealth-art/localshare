# LocalShare — Vivo EasyShare-Inspired Cross-Platform Local Transfer Suite

**LocalShare** is a fast, zero-cloud, local-network file & media transfer suite inspired by **vivo EasyShare**—featuring luminous frosted-glass cards, pulsing radar peer discovery, instant 4-digit PIN & QR pairing, drag-and-drop multi-file queuing, and native platform modules.

## Architecture & Platform Coverage

* **Android (`android/`)**: Native Kotlin app (`MainActivity`, `LocalHotspotManager`, `QrCodeGenerator`, `LocalTransferServer`) built automatically via **GitHub Actions** (`.github/workflows/android-build.yml`) into a downloadable `.apk` artifact.
* **macOS (`macos/`)**: Native Swift package (`LocalShareMacApp`, `NativeTransferEngine`, `BonjourScanner`, `CoreWLANConnector`) built automatically via **GitHub Actions** (`.github/workflows/macos-build.yml`) on `macos-latest` into a packaged `LocalShare.app` inside `LocalShare-macOS.zip`.
* **GitHub Pages + Universal Web App (`webapp/` & `.github/workflows/pages.yml`)**: Vivo EasyShare-inspired Progressive Web App & portal for **Windows, iOS, Linux, Android, and macOS** browsers over local Wi-Fi/hotspot, with offline service worker (`sw.js`), Web App Manifest (`manifest.json`), and Cloudflare `_headers` retained for multi-host flexibility.

## GitHub Actions Workflows

1. `.github/workflows/pages.yml` — Deploys `webapp/` to **GitHub Pages** for Windows, iOS, Linux, and any browser.
2. `.github/workflows/android-build.yml` — Builds the Android debug APK and uploads it as a GitHub Actions artifact.
3. `.github/workflows/macos-build.yml` — Builds the macOS Swift binary, packages `LocalShare.app`, and uploads `LocalShare-macOS.zip`.
4. `.github/workflows/ci.yml` — Validates repository structure and key files on pushes and pull requests.
