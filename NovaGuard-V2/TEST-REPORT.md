# NovaGuard V2 — Test ve Doğrulama Raporu

**Tarih:** 2026-12-30  
**Ortam:** İzole Linux x86_64 Sandbox (`Node.js v18.20.4`, `Python 3.11.2`, OpenJDK 17 JRE — `javac`, `gradle`, Android SDK, Android Emulator, Docker ve internet erişimi mevcut değil)

---

## 1. Bu Ortamda Gerçekten Test Edilip Geçenler (`node --test`)

| # | Test Senaryosu | Sonuç |
|---|---|---|
| 1 | PWA rotalarının (`/telefon`, `/sw.js`, `/manifest.json`) kaldırıldığı ve `410 Gone` döndürdüğü | **GEÇTİ** |
| 2 | Sıfır sabit yönetici parolası + İlk Kurulum Sihirbazı (`/auth/setup-status`, `/auth/initial-setup`) + 2FA secret üretimi + tekrar kurulum/kayıt engeli (`403`) | **GEÇTİ** |
| 3 | Kullanıcı adı ve e-posta ile giriş + 5 başarısız denemede brute-force kilidi (`429`) | **GEÇTİ** |
| 4 | APK yayın API'sinin (`/api/v1/app/latest-release` ve `/downloads/NovaGuard.apk`) derlenmiş APK yokken dürüstçe `available: false` / `404` dönmesi | **GEÇTİ** |
| 5 | Android projesinin `com.novaguard.security` paket adı, yalnızca env tabanlı Release imzalama, sıfır sabit parola ve `app_releases` Prisma tablosu | **GEÇTİ** |
| 6 | (Önceki çekirdek paketten) Kullanıcılar arası cihaz izolasyonu, tek kullanımlık eşleştirme TTL/replay koruması, HMAC komut bütünlüğü, Android Enterprise yetenek denetimi, onaylı uzaktan destek ve geofence sınır testleri (7/7) | **GEÇTİ** |

---

## 2. Bu Ortamda Test Edilemeyenler (Dürüst Bildirim)

Aşağıdaki maddeler bu izole sandbox ortamında Android SDK, Gradle, fiziksel Android cihaz/emülatör, Windows ana bilgisayarı ve internet erişimi bulunmadığı için **henüz derlenmedi veya test edilmedi**:

- **Gerçek `NovaGuard.apk` derlemesi (`gradle assembleDebug` / `assembleRelease`):** Derlenmedi. `.github/workflows/android-release.yml` ile GitHub Actions üzerinde veya yerel Android Studio'da derlenmelidir. **Derlenmiş APK olmadan uygulama kuruluma hazır değildir.**
- **Android cihaz/emülatör üzerinde APK kurulumu ve güncelleme (`PackageInstaller` / `FileProvider`)**
- **Gerçek cihaz üzerinde 10 adımlı kurulum sihirbazı, CameraX/MLKit QR tarama, GPS, yükseklik, pil, Wi-Fi ↔ Mobil veri ağ değişimi, bağlantı kopması/yeniden bağlanma ve Kayıp Modu**
- **Windows Task Scheduler / SYSTEM servisi ve Cloudflare Named Tunnel canlı çalışması**
- **VPS üzerinde Docker Compose + PostgreSQL/PostGIS + Redis + Caddy Let's Encrypt HTTPS canlı çalışması**
