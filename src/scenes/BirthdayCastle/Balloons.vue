<script setup lang="ts">
import { useRenderLoop } from '@tresjs/core'
import type { Object3D } from 'three'
import { balloons } from './layout'

const groups: (Object3D | null)[] = []
function setRef(i: number, el: unknown) {
  groups[i] = (el as Object3D | null) ?? null
}

// البالونة بتتمايل من الأرض (الخيط ثابت)
const { onLoop } = useRenderLoop()
onLoop(({ elapsed }) => {
  balloons.forEach((b, i) => {
    const g = groups[i]
    if (!g) return
    g.rotation.z = Math.sin(elapsed * 0.7 + b.phase) * 0.05
    g.rotation.x = Math.cos(elapsed * 0.6 + b.phase) * 0.04
  })
})
</script>

<template>
  <TresGroup v-for="(b, i) in balloons" :key="i" :ref="(el) => setRef(i, el)" :position="[b.x, 0, b.z]">
    <TresMesh :position="[0, b.y / 2, 0]">
      <TresCylinderGeometry :args="[0.012, 0.012, b.y, 4]" />
      <TresMeshBasicMaterial color="#ffffff" />
    </TresMesh>
    <TresMesh :position="[0, b.y + b.s * 0.9, 0]" :scale="[b.s, b.s * 1.2, b.s]" cast-shadow>
      <TresSphereGeometry :args="[0.5, 16, 14]" />
      <TresMeshStandardMaterial :color="b.color" :roughness="0.3" :metalness="0.05" />
    </TresMesh>
    <TresMesh :position="[0, b.y + b.s * 0.28, 0]">
      <TresConeGeometry :args="[0.07 * b.s, 0.14 * b.s, 6]" />
      <TresMeshStandardMaterial :color="b.color" :roughness="0.4" />
    </TresMesh>
  </TresGroup>
</template>