# NovaGuard V2 — Native Android & Smart Device Security Platform

NovaGuard V2; **gerçek Native Android uygulaması (`com.novaguard.security`, Kotlin + Jetpack Compose)**, **Vue 3 + TypeScript Web Yönetim Paneli**, **NestJS + PostgreSQL/PostGIS + Redis Backend**, **kalıcı HTTPS yayın (Cloudflare Named Tunnel / VPS)** ve **Windows Servis Yönetim Aracı** içeren uçtan uca cihaz güvenlik platformudur.

- **PWA tamamen kaldırılmıştır:** Telefon istemcisi yalnızca gerçek, bağımsız Android `.apk` uygulamasıdır.
- **Varsayılan parola yoktur:** İlk kurulumda yönetici kendi hesabını ve 2FA ayarını oluşturur.
- **Doğrudan APK indirme & güncelleme:** Web panelindeki `/download` sayfası ve uygulama içi `AppUpdateManager` ile SHA-256 doğrulamalı standart Android kurulumu.

Detaylar için `INSTALL.md`, `SECURITY.md`, `TEST-REPORT.md` ve `CHANGELOG.md` dosyalarına bakın.
