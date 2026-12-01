<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { content } from '@/data/content'
import type { MemoryItem } from '@/data/content'
import MemoryPhoto from '@/components/UI/MemoryPhoto.vue'
import { useMemoryStore } from '@/stores/memory'
import { playSfx } from '@/game/audio/engine'

interface Card {
  uid: number
  memory: MemoryItem
  flipped: boolean
  matched: boolean
}

const memory = useMemoryStore()
const cards = ref<Card[]>([])
const first = ref<number | null>(null)
const busy = ref(false)
const tries = ref(0)
const reveal = ref<MemoryItem | null>(null)

const timers: number[] = []
function later(fn: () => void, ms: number) {
  timers.push(window.setTimeout(fn, ms))
}
function clearTimers() {
  timers.forEach((t) => window.clearTimeout(t))
  timers.length = 0
}

const ar = (n: number) => n.toLocaleString('ar-EG')
const remainingPairs = computed(() => cards.value.filter((c) => !c.matched).length / 2)

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    const tmp = a[i]
    a[i] = a[j]
    a[j] = tmp
  }
  return a
}

// اللوحة فيها الذكريات اللي لسه ماترجعتش بس
function build() {
  clearTimers()
  first.value = null
  busy.value = false
  tries.value = 0
  reveal.value = null
  const remaining = content.memory.memories.filter((m) => !memory.matched.includes(m.id))
  const deck: Card[] = remaining.flatMap((m, i) => [
    { uid: i * 2, memory: m, flipped: false, matched: false },
    { uid: i * 2 + 1, memory: m, flipped: false, matched: false },
  ])
  cards.value = shuffle(deck)
}

function flip(i: number) {
  if (busy.value || reveal.value) return
  const card = cards.value[i]
  if (!card || card.flipped || card.matched) return
  card.flipped = true
    playSfx('flip')

  if (first.value === null) {
    first.value = i
    return
  }

  tries.value++
  const a = cards.value[first.value]
  const b = card
  first.value = null
  busy.value = true

  if (a.memory.id === b.memory.id) {
    later(() => {
      a.matched = true
      b.matched = true
      busy.value = false
      memory.unlock(a.memory.id)
      reveal.value = a.memory
    }, 500)
  } else {
    later(() => {
            playSfx('wrong')
      a.flipped = false
      b.flipped = false
      busy.value = false
    }, 900)
  }
}

function closeReveal() {
  reveal.value = null
  if (cards.value.every((c) => c.matched)) {
    memory.closeGame()
    memory.finish()
  }
}

function onKey(e: KeyboardEvent) {
  if (e.code === 'Escape' && memory.gameOpen && !reveal.value) memory.closeGame()
}

watch(
  () => memory.gameOpen,
  (open) => {
    if (open) build()
    else clearTimers()
  },
  { immediate: true },
)
onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKey)
  clearTimers()
})
</script>

<template>
  <Transition name="mm">
    <div v-if="memory.gameOpen" class="overlay" role="dialog" aria-modal="true">
      <div class="sheet">
        <header>
          <div class="title">🃏 {{ content.memory.game.title }}</div>
          <button class="close" :disabled="!!reveal" aria-label="إغلاق" @click="memory.closeGame()">✕</button>
        </header>

        <div class="stats">
          <span>{{ content.memory.game.tries }}: {{ ar(tries) }}</span>
          <span>{{ content.memory.game.left }}: {{ ar(remainingPairs) }}</span>
        </div>
        <p class="hint">{{ content.memory.game.hint }}</p>

        <div class="grid">
          <button
            v-for="(c, i) in cards"
            :key="c.uid"
            class="card"
            :class="{ flipped: c.flipped || c.matched, matched: c.matched }"
            @click="flip(i)"
          >
            <span class="face back">🐾</span>
            <span class="face front"><MemoryPhoto :memory="c.memory" /></span>
          </button>
        </div>
      </div>

      <!-- ظهور الذكرى -->
      <Transition name="pop">
        <div v-if="reveal" class="reveal">
          <div class="polaroid">
            <div class="pic"><MemoryPhoto :memory="reveal" /></div>
            <div class="cap">{{ reveal.title }}</div>
          </div>
          <p>{{ reveal.caption }}</p>
          <div class="saved">✨ {{ content.memory.game.saved }}</div>
          <button class="btn" @click="closeReveal">{{ content.ui.continue }}</button>
        </div>
      </Transition>
    </div>
  </Transition>
</template>

<style scoped>
.overlay {
  position: fixed;
  inset: 0;
  z-index: 30;
  display: grid;
  place-items: center;
  padding: 16px;
  background: radial-gradient(circle at 50% 30%, rgba(255, 214, 236, 0.9), rgba(155, 123, 212, 0.88));
  backdrop-filter: blur(6px);
  color: #5b3f8c;
}

