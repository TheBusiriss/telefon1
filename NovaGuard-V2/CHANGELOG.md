# Changelog — NovaGuard

## [2.0.0] — 2026-12-30
### Architectural Overhaul (V2)
- **Removed PWA completely:** Removed `/telefon`, `phone.html`, `sw.js`, and `manifest.json`. Mobile client is strictly a standalone Native Android app (`com.novaguard.security`) built with Kotlin & Jetpack Compose.
- **Added Dedicated `/download` Page & APK Update API:** Direct `NovaGuard.apk` download, SHA-256 checksum verification, QR download code, changelog, and in-app update checker (`AppUpdateManager.kt`).
- **Removed Hardcoded Admin Credentials:** Replaced fixed email/password with a mandatory First-Run Admin Setup Wizard (username, email, strong password, optional 2FA TOTP) and locked registration afterwards.
- **10-Step Resumable Android Setup Wizard & 5-Tab Native Phone Panel:** Added welcome, transparency, HTTPS server check, login/QR pairing, auto-detected device naming, real system permission center, connection test, and 5-tab bottom navigation (`Ana Sayfa`, `Konum`, `Güvenlik`, `Geçmiş`, `Profil`).
- **Permanent Global HTTPS Publishing:** Replaced temporary `trycloudflare.com` with Option A (Windows Service / Task Scheduler + Cloudflare Named Tunnel) and Option B (Independent VPS with Docker Compose + Caddy automatic HTTPS).
- **CI/CD Signed APK Pipeline:** Added `.github/workflows/android-release.yml` for automated Debug & Signed Release APK builds with SHA-256 checksum generation.
