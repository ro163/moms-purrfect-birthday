<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { content } from '@/data/content'
import { playerState } from '@/game/engine/playerState'
import { heartSpots } from '@/scenes/LoveGarden/layout'
import { useGardenStore } from '@/stores/garden'
import { useInputStore } from '@/stores/input'

const garden = useGardenStore()
const input = useInputStore()

const angle = ref(0)
const near = ref(0)
let raf = 0

function tick() {
  let best: (typeof heartSpots)[number] | null = null
  let bestDist = Infinity
  for (const h of heartSpots) {
    if (garden.hearts.includes(h.id)) continue
    const d = Math.hypot(h.position[0] - playerState.x, h.position[2] - playerState.z)
    if (d < bestDist) {
      bestDist = d
      best = h
    }
  }
  if (best) {
    const vx = best.position[0] - playerState.x
    const vz = best.position[2] - playerState.z
    const yaw = input.cameraYaw
    // "فوق" على الشاشة = اتجاه الكاميرا، "يمين" = عمودي عليه
    const up = vx * -Math.sin(yaw) + vz * -Math.cos(yaw)
    const right = vx * Math.cos(yaw) + vz * -Math.sin(yaw)
    angle.value = (Math.atan2(right, up) * 180) / Math.PI
    near.value = Math.max(0, Math.min(1, 1 - bestDist / 12))
  }
  raf = requestAnimationFrame(tick)
}

onMounted(() => {
  raf = requestAnimationFrame(tick)
})
onBeforeUnmount(() => cancelAnimationFrame(raf))

const label = computed(() => {
  const w = content.garden.warmth
  if (near.value < 0.2) return w[0]
  if (near.value < 0.5) return w[1]
  if (near.value < 0.8) return w[2]
  return w[3]
})
const beat = computed(() => `${(1.2 - near.value * 0.85).toFixed(2)}s`)
</script>

<template>
  <div class="compass" :style="{ '--beat': beat }">
    <div class="dial">
      <div class="arrow" :style="{ transform: `rotate(${angle}deg)` }">
        <span class="head">💗</span>
      </div>
      <div class="dot"></div>
    </div>
    <div class="label">{{ label }}</div>
  </div>
</template>

<style scoped>
.compass {
  position: fixed;
  right: 16px;
  bottom: 70px;
  display: grid;
  justify-items: center;
  gap: 6px;
  padding: 10px 14px 10px;
  border-radius: 22px;
  background: rgba(255, 244, 224, 0.9);
  backdrop-filter: blur(8px);
  border: 2px solid rgba(244, 166, 198, 0.9);
  box-shadow: 0 10px 28px rgba(91, 63, 140, 0.22);
  color: #5b3f8c;
  pointer-events: none;
}
.dial {
  position: relative;
  width: 84px;
  height: 84px;
  border-radius: 50%;
  background: radial-gradient(circle, #fff 0, #fde8f1 100%);
  border: 3px solid #f4a6c6;
}
.arrow {
  position: absolute;
  inset: 0;
}
.head {
  position: absolute;
  top: -6px;
  left: 50%;
  transform: translateX(-50%);
  font-size: 1.6rem;
  animation: beat var(--beat) ease-in-out infinite;
}
.dot {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 8px;
  height: 8px;
  margin: -4px 0 0 -4px;
  border-radius: 50%;
  background: #9b7bd4;
}
.label {
  font-size: 0.85rem;
  font-weight: 800;
}
@keyframes beat {
  0%,
  100% {
    transform: translateX(-50%) scale(1);
  }
  50% {
    transform: translateX(-50%) scale(1.3);
  }
}
</style>