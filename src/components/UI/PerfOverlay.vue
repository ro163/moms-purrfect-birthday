<script setup lang="ts">
import { qualityLevel } from '@/game/config/quality'
import { usePerfStore } from '@/stores/perf'

const perf = usePerfStore()
</script>

<template>
  <div v-if="perf.show" class="perf">
    <div>FPS: <b :class="{ bad: perf.fps < 30 }">{{ perf.fps }}</b></div>
    <div>Draw calls: <b>{{ perf.calls }}</b></div>
    <div>Triangles: <b>{{ perf.triangles.toLocaleString('en') }}</b></div>
    <div>Textures: <b>{{ perf.textures }}</b> · Geometries: <b>{{ perf.geometries }}</b></div>
    <div>Quality: <b>{{ qualityLevel }}</b></div>
  </div>
</template>

<style scoped>
.perf {
  position: fixed;
  left: 10px;
  bottom: 60px;
  z-index: 95;
  padding: 8px 12px;
  border-radius: 10px;
  background: rgba(20, 12, 40, 0.78);
  color: #e9e1ff;
  font: 12px/1.5 ui-monospace, Consolas, monospace;
  direction: ltr;
  pointer-events: none;
}
b {
  color: #9fffb8;
}
b.bad {
  color: #ff8f8f;
}
</style>