<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { content } from '@/data/content'
import { useDialogueStore } from '@/stores/dialogue'
import { useGameStore } from '@/stores/game'
import { useInputStore } from '@/stores/input'
import { useInteractionStore } from '@/stores/interaction'
import { useLevelStore } from '@/stores/level'
import { useUiStore } from '@/stores/ui'

const input = useInputStore()
const ui = useUiStore()
const dialogue = useDialogueStore()
const game = useGameStore()
const level = useLevelStore()
const interaction = useInteractionStore()

const RADIUS = 50
const DEAD_ZONE = 0.12

// الأزرار بتظهر بس وقت اللعب نفسه
const visible = computed(
  () => ui.touchControls && !dialogue.active && !game.rewardOpen && !ui.overlayOpen && !level.overlay,
)

const base = ref<HTMLElement | null>(null)
const knob = ref({ x: 0, y: 0 })
let pid: number | null = null

function reset() {
  knob.value = { x: 0, y: 0 }
  input.joystickX = 0
  input.joystickY = 0
}

function update(e: PointerEvent) {
  const el = base.value
  if (!el) return
  const r = el.getBoundingClientRect()
  let dx = e.clientX - (r.left + r.width / 2)
  let dy = e.clientY - (r.top + r.height / 2)
  const len = Math.hypot(dx, dy)
  if (len > RADIUS) {
    dx = (dx / len) * RADIUS
    dy = (dy / len) * RADIUS
  }
  knob.value = { x: dx, y: dy }
  const nx = dx / RADIUS
  const ny = dy / RADIUS
  if (Math.hypot(nx, ny) < DEAD_ZONE) {
    input.joystickX = 0
    input.joystickY = 0
  } else {
    input.joystickX = nx
    input.joystickY = -ny // فوق = قدّام
  }
}

function onDown(e: PointerEvent) {
  pid = e.pointerId
  ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
  update(e)
}
function onMove(e: PointerEvent) {
  if (e.pointerId === pid) update(e)
}
function onEnd(e: PointerEvent) {
  if (e.pointerId !== pid) return
  pid = null
  reset()
}

watch(visible, (v) => {
  if (!v) {
    pid = null
    reset()
  }
})
onBeforeUnmount(reset)
</script>

<template>
  <div v-if="visible" class="touch">
    <div
      ref="base"
      class="joy"
      @pointerdown.prevent="onDown"
      @pointermove="onMove"
      @pointerup="onEnd"
      @pointercancel="onEnd"
      @lostpointercapture="onEnd"
    >
      <div class="knob" :style="{ transform: `translate(${knob.x}px, ${knob.y}px)` }"></div>
    </div>

    <div v-if="interaction.current" class="plabel">{{ interaction.current.prompt }}</div>
    <button
      class="act"
      :class="{ ready: !!interaction.current }"
      :aria-label="content.menu.interact"
      @pointerdown.prevent="input.requestInteract()"
    >
      🐾
    </button>
  </div>
</template>

<style scoped>
.touch {
  position: fixed;
  inset: 0;
  z-index: 15;
  pointer-events: none;
  user-select: none;
  -webkit-user-select: none;
}

.joy {
  position: absolute;
  left: 22px;
  bottom: max(26px, env(safe-area-inset-bottom));
  width: 136px;
  height: 136px;
  border-radius: 50%;
  background: rgba(255, 244, 224, 0.38);
  border: 3px solid rgba(255, 255, 255, 0.75);
  backdrop-filter: blur(4px);
  box-shadow: 0 8px 24px rgba(91, 63, 140, 0.22);
  touch-action: none;
  pointer-events: auto;
}
.knob {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 58px;
  height: 58px;
  margin: -29px 0 0 -29px;
  border-radius: 50%;
  background: linear-gradient(135deg, #f4a6c6, #9b7bd4);
  box-shadow: 0 6px 16px rgba(91, 63, 140, 0.4);
  pointer-events: none;
}

.act {
  position: absolute;
  right: 28px;
  bottom: max(34px, env(safe-area-inset-bottom));
  width: 84px;
  height: 84px;
  border: 3px solid rgba(255, 255, 255, 0.85);
  border-radius: 50%;
  background: rgba(155, 123, 212, 0.75);
  font-size: 2.2rem;
  box-shadow: 0 8px 24px rgba(91, 63, 140, 0.35);
  touch-action: none;
  pointer-events: auto;
  cursor: pointer;
}
.act.ready {
  background: linear-gradient(135deg, #f4a6c6, #9b7bd4);
  animation: pulse 1.3s ease-in-out infinite;
}
.act:active {
  transform: scale(0.94);
}

.plabel {
  position: absolute;
  right: 124px;
  bottom: 62px;
  max-width: 46vw;
  padding: 8px 16px;
  border-radius: 999px;
  background: rgba(255, 244, 224, 0.95);
  border: 2px solid #f4a6c6;
  color: #5b3f8c;
  font-size: 0.9rem;
  font-weight: 800;
  box-shadow: 0 6px 18px rgba(91, 63, 140, 0.25);
}

@keyframes pulse {
  0%,
  100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.1);
  }
}
</style>