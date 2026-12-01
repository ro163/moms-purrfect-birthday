<script setup lang="ts">
import { content } from '@/data/content'
import { useMemoryStore } from '@/stores/memory'

const memory = useMemoryStore()
const ar = (n: number) => n.toLocaleString('ar-EG')
</script>

<template>
  <div class="panel">
    <div class="level">🏠 {{ content.memory.title }}</div>
    <div class="label">{{ content.ui.currentMission }}</div>
    <div class="objective">{{ memory.complete ? content.memory.objectiveDone : content.memory.objective }}</div>
    <div class="bar">
      <div class="fill" :style="{ width: (memory.progressCount / memory.total) * 100 + '%' }"></div>
    </div>
    <div class="row">
      <span class="count">{{ content.memory.photosLabel }} {{ ar(memory.progressCount) }} / {{ ar(memory.total) }}</span>
      <button class="album" @click="memory.openAlbum()">{{ content.memory.albumButton }}</button>
    </div>
  </div>
</template>

<style scoped>
.panel {
  position: fixed;
  top: 16px;
  right: 16px;
  width: min(280px, 62vw);
  padding: 14px 18px 16px;
  border-radius: 22px;
  background: rgba(255, 244, 224, 0.9);
  backdrop-filter: blur(8px);
  border: 2px solid rgba(216, 196, 245, 0.95);
  box-shadow: 0 10px 28px rgba(91, 63, 140, 0.22);
  color: #5b3f8c;
}
.level {
  font-weight: 800;
  font-size: 1.05rem;
}
.label {
  margin-top: 8px;
  font-size: 0.78rem;
  font-weight: 700;
  color: #9b7bd4;
}
.objective {
  margin-top: 2px;
  font-size: 1rem;
  font-weight: 700;
  line-height: 1.5;
}
.bar {
  height: 10px;
  margin-top: 10px;
  border-radius: 999px;
  background: rgba(216, 196, 245, 0.55);
  overflow: hidden;
}
.fill {
  height: 100%;
  border-radius: 999px;
  background: linear-gradient(90deg, #f4a6c6, #9b7bd4);
  transition: width 0.4s ease;
}
.row {
  margin-top: 10px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.count {
  font-size: 0.95rem;
  font-weight: 800;
}
.album {
  pointer-events: auto;
  padding: 6px 14px;
  border: none;
  border-radius: 999px;
  background: linear-gradient(135deg, #f4a6c6, #9b7bd4);
  color: #fff;
  font: inherit;
  font-size: 0.85rem;
  font-weight: 800;
  cursor: pointer;
}
</style>