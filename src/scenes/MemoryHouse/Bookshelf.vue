<script setup lang="ts">
import { mulberry32 } from '@/game/engine/random'

defineProps<{ position: [number, number, number]; rotationY: number }>()

const rand = mulberry32(88)
const colors = ['#f4a6c6', '#d8c4f5', '#9b7bd4', '#fff4e0', '#ffd98a', '#9fd8c4', '#f9c6d9']
const SHELF_YS = [0.15, 1.25, 2.35, 3.45]

const books = SHELF_YS.flatMap((y, row) => {
  const out: { position: [number, number, number]; size: [number, number, number]; color: string }[] = []
  let x = -1.55
  while (x < 1.4) {
    const w = 0.14 + rand() * 0.16
    const h = 0.7 + rand() * 0.28
    if (rand() > 0.12) {
      out.push({
        position: [x + w / 2, y + 0.06 + h / 2, 0.02],
        size: [w, h, 0.55],
        color: colors[Math.floor(rand() * colors.length)],
      })
    }
    x += w + 0.02
  }
  return out.map((b) => ({ ...b, key: `${row}-${b.position[0]}` }))
})
</script>

<template>
  <TresGroup :position="position" :rotation="[0, rotationY, 0]">
    <!-- الهيكل -->
    <TresMesh :position="[-1.75, 2.3, 0]" cast-shadow>
      <TresBoxGeometry :args="[0.14, 4.6, 0.9]" />
      <TresMeshStandardMaterial color="#b98b73" :roughness="0.7" />
    </TresMesh>
    <TresMesh :position="[1.75, 2.3, 0]" cast-shadow>
      <TresBoxGeometry :args="[0.14, 4.6, 0.9]" />
      <TresMeshStandardMaterial color="#b98b73" :roughness="0.7" />
    </TresMesh>
    <TresMesh :position="[0, 2.3, -0.4]">
      <TresBoxGeometry :args="[3.5, 4.6, 0.1]" />
      <TresMeshStandardMaterial color="#a67c64" :roughness="0.8" />
    </TresMesh>
    <TresMesh v-for="y in [0.05, 1.15, 2.25, 3.35, 4.55]" :key="y" :position="[0, y, 0]" cast-shadow>
      <TresBoxGeometry :args="[3.5, 0.12, 0.9]" />
      <TresMeshStandardMaterial color="#b98b73" :roughness="0.7" />
    </TresMesh>

    <!-- الكتب -->
    <TresMesh v-for="b in books" :key="b.key" :position="b.position">
      <TresBoxGeometry :args="b.size" />
      <TresMeshStandardMaterial :color="b.color" :roughness="0.8" />
    </TresMesh>
  </TresGroup>
</template>