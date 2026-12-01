<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { content } from '@/data/content'
import { sceneLoaders } from '@/scenes/loaders'
import { useAppStore } from '@/stores/app'
import { useGameStore } from '@/stores/game'
import { useLevelStore } from '@/stores/level'
import { useUiStore } from '@/stores/ui'
import { playSfx, unlockAudio } from '@/game/audio/engine'

const app = useAppStore()
const game = useGameStore()
const level = useLevelStore()
const ui = useUiStore()

const state = ref<'loading' | 'ready' | 'error'>('loading')
const hasSave = game.introSeen
const portrait = window.matchMedia('(orientation: portrait)').matches
const showRotate = computed(() => ui.touchControls && portrait)

const hearts = Array.from({ length: 12 }, (_, i) => ({
  left: (i * 41) % 100,
  delay: (i * 0.7) % 7,
  dur: 8 + (i % 5),
  size: 16 + ((i * 9) % 22),
}))

// نحمّل المكان الحالي والخط قبل ما نفتح الزرار (والتقدم مفيش بيتحسب وهمي)
async function prepare() {
  state.value = 'loading'
  try {
    const fontsWait = Promise.race([
      document.fonts?.ready ?? Promise.resolve(),
      new Promise<void>((resolve) => window.setTimeout(resolve, 4000)),
    ])
    const minDelay = new Promise<void>((resolve) => window.setTimeout(resolve, 700)) // عشان الشاشة ماتومضش
    await Promise.all([sceneLoaders[level.current](), fontsWait, minDelay])
    state.value = 'ready'
  } catch (err) {
    console.error('[start] load failed:', err)
    state.value = 'error'
  }
}

function start() {
  if (state.value !== 'ready') return
  unlockAudio().then(() => playSfx('star')) // ضغطة اللاعبة هي اللي بتفتح الصوت
  app.started = true
}
function retry() {
  window.location.reload()
}

onMounted(prepare)
</script>

<template>
  <Transition name="start">
    <div v-if="!app.started" class="start">
      <span
        v-for="(h, i) in hearts"
        :key="i"
        class="float"
        :style="{ left: h.left + '%', animationDelay: h.delay + 's', animationDuration: h.dur + 's', fontSize: h.size + 'px' }"
        >{{ i % 3 === 0 ? '✨' : '💗' }}</span
      >

      <div class="card">
        <div class="cat">🐱</div>
        <div class="brand">{{ content.start.brand }}</div>
        <h1>{{ content.start.title }}</h1>
        <p class="sub">{{ content.start.subtitle }} 🐾</p>

        <template v-if="state === 'loading'">
          <div class="dots"><span></span><span></span><span></span></div>
          <p class="status">{{ content.start.loading }}</p>
        </template>

        <template v-else-if="state === 'ready'">
          <button class="btn" @click="start">{{ hasSave ? content.start.resume : content.start.play }}</button>
          <p v-if="showRotate" class="status">{{ content.start.rotate }}</p>
        </template>

        <template v-else>
          <p class="status err">{{ content.start.errorTitle }}</p>
          <p class="status">{{ content.start.errorText }}</p>
          <button class="btn" @click="retry">{{ content.start.retry }}</button>
        </template>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.start {
  position: fixed;
  inset: 0;
  z-index: 120;
  display: grid;
  place-items: center;
  padding: 16px;
  overflow: hidden;
  background: radial-gradient(circle at 50% 30%, #ffe6f2 0, #e9c9f2 50%, #a98be0 100%);
  color: #5b3f8c;
}

.card {
  position: relative;
  z-index: 1;
  width: min(520px, 100%);
  display: grid;
  justify-items: center;
  gap: 10px;
  text-align: center;
}
.cat {
  font-size: clamp(4rem, 18vw, 6.5rem);
  animation: float 3s ease-in-out infinite;
  filter: drop-shadow(0 8px 14px rgba(91, 63, 140, 0.3));
}
.brand {
  font-size: 0.95rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  color: #9b7bd4;
  direction: ltr;
}
h1 {
  margin: 0;
  font-size: clamp(2.2rem, 9vw, 3.8rem);
  font-weight: 800;
  line-height: 1.4;
  color: #fff;
  text-shadow: 0 4px 18px rgba(91, 63, 140, 0.5);
}
.sub {
  margin: 0 0 12px;
  font-size: 1.3rem;
  font-weight: 700;
  color: #fff;
  text-shadow: 0 2px 10px rgba(91, 63, 140, 0.4);
}
.status {
  margin: 0;
  font-size: 1rem;
  font-weight: 700;
}
.status.err {
  font-size: 1.2rem;
}

.btn {
  margin-top: 8px;
  padding: 14px 44px;
  border: none;
  border-radius: 999px;
  font: inherit;
  font-weight: 800;
  font-size: 1.2rem;
  color: #fff;
  background: linear-gradient(135deg, #f4a6c6, #9b7bd4);
  box-shadow: 0 10px 26px rgba(91, 63, 140, 0.45);
  cursor: pointer;
  animation: pulse 2s ease-in-out infinite;
}
.btn:hover {
  transform: translateY(-2px) scale(1.03);
}
.btn:focus-visible {
  outline: 3px solid #fff;
  outline-offset: 3px;
}

.dots {
  display: flex;
  gap: 10px;
  margin-top: 6px;
}
.dots span {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: #f4a6c6;
  animation: dot 1s ease-in-out infinite;
}
.dots span:nth-child(2) {
  animation-delay: 0.15s;
}
.dots span:nth-child(3) {
  animation-delay: 0.3s;
}

.float {
  position: absolute;
  bottom: -40px;
  opacity: 0;
  animation: rise linear infinite;
}

@keyframes rise {
  0% {
    transform: translateY(0) scale(0.7);
    opacity: 0;
  }
  15% {
    opacity: 0.9;
  }
  100% {
    transform: translateY(-115vh) scale(1.2);
    opacity: 0;
  }
}
@keyframes float {
  0%,
  100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-10px);
  }
}
@keyframes dot {
  0%,
  100% {
    transform: translateY(0);
    opacity: 0.5;
  }
  50% {
    transform: translateY(-9px);
    opacity: 1;
  }
}
@keyframes pulse {
  0%,
  100% {
    box-shadow: 0 10px 26px rgba(91, 63, 140, 0.45);
  }
  50% {
    box-shadow: 0 10px 40px rgba(244, 166, 198, 0.9);
  }
}

.start-enter-active,
.start-leave-active {
  transition: opacity 0.7s ease;
}
.start-enter-from,
.start-leave-to {
  opacity: 0;
}
</style>