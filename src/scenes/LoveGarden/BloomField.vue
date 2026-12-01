<script setup lang="ts">
import { watch } from 'vue'
import { useRenderLoop } from '@tresjs/core'
import type { Object3D } from 'three'
import { palette } from '@/game/config/palette'
import { easeOutBack } from '@/game/engine/easing'
import { useGardenStore } from '@/stores/garden'
import { heartSpots } from './layout'

interface Flower {
  position: [number, number, number]
  scale: number
  color: string
  sector: number
  delay: number
  phase: number
}
const props = defineProps<{ flowers: Flower[] }>()

const garden = useGardenStore()
const groups: (Object3D | null)[] = []
function setRef(i: number, el: unknown) {
  groups[i] = (el as Object3D | null) ?? null
}

// وقت ما كل قطاع بدأ يتفتح (-100 = اتفتح من زمان، من حفظ قديم)
const sectorTime: (number | null)[] = heartSpots.map(() => null)
const nowSeconds = () => performance.now() / 1000

function sync(initial: boolean) {
  heartSpots.forEach((h, i) => {
    if (sectorTime[i] === null && garden.hearts.includes(h.id)) {
      sectorTime[i] = initial ? -100 : nowSeconds()
    }
  })
}
sync(true)
watch(() => garden.hearts.length, () => sync(false))

const { onLoop } = useRenderLoop()
onLoop(() => {
  const now = nowSeconds()
  props.flowers.forEach((f, i) => {
    const g = groups[i]
    if (!g) return
    const t0 = sectorTime[f.sector]
    let s = 0.0001
    if (t0 !== null) {
      const p = Math.min(1, Math.max(0, (now - t0 - f.delay) / 0.9))
      if (p > 0) s = Math.max(0.0001, easeOutBack(p)) * f.scale
    }
    g.scale.setScalar(s)
    g.visible = s > 0.001
    if (g.visible) g.rotation.z = Math.sin(now * 1.5 + f.phase) * 0.06
  })
})
</script>

<template>
  <TresGroup
    v-for="(f, i) in flowers"
    :key="i"
    :ref="(el) => setRef(i, el)"
    :position="f.position"
    :scale="[0.0001, 0.0001, 0.0001]"
  >
    <TresMesh :position="[0, 0.3, 0]">
      <TresCylinderGeometry :args="[0.025, 0.03, 0.6, 6]" />
      <TresMeshStandardMaterial :color="palette.stem" />
    </TresMesh>
    <TresMesh :position="[0, 0.64, 0]" :scale="[1, 0.55, 1]">
      <TresSphereGeometry :args="[0.2, 12, 10]" />
      <TresMeshStandardMaterial :color="f.color" :roughness="0.8" />
    </TresMesh>
    <TresMesh :position="[0, 0.7, 0]">
      <TresSphereGeometry :args="[0.07, 8, 8]" />
      <TresMeshStandardMaterial color="#ffd98a" />
    </TresMesh>
  </TresGroup>
</template>