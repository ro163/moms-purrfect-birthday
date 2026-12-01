<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { content } from '@/data/content'
import { useLevels } from '@/composables/useLevels'
import type { LevelEntry } from '@/composables/useLevels'
import { useResetAll } from '@/composables/useResetAll'
import { useDialogueStore } from '@/stores/dialogue'
import { useGameStore } from '@/stores/game'
import { useLevelStore } from '@/stores/level'
import { useUiStore } from '@/stores/ui'
import AudioSettings from './AudioSettings.vue'
import QualitySettings from './QualitySettings.vue'
import { usePerfStore } from '@/stores/perf'

const ui = useUiStore()
const level = useLevelStore()
const dialogue = useDialogueStore()
const game = useGameStore()
const levels = useLevels()
const resetAll = useResetAll()
const perf = usePerfStore()

const open = ref(false)
const resumeRef = ref<HTMLButtonElement | null>(null)
const canFullscreen = !!document.fullscreenEnabled
const isFullscreen = ref(!!document.fullscreenElement)

const canOpen = computed(() => !ui.overlayOpen && !dialogue.active && !game.rewardOpen && !level.overlay)

async function openMenu() {
  if (!canOpen.value) return
  open.value = true
  ui.overlayOpen = true // بيوقف حركة رونا والتفاعل
  await nextTick()
  resumeRef.value?.focus()
}
function close() {
  open.value = false
  ui.overlayOpen = false
}

function go(l: LevelEntry) {
  if (!l.unlocked || l.id === level.current) return
  close()
  level.goTo(l.id, `${l.emoji} ${l.title}`)
}

function toggleFullscreen() {
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {})
  else document.documentElement.requestFullscreen().catch(() => {})
}
function onFullscreenChange() {
  isFullscreen.value = !!document.fullscreenElement
}

function restart() {
  if (window.confirm(content.menu.restartConfirm)) resetAll()
}

// Esc بتفتح وتقفل القايمة. (capture عشان تشتغل قبل نوافذ تانية بتقفل بـ Esc)
function onKey(e: KeyboardEvent) {
  if (e.code !== 'Escape') return
  if (open.value) close()
  else if (canOpen.value) openMenu()
}

onMounted(() => {
  window.addEventListener('keydown', onKey, true)
  document.addEventListener('fullscreenchange', onFullscreenChange)
})
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKey, true)
  document.removeEventListener('fullscreenchange', onFullscreenChange)
  if (open.value) ui.overlayOpen = false
})
</script>

<template>
  <button class="menu-btn" :disabled="!canOpen" :aria-label="content.menu.button" @click="openMenu">☰</button>

  <Transition name="menu">
    <div v-if="open" class="overlay" role="dialog" aria-modal="true" @click.self="close">
      <div class="sheet">
        <header>
          <div class="title">{{ content.menu.title }}</div>
          <button class="x" aria-label="إغلاق" @click="close">✕</button>
        </header>

        <button ref="resumeRef" class="main" @click="close">{{ content.menu.resume }}</button>

        <div class="sec">{{ content.menu.places }}</div>
        <ul class="levels">
          <li v-for="l in levels" :key="l.id">
            <button :disabled="!l.unlocked" :class="{ here: l.id === level.current }" @click="go(l)">
              <span class="e">{{ l.unlocked ? l.emoji : '🔒' }}</span>
              <span class="t">{{ l.unlocked ? l.title : content.menu.locked }}</span>
              <small v-if="l.id === level.current">{{ content.menu.here }}</small>
            </button>
          </li>
        </ul>

                <AudioSettings />
                        <QualitySettings />
        <div class="opts">
          <button v-if="canFullscreen" @click="toggleFullscreen">
            {{ isFullscreen ? content.menu.exitFullscreen : content.menu.fullscreen }}
          </button>
          <button @click="ui.setTouchControls(!ui.touchControls)">
            {{ ui.touchControls ? content.menu.touchOn : content.menu.touchOff }}
          </button>

          <button @click="perf.show = !perf.show">
            {{ perf.show ? content.menu.statsOn : content.menu.statsOff }}
          </button>

        </div>

        <button class="danger" @click="restart">{{ content.menu.restart }}</button>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.menu-btn {
  position: fixed;
  top: 12px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 12;
  width: 46px;
  height: 46px;
  border: 2px solid rgba(216, 196, 245, 0.95);
  border-radius: 50%;
  background: rgba(255, 244, 224, 0.92);
  color: #5b3f8c;
  font-size: 1.4rem;
  box-shadow: 0 8px 22px rgba(91, 63, 140, 0.25);
  cursor: pointer;
  pointer-events: auto;
}
.menu-btn:disabled {
  opacity: 0.45;
  cursor: default;
}

