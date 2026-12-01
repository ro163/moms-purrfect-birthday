<script setup lang="ts">
import { shallowRef } from 'vue'
import { useRenderLoop } from '@tresjs/core'
import type { Object3D } from 'three'
import { createFlatHeartGeometry, createHeartGeometry } from '@/game/engine/heartGeometry'
import { POND } from './layout'

const flat = createFlatHeartGeometry()
const small = createHeartGeometry(0.14)
const COUNT = 6
const RADIUS = 3.7

const orbits = Array.from({ length: COUNT }, (_, i) => {
  const a = (i / COUNT) * Math.PI * 2
  return {
    position: [Math.cos(a) * RADIUS, 0, Math.sin(a) * RADIUS] as [number, number, number],
    rotationY: Math.PI / 2 - a, // الوش ناحية بره
  }
})

const orbitRef = shallowRef<Object3D | null>(null)
const { onLoop } = useRenderLoop()
onLoop(({ elapsed }) => {
  const o = orbitRef.value
  if (!o) return
  o.rotation.y = elapsed * 0.35
  o.position.y = 1.1 + Math.sin(elapsed * 1.2) * 0.15
})
</script>

<template>
  <TresGroup :position="[POND.x, 0, POND.z]">
    <!-- الحافة -->
    <TresMesh
      :geometry="flat"
      :position="[0, 0.025, 0]"
      :rotation="[-Math.PI / 2, 0, 0]"
      :scale="[POND.scale * 1.14, POND.scale * 1.14, 1]"
      receive-shadow
    >
      <TresMeshStandardMaterial color="#fff4e0" :roughness="0.9" />
    </TresMesh>

    <!-- المية -->
    <TresMesh
      :geometry="flat"
      :position="[0, 0.05, 0]"
      :rotation="[-Math.PI / 2, 0, 0]"
      :scale="[POND.scale, POND.scale, 1]"
    >
      <TresMeshStandardMaterial
        color="#ffb3d1"
        emissive="#ff8fb8"
        :emissive-intensity="0.35"
        :roughness="0.15"
        :metalness="0.1"
      />
    </TresMesh>

    <!-- ورق الزنبق -->
    <TresMesh :position="[-0.9, 0.065, 0.3]" :rotation="[-Math.PI / 2, 0, 0]">
      <TresCircleGeometry :args="[0.35, 16]" />
      <TresMeshStandardMaterial color="#9fd8b4" :roughness="0.8" />
    </TresMesh>
    <TresMesh :position="[0.8, 0.065, -0.4]" :rotation="[-Math.PI / 2, 0, 0]">
      <TresCircleGeometry :args="[0.3, 16]" />
      <TresMeshStandardMaterial color="#9fd8b4" :roughness="0.8" />
    </TresMesh>
    <TresMesh :position="[0.2, 0.065, 0.9]" :rotation="[-Math.PI / 2, 0, 0]">
      <TresCircleGeometry :args="[0.28, 16]" />
      <TresMeshStandardMaterial color="#9fd8b4" :roughness="0.8" />
    </TresMesh>

    <!-- قلوب صغيرة بتدور -->
    <TresGroup ref="orbitRef" :position="[0, 1.1, 0]">
      <TresGroup v-for="(o, i) in orbits" :key="i" :position="o.position" :rotation="[0, o.rotationY, 0]">
        <TresMesh :geometry="small" :scale="[0.32, 0.32, 0.32]">
          <TresMeshStandardMaterial color="#ff9ec4" emissive="#ff7aa8" :emissive-intensity="0.45" :roughness="0.4" />
        </TresMesh>
      </TresGroup>
    </TresGroup>

    <TresPointLight :position="[0, 1.6, 0]" color="#ffb3d9" :intensity="7" :distance="9" :decay="2" />
  </TresGroup>
</template>