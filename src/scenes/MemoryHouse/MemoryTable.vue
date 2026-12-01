<script setup lang="ts">
import { shallowRef } from 'vue'
import { useRenderLoop } from '@tresjs/core'
import { AdditiveBlending } from 'three'
import type { Object3D } from 'three'

defineProps<{ position: [number, number, number] }>()

const crystalRef = shallowRef<Object3D | null>(null)
const { onLoop } = useRenderLoop()
onLoop(({ elapsed }) => {
  const c = crystalRef.value
  if (!c) return
  c.rotation.y = elapsed * 0.8
  c.position.y = 1.95 + Math.sin(elapsed * 1.8) * 0.12
})

const cards = [
  { x: -0.5, z: 0.2, r: 0.4 },
  { x: 0.1, z: -0.45, r: -0.3 },
  { x: 0.55, z: 0.3, r: 0.9 },
  { x: -0.15, z: 0.6, r: -0.6 },
]
</script>

<template>
  <TresGroup :position="position">
    <!-- الرجل والقاعدة -->
    <TresMesh :position="[0, 0.06, 0]" receive-shadow>
      <TresCylinderGeometry :args="[0.7, 0.8, 0.12, 24]" />
      <TresMeshStandardMaterial color="#b98b73" :roughness="0.7" />
    </TresMesh>
    <TresMesh :position="[0, 0.5, 0]" cast-shadow>
      <TresCylinderGeometry :args="[0.2, 0.28, 0.9, 16]" />
      <TresMeshStandardMaterial color="#b98b73" :roughness="0.7" />
    </TresMesh>

    <!-- السطح ومفرش -->
    <TresMesh :position="[0, 1.0, 0]" cast-shadow receive-shadow>
      <TresCylinderGeometry :args="[1.15, 1.15, 0.12, 36]" />
      <TresMeshStandardMaterial color="#d8c4f5" :roughness="0.85" />
    </TresMesh>
    <TresMesh :position="[0, 1.07, 0]">
      <TresCylinderGeometry :args="[0.95, 0.95, 0.03, 36]" />
      <TresMeshStandardMaterial color="#fff4e0" :roughness="0.9" />
    </TresMesh>

    <!-- كروت متبعترة -->
    <TresMesh v-for="(c, i) in cards" :key="i" :position="[c.x, 1.1, c.z]" :rotation="[0, c.r, 0]">
      <TresBoxGeometry :args="[0.42, 0.02, 0.6]" />
      <TresMeshStandardMaterial color="#f4a6c6" :roughness="0.7" />
    </TresMesh>

    <!-- الكريستالة -->
    <TresMesh ref="crystalRef" :position="[0, 1.95, 0]" :scale="[0.5, 0.75, 0.5]">
      <TresOctahedronGeometry :args="[0.6, 0]" />
      <TresMeshStandardMaterial
        color="#ffb3d9"
        emissive="#ff8fd0"
        :emissive-intensity="0.7"
        :roughness="0.15"
        :metalness="0.2"
      />
    </TresMesh>
    <TresPointLight :position="[0, 2.2, 0]" color="#ffb3e6" :intensity="7" :distance="8" :decay="2" />

    <!-- حلقة نور على الأرض (علامة التفاعل) -->
    <TresMesh :position="[0, 0.03, 0]" :rotation="[-Math.PI / 2, 0, 0]">
      <TresRingGeometry :args="[1.7, 2.1, 48]" />
      <TresMeshBasicMaterial
        color="#ffd6ec"
        transparent
        :opacity="0.3"
        :depth-write="false"
        :blending="AdditiveBlending"
      />
    </TresMesh>
  </TresGroup>
</template>