.overlay {
  position: fixed;
  inset: 0;
  z-index: 90;
  display: grid;
  place-items: center;
  padding: 16px;
  background: rgba(91, 63, 140, 0.55);
  backdrop-filter: blur(6px);
  color: #5b3f8c;
}

.sheet {
  width: min(400px, 100%);
  max-height: 100%;
  overflow-y: auto;
  display: grid;
  gap: 10px;
  padding: 16px 18px 18px;
  border-radius: 28px;
  background: rgba(255, 244, 224, 0.98);
  border: 3px solid #d8c4f5;
  box-shadow: 0 20px 60px rgba(91, 63, 140, 0.45);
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
.x {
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

.main {
  padding: 13px;
  border: none;
  border-radius: 16px;
  font: inherit;
  font-weight: 800;
  font-size: 1.1rem;
  color: #fff;
  background: linear-gradient(135deg, #f4a6c6, #9b7bd4);
  box-shadow: 0 8px 20px rgba(155, 123, 212, 0.4);
  cursor: pointer;
}

.sec {
  margin-top: 4px;
  font-size: 0.85rem;
  font-weight: 800;
  color: #9b7bd4;
}

.levels {
  margin: 0;
  padding: 0;
  list-style: none;
  display: grid;
  gap: 6px;
}
.levels button {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 9px 12px;
  border: 2px solid transparent;
  border-radius: 14px;
  background: #fff;
  color: #5b3f8c;
  font: inherit;
  font-weight: 800;
  text-align: right;
  box-shadow: 0 3px 10px rgba(91, 63, 140, 0.12);
  cursor: pointer;
}
.levels button:hover:not(:disabled) {
  border-color: #f4a6c6;
}
.levels button:disabled {
  opacity: 0.55;
  cursor: default;
}
.levels button.here {
  border-color: #9b7bd4;
  background: #f6edff;
}
.e {
  flex: none;
  font-size: 1.4rem;
}
.t {
  flex: 1;
}
small {
  font-size: 0.78rem;
  color: #9b7bd4;
}

.opts {
  display: grid;
  gap: 6px;
  margin-top: 2px;
}
.opts button {
  padding: 10px 12px;
  border: none;
  border-radius: 14px;
  background: #fff;
  color: #5b3f8c;
  font: inherit;
  font-weight: 700;
  text-align: right;
  box-shadow: 0 3px 10px rgba(91, 63, 140, 0.12);
  cursor: pointer;
}

.danger {
  margin-top: 4px;
  padding: 9px 12px;
  border: none;
  border-radius: 14px;
  background: transparent;
  color: #b2547e;
  font: inherit;
  font-size: 0.9rem;
  font-weight: 700;
  cursor: pointer;
}

button:focus-visible {
  outline: 3px solid #9b7bd4;
  outline-offset: 2px;
}

.menu-enter-active,
.menu-leave-active {
  transition: opacity 0.25s ease;
}
.menu-enter-active .sheet,
.menu-leave-active .sheet {
  transition: transform 0.3s cubic-bezier(0.2, 1.3, 0.4, 1);
}
.menu-enter-from,
.menu-leave-to {
  opacity: 0;
}
.menu-enter-from .sheet,
.menu-leave-to .sheet {
  transform: scale(0.92) translateY(14px);
}
</style>