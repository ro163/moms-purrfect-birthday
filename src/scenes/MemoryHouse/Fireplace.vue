<script setup lang="ts">
import { shallowRef } from 'vue'
import { useRenderLoop } from '@tresjs/core'
import type { Object3D, PointLight } from 'three'

defineProps<{ position: [number, number, number]; rotationY: number }>()

const flames: (Object3D | null)[] = []
function setFlame(i: number, el: unknown) {
  flames[i] = (el as Object3D | null) ?? null
}
const lightRef = shallowRef<PointLight | null>(null)

const FLAMES = [
  { x: -0.35, h: 0.9, r: 0.28, color: '#ff8a3d' },
  { x: 0.05, h: 1.2, r: 0.34, color: '#ffb347' },
  { x: 0.4, h: 0.8, r: 0.26, color: '#ff7a8a' },
]

const { onLoop } = useRenderLoop()
onLoop(({ elapsed }) => {
  flames.forEach((f, i) => {
    if (!f) return
    f.scale.y = 1 + Math.sin(elapsed * 9 + i * 2) * 0.22
    f.scale.x = 1 + Math.sin(elapsed * 7 + i) * 0.1
    f.scale.z = f.scale.x
  })
  if (lightRef.value) lightRef.value.intensity = 14 + Math.sin(elapsed * 11) * 2.5 + Math.sin(elapsed * 5.3) * 1.5
})
</script>

<template>
  <TresGroup :position="position" :rotation="[0, rotationY, 0]">
    <!-- الجسم والمدخنة -->
    <TresMesh :position="[0, 1.7, 0]" cast-shadow receive-shadow>
      <TresBoxGeometry :args="[3.2, 3.4, 1.4]" />
      <TresMeshStandardMaterial color="#e8d5c4" :roughness="0.95" />
    </TresMesh>
    <TresMesh :position="[0, 5.2, -0.1]">
      <TresBoxGeometry :args="[1.8, 3.8, 1.0]" />
      <TresMeshStandardMaterial color="#e8d5c4" :roughness="0.95" />
    </TresMesh>

    <!-- الفتحة -->
    <TresMesh :position="[0, 1.0, 0.66]">
      <TresBoxGeometry :args="[1.9, 1.6, 0.2]" />
      <TresMeshStandardMaterial color="#2a1a1a" :roughness="1" />
    </TresMesh>

    <!-- الرف -->
    <TresMesh :position="[0, 3.45, 0.1]" cast-shadow>
      <TresBoxGeometry :args="[3.9, 0.22, 1.8]" />
      <TresMeshStandardMaterial color="#b98b73" :roughness="0.7" />
    </TresMesh>

    <!-- قلب صغير على الرف -->
    <TresMesh :position="[-1.3, 3.75, 0.2]">
      <TresSphereGeometry :args="[0.16, 12, 12]" />
      <TresMeshStandardMaterial color="#ff8fb8" emissive="#ff8fb8" :emissive-intensity="0.4" />
    </TresMesh>
    <TresMesh :position="[1.3, 3.8, 0.2]">
      <TresConeGeometry :args="[0.2, 0.5, 4]" />
      <TresMeshStandardMaterial color="#f4a6c6" />
    </TresMesh>

    <!-- الحطب -->
    <TresMesh :position="[-0.25, 0.35, 0.65]" :rotation="[0, 0, Math.PI / 2]">
      <TresCylinderGeometry :args="[0.14, 0.14, 1.2, 10]" />
      <TresMeshStandardMaterial color="#6b4a3a" :roughness="1" />
    </TresMesh>
    <TresMesh :position="[0.25, 0.5, 0.65]" :rotation="[0, 0, Math.PI / 2 + 0.2]">
      <TresCylinderGeometry :args="[0.13, 0.13, 1.1, 10]" />
      <TresMeshStandardMaterial color="#7a5646" :roughness="1" />
    </TresMesh>

    <!-- النار -->
    <TresMesh
      v-for="(f, i) in FLAMES"
      :key="i"
      :ref="(el) => setFlame(i, el)"
      :position="[f.x, 0.5 + f.h / 2, 0.7]"
    >
      <TresConeGeometry :args="[f.r, f.h, 10]" />
      <TresMeshBasicMaterial :color="f.color" />
    </TresMesh>

    <TresPointLight ref="lightRef" :position="[0, 1.2, 1.4]" color="#ffb066" :intensity="14" :distance="13" :decay="2" />
  </TresGroup>
</template>