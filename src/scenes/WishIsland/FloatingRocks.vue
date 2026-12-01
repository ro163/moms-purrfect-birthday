<script setup lang="ts">
import { useRenderLoop } from '@tresjs/core'
import type { Object3D } from 'three'
import { mulberry32 } from '@/game/engine/random'

const rand = mulberry32(31)
const range = (a: number, b: number) => a + rand() * (b - a)
const colors = ['#b79be6', '#c9b6f2', '#9b7bd4']

const rocks = Array.from({ length: 8 }, (_, i) => {
  const a = (i / 8) * Math.PI * 2 + rand() * 0.5
  const r = range(22, 34)
  return {
    x: Math.cos(a) * r,
    y: range(-3, 7),
    z: Math.sin(a) * r,
    s: range(1.2, 2.8),
    phase: range(0, Math.PI * 2),
    color: colors[i % colors.length],
  }
})

const groups: (Object3D | null)[] = []
function setRef(i: number, el: unknown) {
  groups[i] = (el as Object3D | null) ?? null
}

const { onLoop } = useRenderLoop()
onLoop(({ elapsed }) => {
  rocks.forEach((rock, i) => {
    const g = groups[i]
    if (!g) return
    g.position.y = rock.y + Math.sin(elapsed * 0.6 + rock.phase) * 0.6
    g.rotation.y = elapsed * 0.05 + rock.phase
  })
})
</script>

<template>
  <TresGroup
    v-for="(r, i) in rocks"
    :key="i"
    :ref="(el) => setRef(i, el)"
    :position="[r.x, r.y, r.z]"
    :scale="r.s"
  >
    <TresMesh :scale="[1.3, 0.55, 1.3]">
      <TresDodecahedronGeometry :args="[1, 0]" />
      <TresMeshStandardMaterial :color="r.color" :roughness="0.9" />
    </TresMesh>
    <TresMesh :position="[0, -1.1, 0]" :rotation="[Math.PI, 0, 0]">
      <TresConeGeometry :args="[1.1, 1.8, 6]" />
      <TresMeshStandardMaterial color="#8b6cc0" :roughness="0.95" />
    </TresMesh>
    <TresMesh :position="[0.3, 0.9, 0.1]">
      <TresConeGeometry :args="[0.16, 0.7, 5]" />
      <TresMeshStandardMaterial color="#ffd98a" emissive="#ffd98a" :emissive-intensity="0.8" />
    </TresMesh>
  </TresGroup>
</template>