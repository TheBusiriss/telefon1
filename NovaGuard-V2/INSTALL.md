# NovaGuard V2 — Kurulum Rehberi

## 1. Kalıcı Genel İnternet Yayını Seçenekleri

### Seçenek A — Windows Sunucu + Cloudflare Named Tunnel (Kalıcı Alan Adı)
1. Cloudflare hesabınızda alan adınızı ekleyin ve bir **Named Tunnel** oluşturup token alın.
2. Yönetici PowerShell'de `infrastructure/windows/Setup-CloudflareNamedTunnel.ps1` betiğini çalıştırın.
3. `infrastructure/windows/NovaGuard-ServerManager.ps1` yönetim aracını açıp:
   - **1. NovaGuard Kurulum**
   - **5. Otomatik Başlatmayı Etkinleştir** (Windows Task Scheduler / Service — oturum açılmasa bile çalışır ve çökmede otomatik yeniden başlar)
   - **2. Sunucuyu Başlat** adımlarını seçin.

### Seçenek B — Bağımsız Bulut Sunucu (VPS — PC Kapalıyken Bile 7/24 Aktif)
1. Ubuntu 22.04/24.04 VPS üzerinde `.env.example` dosyasını `.env` olarak kopyalayıp alan adınızı ve güçlü gizli anahtarlarınızı girin.
2. `bash infrastructure/vps/deploy-vps.sh` komutunu çalıştırın.
   - Caddy otomatik Let's Encrypt HTTPS (TLS 1.3) sertifikası alır.
   - PostgreSQL 16 + PostGIS, Redis 7, NestJS API ve Vue 3 Web Paneli ayağa kalkar.

## 2. İlk Yönetici Hesabı Kurulumu (Varsayılan Parola Yoktur)
- Tarayıcıdan `https://panel.alanadiniz.com` adresini açın.
- Sistem otomatik olarak **İlk Kurulum — Yönetici Hesabı Oluştur** ekranını açar.
- Kendi kullanıcı adınızı, e-posta adresinizi, güçlü parolanızı ve isteğe bağlı 2FA doğrulamanızı belirleyin. Kurulum sonrası yeni kayıt otomatik kapanır.

## 3. Gerçek Android APK Derleme (`NovaGuard.apk`)
### Yöntem 1 — GitHub Actions (PC'de Android Studio Gerekmez)
1. `NovaGuard-V2` klasörünü GitHub deponuza yükleyin.
2. GitHub Secrets bölümüne isteğe bağlı Release imzalama anahtarlarını (`NOVAGUARD_KEYSTORE_BASE64`, `NOVAGUARD_KEYSTORE_PASSWORD`, `NOVAGUARD_KEY_ALIAS`, `NOVAGUARD_KEY_PASSWORD`) ve `NOVAGUARD_API_BASE_URL` (kalıcı HTTPS API adresiniz) ekleyin.
3. **Actions → Build NovaGuard Android APK** iş akışını çalıştırın ve üretilen `NovaGuard.apk` + `NovaGuard.apk.sha256` dosyalarını indirin.
4. `NovaGuard.apk` dosyasını sunucunuzdaki `storage/releases/NovaGuard.apk` klasörüne koyduğunuzda `/download` sayfasından doğrudan indirilebilir hale gelir.

### Yöntem 2 — Yerel Android Studio / Gradle
`apps/android` klasörünü Android Studio'da açın ve `./gradlew assembleRelease` (veya `assembleDebug`) çalıştırın.
