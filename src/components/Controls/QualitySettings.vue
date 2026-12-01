<script setup lang="ts">
import { content } from '@/data/content'
import { qualityLevel, setQualityAndReload } from '@/game/config/quality'
import type { QualityLevel } from '@/game/config/quality'

const options: { id: QualityLevel; label: string }[] = [
  { id: 'low', label: content.menu.qLow },
  { id: 'medium', label: content.menu.qMedium },
  { id: 'high', label: content.menu.qHigh },
]

function choose(id: QualityLevel) {
  if (id === qualityLevel) return
  if (window.confirm(content.menu.qualityConfirm)) setQualityAndReload(id)
}
</script>

<template>
  <div class="q">
    <div class="label">🎨 {{ content.menu.quality }}</div>
    <div class="row">
      <button v-for="o in options" :key="o.id" :class="{ on: o.id === qualityLevel }" @click="choose(o.id)">
        {{ o.label }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.q {
  display: grid;
  gap: 8px;
  padding: 10px 12px;
  border-radius: 14px;
  background: #fff;
  box-shadow: 0 3px 10px rgba(91, 63, 140, 0.12);
}
.label {
  font-size: 0.9rem;
  font-weight: 800;
  color: #5b3f8c;
}
.row {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 6px;
}
button {
  padding: 8px 4px;
  border: 2px solid transparent;
  border-radius: 12px;
  background: #f6edff;
  color: #5b3f8c;
  font: inherit;
  font-size: 0.9rem;
  font-weight: 800;
  cursor: pointer;
}
button.on {
  border-color: #9b7bd4;
  background: linear-gradient(135deg, #f9c6d9, #d8c4f5);
}
</style>