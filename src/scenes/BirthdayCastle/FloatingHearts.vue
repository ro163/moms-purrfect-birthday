<script setup lang="ts">
import { useRenderLoop } from '@tresjs/core'
import type { Object3D } from 'three'
import { createHeartGeometry } from '@/game/engine/heartGeometry'
import { mulberry32 } from '@/game/engine/random'
import { useCastleStore } from '@/stores/castle'

const castle = useCastleStore()
const geo = createHeartGeometry(0.12)
const COUNT = 14
const rand = mulberry32(606)
const colors = ['#ff8fb8', '#f4a6c6', '#ffb3d9', '#d8c4f5']

const hearts = Array.from({ length: COUNT }, (_, i) => ({
  x: (rand() - 0.5) * 18,
  z: -10 + rand() * 16,
  y: rand() * 9,
  speed: 0.5 + rand() * 0.6,
  s: 0.25 + rand() * 0.3,
  phase: rand() * Math.PI * 2,
  color: colors[i % colors.length],
}))

const refs: (Object3D | null)[] = []
function setRef(i: number, el: unknown) {
  refs[i] = (el as Object3D | null) ?? null
}

const { onLoop } = useRenderLoop()
onLoop(({ delta, elapsed }) => {
  const dt = Math.min(delta, 0.05)
  const on = castle.boxOpened
  hearts.forEach((h, i) => {
    const g = refs[i]
    if (!g) return
    g.visible = on
    if (!on) return
    h.y += h.speed * dt
    if (h.y > 10) h.y = 0
    g.position.set(h.x + Math.sin(elapsed * 0.8 + h.phase) * 0.5, h.y, h.z)
    g.rotation.y = elapsed * 0.8 + h.phase
    g.scale.setScalar(h.s * Math.min(1, h.y / 1.5))
  })
})
</script>

<template>
  <TresMesh v-for="(h, i) in hearts" :key="i" :ref="(el) => setRef(i, el)" :geometry="geo" :visible="false">
    <TresMeshStandardMaterial :color="h.color" :emissive="h.color" :emissive-intensity="0.5" :roughness="0.4" />
  </TresMesh>
</template>