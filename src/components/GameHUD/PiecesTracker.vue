<script setup lang="ts">
import { content } from '@/data/content'
import { useGameStore } from '@/stores/game'
import GemIcon from '@/components/UI/GemIcon.vue'

const game = useGameStore()
</script>

<template>
  <div class="tracker">
    <div class="title">{{ content.ui.pieces }}</div>
    <div class="slots">
      <div v-for="n in 5" :key="n" class="slot" :class="{ on: game.pieces.includes(n) }">
        <GemIcon :size="26" :locked="!game.pieces.includes(n)" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.tracker {
  position: fixed;
  top: 16px;
  left: 16px;
  padding: 10px 14px 12px;
  border-radius: 20px;
  background: rgba(255, 244, 224, 0.9);
  backdrop-filter: blur(8px);
  border: 2px solid rgba(216, 196, 245, 0.95);
  box-shadow: 0 10px 28px rgba(91, 63, 140, 0.22);
  color: #5b3f8c;
}
.title {
  margin-bottom: 6px;
  font-size: 0.78rem;
  font-weight: 800;
  color: #9b7bd4;
}
.slots {
  display: flex;
  gap: 6px;
}
.slot.on {
  filter: drop-shadow(0 0 6px rgba(244, 166, 198, 0.95));
  animation: glow 2s ease-in-out infinite;
}
@keyframes glow {
  0%,
  100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.12);
  }
}
</style>