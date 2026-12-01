<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { content } from '@/data/content'
import type { MemoryItem } from '@/data/content'
import MemoryPhoto from '@/components/UI/MemoryPhoto.vue'
import { useMemoryStore } from '@/stores/memory'

const memory = useMemoryStore()
const focus = ref<MemoryItem | null>(null)

function open(m: MemoryItem) {
  if (memory.matched.includes(m.id)) focus.value = m
}

function onKey(e: KeyboardEvent) {
  if (e.code !== 'Escape' || !memory.albumOpen) return
  if (focus.value) focus.value = null
  else memory.closeAlbum()
}

onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
</script>

<template>
  <Transition name="mm">
    <div v-if="memory.albumOpen" class="overlay" role="dialog" aria-modal="true" @click.self="memory.closeAlbum()">
      <div class="book">
        <header>
          <div class="title">📖 {{ content.memory.album.title }}</div>
          <button class="close" aria-label="إغلاق" @click="memory.closeAlbum()">✕</button>
        </header>

        <p v-if="memory.matched.length === 0" class="empty">{{ content.memory.album.empty }}</p>

        <div class="grid">
          <button
            v-for="(m, i) in content.memory.memories"
            :key="m.id"
            class="polaroid"
            :class="{ locked: !memory.matched.includes(m.id) }"
            :style="{ '--tilt': (i % 2 ? 2 : -2) + 'deg' }"
            @click="open(m)"
          >
            <div class="pic">
              <MemoryPhoto v-if="memory.matched.includes(m.id)" :memory="m" />
              <span v-else class="q">؟</span>
            </div>
            <div class="cap">{{ memory.matched.includes(m.id) ? m.title : content.memory.album.locked }}</div>
          </button>
        </div>
      </div>

      <!-- عرض مكبّر -->
      <Transition name="pop">
        <div v-if="focus" class="focus" @click="focus = null">
          <div class="big">
            <div class="bigpic"><MemoryPhoto :memory="focus" /></div>
            <div class="cap">{{ focus.title }}</div>
          </div>
          <p>{{ focus.caption }}</p>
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

.book {
  width: min(720px, 100%);
  max-height: 100%;
  overflow-y: auto;
  padding: 16px 22px 24px;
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
  font-size: 1.4rem;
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

.empty {
  margin: 14px 0 0;
  font-weight: 700;
  color: #9b7bd4;
}

.grid {
  margin-top: 16px;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 18px 14px;
}

.polaroid {
  padding: 8px 8px 4px;
  border: none;
  border-radius: 6px;
  background: #fff;
  color: #5b3f8c;
  box-shadow: 0 8px 18px rgba(91, 63, 140, 0.28);
  transform: rotate(var(--tilt));
  transition: transform 0.2s ease;
  cursor: pointer;
  font: inherit;
  --emoji: 3rem;
}
.polaroid:hover {
  transform: rotate(0deg) scale(1.04);
}
.polaroid.locked {
  cursor: default;
  opacity: 0.85;
}
.pic {
  aspect-ratio: 1;
  border-radius: 3px;
  overflow: hidden;
  display: grid;
  place-items: center;
}
.polaroid.locked .pic {
  background: linear-gradient(135deg, #cdbbea, #a893cf);
}
.q {
  font-size: 3rem;
  font-weight: 800;
  color: rgba(255, 255, 255, 0.65);
}
.cap {
  padding: 8px 0 4px;
  font-size: 0.95rem;
  font-weight: 800;
}

.focus {
  position: absolute;
  inset: 0;
  z-index: 2;
  display: grid;
  place-content: center;
  justify-items: center;
  gap: 12px;
  padding: 16px;
  text-align: center;
  background: rgba(91, 63, 140, 0.6);
  backdrop-filter: blur(4px);
  color: #fff;
  cursor: pointer;
}
.big {
  width: min(300px, 70vw);
  padding: 14px 14px 8px;
  border-radius: 8px;
  background: #fff;
  color: #5b3f8c;
  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.35);
  transform: rotate(-2deg);
  --emoji: 6rem;
}
.bigpic {
  aspect-ratio: 1;
  border-radius: 4px;
  overflow: hidden;
}
.big .cap {
  font-size: 1.2rem;
}
.focus p {
  max-width: 360px;
  margin: 0;
  font-size: 1.1rem;
  font-weight: 700;
  line-height: 1.8;
}

.mm-enter-active,
.mm-leave-active,
.pop-enter-active,
.pop-leave-active {
  transition: opacity 0.25s ease;
}
.mm-enter-from,
.mm-leave-to,
.pop-enter-from,
.pop-leave-to {
  opacity: 0;
}

@media (max-width: 520px) {
  .grid {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>