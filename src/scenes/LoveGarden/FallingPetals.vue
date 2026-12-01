<script setup lang="ts">
import { shallowRef } from 'vue'
import { useRenderLoop } from '@tresjs/core'
import type { BufferAttribute, Points } from 'three'
import { mulberry32 } from '@/game/engine/random'

const COUNT = 100
const RADIUS = 17
const rand = mulberry32(55)

const positions = new Float32Array(COUNT * 3)
const speeds = new Float32Array(COUNT)
const phases = new Float32Array(COUNT)
for (let i = 0; i < COUNT; i++) {
  const a = rand() * Math.PI * 2
  const r = Math.sqrt(rand()) * RADIUS
  positions[i * 3] = Math.cos(a) * r
  positions[i * 3 + 1] = rand() * 9
  positions[i * 3 + 2] = Math.sin(a) * r
  speeds[i] = 0.35 + rand() * 0.5
  phases[i] = rand() * Math.PI * 2
}

const pointsRef = shallowRef<Points | null>(null)
const { onLoop } = useRenderLoop()

onLoop(({ delta, elapsed }) => {
  const points = pointsRef.value
  if (!points) return
  const dt = Math.min(delta, 0.05)
  for (let i = 0; i < COUNT; i++) {
    positions[i * 3] += Math.sin(elapsed * 0.8 + phases[i]) * dt * 0.6
    positions[i * 3 + 1] -= speeds[i] * dt
    if (positions[i * 3 + 1] < 0.1) positions[i * 3 + 1] = 8 + rand() * 2
  }
  const attr = points.geometry.getAttribute('position') as BufferAttribute
  attr.needsUpdate = true
})
</script>

<template>
  <TresPoints ref="pointsRef">
    <TresBufferGeometry :position="[positions, 3]" />
    <TresPointsMaterial
      :size="0.22"
      color="#ffb3d1"
      :size-attenuation="true"
      transparent
      :opacity="0.9"
      :depth-write="false"
    />
  </TresPoints>
</template>