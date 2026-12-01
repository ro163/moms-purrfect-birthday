<script setup lang="ts">
import { content } from '@/data/content'
import { useGardenStore } from '@/stores/garden'

const garden = useGardenStore()
</script>

<template>
  <div class="panel">
    <div class="level">🌸 {{ content.garden.title }}</div>
    <div class="label">{{ content.ui.currentMission }}</div>
    <div class="objective">{{ garden.complete ? content.garden.objectiveDone : content.garden.objective }}</div>
    <div class="hearts">
      <span v-for="n in garden.total" :key="n">{{ n <= garden.progressCount ? '💗' : '🤍' }}</span>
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
.hearts {
  margin-top: 8px;
  display: flex;
  gap: 6px;
  font-size: 1.25rem;
}
</style>