import { defineStore } from 'pinia';
import { apiRequest } from '../services/apiClient';

export const useNovaGuardStore = defineStore('novaguard', {
  state: () => ({
    lang: 'tr' as 'tr' | 'en',
    theme: 'dark' as 'dark' | 'light',
    activeSection: 'overview' as string,
    devices: [] as any[],
    selectedDeviceId: null as string | null,
    pairingSession: null as { pairingCode: string; qrPayload: string; expiresAt: string } | null,
    loading: false,
    error: null as string | null,
  }),
  getters: {
    onlineCount: (s) => s.devices.filter((d) => d.isOnline).length,
    offlineCount: (s) => s.devices.filter((d) => !d.isOnline).length,
    lostCount: (s) => s.devices.filter((d) => d.isLostMode).length,
    selectedDevice: (s) => s.devices.find((d) => d.id === s.selectedDeviceId) ?? s.devices[0] ?? null,
  },
  actions: {
    toggleTheme() {
      this.theme = this.theme === 'dark' ? 'light' : 'dark';
      document.documentElement.classList.toggle('dark', this.theme === 'dark');
    },
    toggleLang() {
      this.lang = this.lang === 'tr' ? 'en' : 'tr';
    },
    async fetchDevices() {
      this.loading = true;
      this.error = null;
      try {
        this.devices = await apiRequest<any[]>('/devices');
      } catch (err: any) {
        this.error = err.message;
      } finally {
        this.loading = false;
      }
    },
    async generatePairingCode(method: 'QR_CODE' | 'ONE_TIME_CODE' = 'QR_CODE') {
      this.pairingSession = await apiRequest('/devices/pairing-code', {
        method: 'POST',
        body: JSON.stringify({ method }),
      });
    },
    async sendCommand(deviceId: string, commandType: string, reauthTokenVerified = false, payload: Record<string, any> = {}) {
      return apiRequest(`/devices/${deviceId}/commands`, {
        method: 'POST',
        body: JSON.stringify({ commandType, reauthTokenVerified, payload }),
      });
    },
  },
});
