<script setup lang="ts">
import { shallowRef } from 'vue'
import { useRenderLoop } from '@tresjs/core'
import type { Points, PointsMaterial } from 'three'
import { mulberry32 } from '@/game/engine/random'

const COUNT = 700
const RADIUS = 75
const rand = mulberry32(4242)
const positions = new Float32Array(COUNT * 3)
for (let i = 0; i < COUNT; i++) {
  const theta = rand() * Math.PI * 2
  const y = -0.05 + rand() * 1.05
  const r = Math.sqrt(Math.max(0, 1 - Math.min(1, y) * Math.min(1, y)))
  positions[i * 3] = Math.cos(theta) * r * RADIUS
  positions[i * 3 + 1] = Math.min(1, y) * RADIUS
  positions[i * 3 + 2] = Math.sin(theta) * r * RADIUS
}

const pointsRef = shallowRef<Points | null>(null)
const { onLoop } = useRenderLoop()
onLoop(({ elapsed }) => {
  const p = pointsRef.value
  if (!p) return
  p.rotation.y = elapsed * 0.004
  ;(p.material as PointsMaterial).opacity = 0.78 + Math.sin(elapsed * 1.3) * 0.18
})
</script>

<template>
  <TresPoints ref="pointsRef">
    <TresBufferGeometry :position="[positions, 3]" />
    <TresPointsMaterial
      :size="0.9"
      color="#fff7d6"
      :size-attenuation="true"
      transparent
      :opacity="0.9"
      :depth-write="false"
      :fog="false"
    />
  </TresPoints>
</template>