<template>
  <div class="relative h-[420px] w-full overflow-hidden rounded-xl border border-slate-700/70 bg-navy-900">
    <div ref="mapContainer" class="h-full w-full"></div>
    <div class="absolute right-3 top-3 flex gap-2">
      <button @click="setPitch(0)" class="rounded-lg bg-navy-950/90 px-2.5 py-1 text-xs font-medium text-slate-200 border border-slate-700">2D</button>
      <button @click="setPitch(55)" class="rounded-lg bg-navy-950/90 px-2.5 py-1 text-xs font-medium text-slate-200 border border-slate-700">3D</button>
      <button @click="focusDevice" class="rounded-lg bg-blue-600 px-2.5 py-1 text-xs font-medium text-white">Cihaza Odaklan</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref } from 'vue';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';

const props = defineProps<{ latitude?: number; longitude?: number }>();
const mapContainer = ref<HTMLElement | null>(null);
let map: maplibregl.Map | null = null;

onMounted(() => {
  if (!mapContainer.value) return;
  const center: [number, number] = [props.longitude ?? 36.336, props.latitude ?? 41.286];
  map = new maplibregl.Map({
    container: mapContainer.value,
    style: import.meta.env.VITE_MAP_STYLE_URL || 'https://demotiles.maplibre.org/style.json',
    center,
    zoom: 13,
  });
  map.addControl(new maplibregl.NavigationControl(), 'bottom-right');
  map.addControl(new maplibregl.FullscreenControl(), 'bottom-right');
});

onBeforeUnmount(() => {
  map?.remove();
});

function setPitch(pitch: number) {
  map?.easeTo({ pitch });
}

function focusDevice() {
  if (!map || props.latitude == null || props.longitude == null) return;
  map.flyTo({ center: [props.longitude, props.latitude], zoom: 16 });
}
</script>