.sheet {
  width: min(560px, 100%);
  max-height: 100%;
  overflow-y: auto;
  padding: 16px 18px 20px;
  border-radius: 28px;
  background: rgba(255, 244, 224, 0.97);
  border: 3px solid #d8c4f5;
  box-shadow: 0 20px 60px rgba(91, 63, 140, 0.4);
}

header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.title {
  font-size: 1.35rem;
  font-weight: 800;
}
.close {
  width: 38px;
  height: 38px;
  border: none;
  border-radius: 50%;
  background: #f4a6c6;
  color: #fff;
  font: inherit;
  font-weight: 800;
  cursor: pointer;
}
.close:disabled {
  opacity: 0.4;
  cursor: default;
}

.stats {
  margin-top: 8px;
  display: flex;
  gap: 18px;
  font-weight: 800;
  font-size: 0.95rem;
  color: #9b7bd4;
}
.hint {
  margin: 6px 0 12px;
  font-size: 0.95rem;
  font-weight: 600;
}

.grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 10px;
}

.card {
  position: relative;
  aspect-ratio: 1 / 1.15;
  padding: 0;
  border: none;
  background: none;
  cursor: pointer;
  perspective: 700px;
  font: inherit;
  --emoji: 2.4rem;
}
.face {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  border-radius: 16px;
  overflow: hidden;
  backface-visibility: hidden;
  transition: transform 0.5s cubic-bezier(0.3, 1.2, 0.5, 1);
  border: 3px solid #fff;
  box-shadow: 0 6px 14px rgba(91, 63, 140, 0.25);
}
.back {
  background: linear-gradient(135deg, #f4a6c6, #9b7bd4);
  font-size: 1.9rem;
  transform: rotateY(0deg);
}
.front {
  background: #fff;
  transform: rotateY(180deg);
}
.card.flipped .back {
  transform: rotateY(-180deg);
}
.card.flipped .front {
  transform: rotateY(0deg);
}
.card.matched .front {
  border-color: #ffd98a;
  box-shadow: 0 0 18px rgba(255, 217, 138, 0.95);
  animation: glow 1.4s ease-in-out infinite;
}
.card:focus-visible {
  outline: 3px solid #9b7bd4;
  outline-offset: 3px;
  border-radius: 16px;
}
@keyframes glow {
  0%,
  100% {
    filter: brightness(1);
  }
  50% {
    filter: brightness(1.12);
  }
}

.reveal {
  position: absolute;
  inset: 0;
  z-index: 2;
  display: grid;
  place-content: center;
  justify-items: center;
  gap: 10px;
  padding: 16px;
  text-align: center;
  background: rgba(91, 63, 140, 0.55);
  backdrop-filter: blur(4px);
  color: #fff;
}
.polaroid {
  width: min(240px, 60vw);
  padding: 12px 12px 8px;
  border-radius: 8px;
  background: #fff;
  color: #5b3f8c;
  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.35);
  transform: rotate(-3deg);
  animation: drop 0.6s cubic-bezier(0.2, 1.4, 0.4, 1);
  --emoji: 5rem;
}
.pic {
  aspect-ratio: 1;
  border-radius: 4px;
  overflow: hidden;
}
.cap {
  padding: 10px 0 4px;
  font-size: 1.15rem;
  font-weight: 800;
}
.reveal p {
  max-width: 340px;
  margin: 6px 0 0;
  font-size: 1.1rem;
  font-weight: 700;
  line-height: 1.8;
}
.saved {
  font-weight: 800;
  color: #ffe6a8;
}
.btn {
  margin-top: 6px;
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
}
.btn:focus-visible {
  outline: 3px solid #fff;
  outline-offset: 3px;
}
@keyframes drop {
  from {
    transform: translateY(-40px) rotate(-12deg) scale(0.8);
    opacity: 0;
  }
  to {
    transform: translateY(0) rotate(-3deg) scale(1);
    opacity: 1;
  }
}

.mm-enter-active,
.mm-leave-active {
  transition: opacity 0.3s ease;
}
.mm-enter-from,
.mm-leave-to {
  opacity: 0;
}
.pop-enter-active,
.pop-leave-active {
  transition: opacity 0.25s ease;
}
.pop-enter-from,
.pop-leave-to {
  opacity: 0;
}

@media (max-width: 520px) {
  .grid {
    grid-template-columns: repeat(3, 1fr);
    gap: 8px;
  }
  .card {
    --emoji: 2rem;
  }
}
</style>