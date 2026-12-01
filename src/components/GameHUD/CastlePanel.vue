<script setup lang="ts">
import { computed } from 'vue'
import { content } from '@/data/content'
import { CANDLE_TOTAL, useCastleStore } from '@/stores/castle'

const castle = useCastleStore()

const objective = computed(() => {
  const o = content.castle.objective
  if (!castle.allLit) return o.light
  if (!castle.wished) return o.blow
  if (!castle.boxOpened) return o.open
  return o.done
})
</script>

<template>
  <div class="panel">
    <div class="level">🏰 {{ content.castle.title }}</div>
    <div class="label">{{ content.ui.currentMission }}</div>
    <div class="objective">{{ objective }}</div>
    <div class="candles">
      <span v-for="n in CANDLE_TOTAL" :key="n">{{ castle.candles.length >= n || castle.wished ? '🔥' : '🕯️' }}</span>
    </div>
    <button v-if="castle.finaleSeen" class="letter" @click="castle.reopenFinale()">
      {{ content.castle.letterButton }}
    </button>
  </div>
</template>

<style scoped>
.panel {
  position: fixed;
  top: 16px;
  right: 16px;
  width: min(290px, 64vw);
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
  font-size: 0.98rem;
  font-weight: 700;
  line-height: 1.5;
}
.candles {
  margin-top: 8px;
  display: flex;
  gap: 8px;
  font-size: 1.3rem;
}
.letter {
  pointer-events: auto;
  margin-top: 10px;
  padding: 7px 16px;
  border: none;
  border-radius: 999px;
  background: linear-gradient(135deg, #f4a6c6, #9b7bd4);
  color: #fff;
  font: inherit;
  font-size: 0.9rem;
  font-weight: 800;
  cursor: pointer;
}
</style>