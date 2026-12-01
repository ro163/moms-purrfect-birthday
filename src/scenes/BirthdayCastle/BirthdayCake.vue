<script setup lang="ts">
import { shallowRef } from 'vue'
import { useRenderLoop } from '@tresjs/core'
import { AdditiveBlending } from 'three'
import type { Object3D } from 'three'
import { content } from '@/data/content'
import { CANDLE_TOTAL, useCastleStore } from '@/stores/castle'
import Interactable from '@/scenes/shared/Interactable.vue'
import { CAKE } from './layout'

const castle = useCastleStore()

const topCandles = Array.from({ length: CANDLE_TOTAL }, (_, i) => {
  const a = (i / CANDLE_TOTAL) * Math.PI * 2
  return { x: Math.cos(a) * 0.34, z: Math.sin(a) * 0.34 }
})
const pearls = Array.from({ length: 14 }, (_, i) => {
  const a = (i / 14) * Math.PI * 2
  return { x: Math.cos(a) * 1.33, z: Math.sin(a) * 1.33 }
})

const flames: (Object3D | null)[] = []
function setFlame(i: number, el: unknown) {
  flames[i] = (el as Object3D | null) ?? null
}
const levels = topCandles.map(() => 0)

const { onLoop } = useRenderLoop()
onLoop(({ delta, elapsed }) => {
  const dt = Math.min(delta, 0.05)
  topCandles.forEach((_, i) => {
    const f = flames[i]
    if (!f) return
    const target = castle.candles.includes(i) && !castle.wished ? 1 : 0
    levels[i] += (target - levels[i]) * (1 - Math.exp(-8 * dt))
    const flick = 1 + Math.sin(elapsed * 14 + i * 2) * 0.14
    f.scale.set(levels[i], levels[i] * flick, levels[i])
    f.visible = levels[i] > 0.02
  })
})
</script>

<template>
  <TresGroup :position="[CAKE.x, 0, CAKE.z]">
    <!-- الطبق -->
    <TresMesh :position="[0, 0.04, 0]" receive-shadow>
      <TresCylinderGeometry :args="[1.75, 1.8, 0.08, 36]" />
      <TresMeshStandardMaterial color="#ffffff" :roughness="0.3" />
    </TresMesh>

    <!-- الطابق الأول -->
    <TresMesh :position="[0, 0.455, 0]" cast-shadow>
      <TresCylinderGeometry :args="[1.3, 1.3, 0.75, 36]" />
      <TresMeshStandardMaterial color="#f9c6d9" :roughness="0.85" />
    </TresMesh>
    <TresMesh :position="[0, 0.83, 0]" :rotation="[Math.PI / 2, 0, 0]">
      <TresTorusGeometry :args="[1.3, 0.08, 10, 40]" />
      <TresMeshStandardMaterial color="#ffffff" :roughness="0.7" />
    </TresMesh>
    <TresMesh v-for="(p, i) in pearls" :key="'p' + i" :position="[p.x, 0.16, p.z]">
      <TresSphereGeometry :args="[0.075, 10, 10]" />
      <TresMeshStandardMaterial color="#ffffff" :roughness="0.3" />
    </TresMesh>

    <!-- الطابق التاني -->
    <TresMesh :position="[0, 1.155, 0]" cast-shadow>
      <TresCylinderGeometry :args="[0.95, 0.95, 0.65, 32]" />
      <TresMeshStandardMaterial color="#fff4e0" :roughness="0.85" />
    </TresMesh>
    <TresMesh :position="[0, 1.48, 0]" :rotation="[Math.PI / 2, 0, 0]">
      <TresTorusGeometry :args="[0.95, 0.07, 10, 36]" />
      <TresMeshStandardMaterial color="#f4a6c6" :roughness="0.7" />
    </TresMesh>

    <!-- الطابق التالت -->
    <TresMesh :position="[0, 1.755, 0]" cast-shadow>
      <TresCylinderGeometry :args="[0.62, 0.62, 0.55, 28]" />
      <TresMeshStandardMaterial color="#d8c4f5" :roughness="0.85" />
    </TresMesh>
    <TresMesh :position="[0, 2.03, 0]" :rotation="[Math.PI / 2, 0, 0]">
      <TresTorusGeometry :args="[0.62, 0.06, 10, 32]" />
      <TresMeshStandardMaterial color="#ffffff" :roughness="0.7" />
    </TresMesh>

    <!-- الشموع -->
    <TresGroup v-for="(c, i) in topCandles" :key="'c' + i" :position="[c.x, 0, c.z]">
      <TresMesh :position="[0, 2.25, 0]">
        <TresCylinderGeometry :args="[0.045, 0.045, 0.42, 8]" />
        <TresMeshStandardMaterial :color="i % 2 ? '#f4a6c6' : '#ffd98a'" :roughness="0.8" />
      </TresMesh>
      <TresGroup :ref="(el) => setFlame(i, el)" :position="[0, 2.55, 0]" :scale="[0.0001, 0.0001, 0.0001]" :visible="false">
        <TresMesh :scale="[1, 1.5, 1]">
          <TresSphereGeometry :args="[0.07, 10, 10]" />
          <TresMeshBasicMaterial color="#ffd36a" />
        </TresMesh>
        <TresMesh>
          <TresSphereGeometry :args="[0.28, 12, 12]" />
          <TresMeshBasicMaterial
            color="#ffb54d"
            transparent
            :opacity="0.3"
            :depth-write="false"
            :blending="AdditiveBlending"
          />
        </TresMesh>
      </TresGroup>
    </TresGroup>

    <!-- كريز -->
    <TresMesh :position="[0, 2.12, 0]">
      <TresSphereGeometry :args="[0.1, 12, 12]" />
      <TresMeshStandardMaterial color="#e0405f" :roughness="0.3" />
    </TresMesh>

    <TresPointLight :position="[0, 2.8, 0]" color="#ffb3d9" :intensity="7" :distance="9" :decay="2" />

    <TresMesh :position="[0, 0.035, 0]" :rotation="[-Math.PI / 2, 0, 0]">
      <TresRingGeometry :args="[2.0, 2.5, 48]" />
      <TresMeshBasicMaterial
        color="#ffd6ec"
        transparent
        :opacity="0.3"
        :depth-write="false"
        :blending="AdditiveBlending"
      />
    </TresMesh>

    <Interactable
      id="castle-cake"
      :x="CAKE.x"
      :z="CAKE.z"
      :radius="3.2"
      :prompt="content.castle.prompts.blow"
      :enabled="castle.allLit && !castle.wished"
      @interact="castle.blowOut()"
    />
  </TresGroup>
</template>