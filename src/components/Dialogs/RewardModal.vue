<script setup lang="ts">
import { nextTick, ref, watch } from 'vue'
import { content } from '@/data/content'
import { useGameStore } from '@/stores/game'
import GemIcon from '@/components/UI/GemIcon.vue'

const game = useGameStore()
const buttonRef = ref<HTMLButtonElement | null>(null)

const sparks = Array.from({ length: 14 }, (_, i) => ({
  left: (i * 83) % 100,
  delay: (i * 0.37) % 3,
  size: 10 + ((i * 7) % 14),
}))

watch(
  () => game.rewardOpen,
  async (open) => {
    if (!open) return
    await nextTick()
    buttonRef.value?.focus()
  },
)
</script>

<template>
  <Transition name="reward">
    <div v-if="game.rewardOpen && game.rewardData" class="overlay" role="dialog" aria-modal="true">
      <span
        v-for="(s, i) in sparks"
        :key="i"
        class="spark"
        :style="{ left: s.left + '%', animationDelay: s.delay + 's', fontSize: s.size + 'px' }"
        >✦</span
      >

      <div class="card">
        <div class="stage">
          <div class="rays"></div>
          <div class="gem"><GemIcon :size="120" /></div>
        </div>

        <h2>{{ game.rewardData?.title }}</h2>
        <div class="sub">{{ game.rewardData?.subtitle }}</div>
        <p>{{ game.rewardData?.body }}</p>

        <button ref="buttonRef" class="btn" @click="game.closeReward()">{{ content.ui.continue }}</button>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.overlay {
  position: fixed;
  inset: 0;
  display: grid;
  place-items: center;
  background: radial-gradient(circle at 50% 40%, rgba(255, 214, 236, 0.88), rgba(155, 123, 212, 0.82));
  backdrop-filter: blur(6px);
  z-index: 50;
  overflow: hidden;
}

.card {
  position: relative;
  width: min(420px, 88vw);
  padding: 28px 26px 26px;
  border-radius: 32px;
  background: rgba(255, 244, 224, 0.97);
  border: 3px solid #d8c4f5;
  box-shadow: 0 20px 60px rgba(91, 63, 140, 0.4);
  text-align: center;
  color: #5b3f8c;
}

.stage {
  position: relative;
  width: 160px;
  height: 140px;
  margin: 0 auto 6px;
}
.rays {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 380px;
  height: 380px;
  margin: -190px 0 0 -190px;
  border-radius: 50%;
  background: repeating-conic-gradient(rgba(255, 255, 255, 0.55) 0 8deg, rgba(255, 255, 255, 0) 8deg 24deg);
  -webkit-mask-image: radial-gradient(circle, #000 0, transparent 68%);
  mask-image: radial-gradient(circle, #000 0, transparent 68%);
  animation: spin 24s linear infinite;
}
.gem {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  filter: drop-shadow(0 0 18px rgba(244, 166, 198, 0.9));
  animation: float 3s ease-in-out infinite;
}

h2 {
  margin: 6px 0 2px;
  font-size: 1.6rem;
  font-weight: 800;
}
.sub {
  font-size: 0.95rem;
  font-weight: 700;
  color: #9b7bd4;
}
p {
  margin: 14px 0 20px;
  font-size: 1.05rem;
  line-height: 1.75;
  font-weight: 600;
}

.btn {
  padding: 12px 34px;
  border: none;
  border-radius: 999px;
  font: inherit;
  font-weight: 800;
  font-size: 1.05rem;
  color: #fff;
  background: linear-gradient(135deg, #f4a6c6, #9b7bd4);
  box-shadow: 0 8px 20px rgba(155, 123, 212, 0.45);
  cursor: pointer;
  transition: transform 0.15s ease;
}
.btn:hover {
  transform: translateY(-2px) scale(1.03);
}
.btn:active {
  transform: scale(0.97);
}
.btn:focus-visible {
  outline: 3px solid #fff;
  outline-offset: 3px;
}

.spark {
  position: absolute;
  bottom: -20px;
  color: #fff7c2;
  text-shadow: 0 0 8px rgba(255, 255, 255, 0.9);
  animation: rise 5s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
@keyframes float {
  0%,
  100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-8px);
  }
}
@keyframes rise {
  0% {
    transform: translateY(0) scale(0.6);
    opacity: 0;
  }
  15% {
    opacity: 1;
  }
  100% {
    transform: translateY(-110vh) scale(1.2);
    opacity: 0;
  }
}

.reward-enter-active,
.reward-leave-active {
  transition: opacity 0.35s ease;
}
.reward-enter-active .card,
.reward-leave-active .card {
  transition: transform 0.45s cubic-bezier(0.2, 1.4, 0.4, 1);
}
.reward-enter-from,
.reward-leave-to {
  opacity: 0;
}
.reward-enter-from .card,
.reward-leave-to .card {
  transform: scale(0.7) translateY(30px);
}
</style>