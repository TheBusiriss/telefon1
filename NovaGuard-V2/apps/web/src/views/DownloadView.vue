<template>
  <div class="max-w-3xl mx-auto space-y-6 p-6">
    <div class="rounded-2xl border border-slate-800 bg-navy-900 p-6 flex flex-col md:flex-row gap-6 items-center">
      <div class="w-20 h-20 rounded-2xl bg-blue-600 flex items-center justify-center text-white text-2xl font-bold shrink-0">NG</div>
      <div class="flex-1 space-y-2">
        <h1 class="text-2xl font-bold">NovaGuard Android Uygulaması</h1>
        <p class="text-sm text-slate-400">Bağımsız Native Android (Kotlin + Jetpack Compose) güvenlik ve cihaz yönetim uygulaması. Google Play Store veya tarayıcı kısayolu gerektirmez.</p>
        <div class="flex flex-wrap gap-3 text-xs text-slate-300 pt-1">
          <span>Paket: <code>com.novaguard.security</code></span>
          <span>Sürüm: <b>v{{ release?.versionName ?? '2.0.0' }}</b></span>
          <span>Gereksinim: <b>{{ release?.minAndroidVersion ?? 'Android 10+' }}</b></span>
        </div>
      </div>
    </div>

    <div class="rounded-2xl border border-slate-800 bg-navy-900 p-6 space-y-4">
      <div v-if="release?.available" class="flex flex-wrap items-center justify-between gap-4">
        <div class="text-xs text-slate-400 space-y-1">
          <div>Dosya Boyutu: <b class="text-slate-200">{{ (release.apkSizeBytes / 1048576).toFixed(2) }} MB</b></div>
          <div>SHA-256: <code class="text-blue-400">{{ release.sha256Checksum }}</code></div>
        </div>
        <a href="/downloads/NovaGuard.apk" download="NovaGuard.apk" class="px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm">
          Android İçin İndir (NovaGuard.apk)
        </a>
      </div>
      <div v-else class="rounded-xl border border-amber-500/40 bg-amber-950/20 p-4 text-sm text-amber-300">
        <b>NovaGuard.apk henüz sunucuya yüklenmedi.</b> GitHub Actions (<code>.github/workflows/android-release.yml</code>) veya Android Studio ile APK'yı derleyip <code>storage/releases/NovaGuard.apk</code> konumuna yerleştirdiğinizde indirme butonu ve SHA-256 doğrulaması otomatik etkinleşir.
      </div>

      <div class="text-xs text-slate-400 space-y-1.5 pt-2 border-t border-slate-800">
        <div class="font-semibold text-slate-200">Standart Android Kurulum Talimatları:</div>
        <ol class="list-decimal pl-5 space-y-1">
          <li>İndirilen <code>NovaGuard.apk</code> dosyasına dokunun.</li>
          <li>Android sizden isterse Ayarlar'dan <b>"Bu kaynaktan yüklemeye izin ver"</b> seçeneğini onaylayın.</li>
          <li>Kurulum bittiğinde uygulama listenizde kendi logosuyla açılır; 10 adımlı kurulum sihirbazıyla hesabınıza bağlanın.</li>
        </ol>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
const release = ref<any>(null);
onMounted(async () => {
  release.value = await fetch('/api/v1/app/latest-release').then((r) => r.json()).catch(() => null);
});
</script>
