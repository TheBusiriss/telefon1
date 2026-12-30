<template>
  <div class="min-h-screen flex bg-slate-50 text-slate-900 dark:bg-navy-950 dark:text-slate-100">
    <!-- Left Sidebar (12 Sections) -->
    <aside class="w-64 shrink-0 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-4 flex flex-col">
      <div class="flex items-center justify-between mb-6">
        <span class="text-lg font-bold tracking-tight text-blue-600 dark:text-blue-400">NovaGuard</span>
        <div class="flex gap-1.5">
          <button @click="store.toggleLang()" class="px-2 py-1 text-xs rounded border border-slate-300 dark:border-slate-700">
            {{ store.lang.toUpperCase() }}
          </button>
          <button @click="store.toggleTheme()" class="px-2 py-1 text-xs rounded border border-slate-300 dark:border-slate-700">
            {{ store.theme === 'dark' ? 'Light' : 'Dark' }}
          </button>
        </div>
      </div>

      <nav class="space-y-1 flex-1 text-sm">
        <button
          v-for="item in navItems"
          :key="item.key"
          @click="store.activeSection = item.key"
          :class="[
            'w-full text-left px-3 py-2 rounded-lg transition',
            store.activeSection === item.key
              ? 'bg-blue-600 text-white font-medium'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
          ]"
        >
          {{ t.nav[item.key] }}
        </button>
      </nav>
    </aside>

    <!-- Main Workspace -->
    <main class="flex-1 p-6 space-y-6 overflow-y-auto">
      <header class="flex items-center justify-between">
        <h1 class="text-xl font-semibold">{{ t.nav[store.activeSection] }}</h1>
        <button
          @click="store.generatePairingCode('QR_CODE')"
          class="rounded-lg bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 text-sm font-medium"
        >
          + {{ t.addDevice }}
        </button>
      </header>

      <!-- KPI Row -->
      <section class="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div class="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-4">
          <div class="text-xs text-slate-500">{{ t.kpi.total }}</div>
          <div class="text-2xl font-bold mt-1">{{ store.devices.length }}</div>
        </div>
        <div class="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-4">
          <div class="text-xs text-emerald-500">{{ t.kpi.online }}</div>
          <div class="text-2xl font-bold mt-1">{{ store.onlineCount }}</div>
        </div>
        <div class="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-4">
          <div class="text-xs text-slate-400">{{ t.kpi.offline }}</div>
          <div class="text-2xl font-bold mt-1">{{ store.offlineCount }}</div>
        </div>
        <div class="rounded-xl border border-red-500/40 bg-red-950/20 p-4">
          <div class="text-xs text-red-400">{{ t.kpi.lost }}</div>
          <div class="text-2xl font-bold mt-1 text-red-400">{{ store.lostCount }}</div>
        </div>
      </section>

      <!-- Live Pairing Code Banner -->
      <section v-if="store.pairingSession" class="rounded-xl border border-blue-500/40 bg-blue-950/30 p-4">
        <div class="text-sm font-medium">Tek Kullanımlık Eşleştirme Kodu: <code class="font-mono text-blue-300">{{ store.pairingSession.pairingCode }}</code></div>
        <div class="text-xs text-slate-400 mt-1">Son geçerlilik: {{ store.pairingSession.expiresAt }}</div>
      </section>

      <!-- Map Panel -->
      <LiveMapPanel />
    </main>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue';
import { useNovaGuardStore } from './stores/useNovaGuardStore';
import { messages } from './i18n/messages';
import LiveMapPanel from './components/LiveMapPanel.vue';

const store = useNovaGuardStore();
const t = computed(() => messages[store.lang]);

const navItems = [
  { key: 'overview' },
  { key: 'devices' },
  { key: 'liveMap' },
  { key: 'locationHistory' },
  { key: 'controlCenter' },
  { key: 'lostMode' },
  { key: 'remoteSupport' },
  { key: 'geofences' },
  { key: 'notifications' },
  { key: 'auditLogs' },
  { key: 'security' },
  { key: 'settings' },
] as const;

onMounted(() => {
  store.fetchDevices();
});
</script>
