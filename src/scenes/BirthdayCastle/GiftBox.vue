<script setup lang="ts">
import { shallowRef } from 'vue'
import { useRenderLoop } from '@tresjs/core'
import { AdditiveBlending, DoubleSide } from 'three'
import type { Mesh, MeshBasicMaterial, Object3D, PointLight } from 'three'
import { content } from '@/data/content'
import { easeOutBack } from '@/game/engine/easing'
import { useCastleStore } from '@/stores/castle'
import Interactable from '@/scenes/shared/Interactable.vue'
import { BOX } from './layout'

const castle = useCastleStore()
const GEM_COLORS = ['#f4a6c6', '#9b7bd4', '#ffd98a', '#9fd8c4', '#d8c4f5']

const groupRef = shallowRef<Object3D | null>(null)
const lidRef = shallowRef<Object3D | null>(null)
const beamRef = shallowRef<Mesh | null>(null)
const lightRef = shallowRef<PointLight | null>(null)
const gems: (Object3D | null)[] = []
function setGem(i: number, el: unknown) {
  gems[i] = (el as Object3D | null) ?? null
}

let appear = castle.wished ? 1 : 0
let openT = castle.boxOpened ? 1 : 0

const { onLoop } = useRenderLoop()
onLoop(({ delta, elapsed }) => {
  const g = groupRef.value
  if (!g) return
  const dt = Math.min(delta, 0.05)

  // ظهور بحركة مرنة
  appear = Math.min(1, Math.max(0, appear + (castle.wished ? 1 : -1) * dt))
  g.scale.setScalar(appear <= 0 ? 0.0001 : easeOutBack(appear))
  

  // فتح الغطا
  if (castle.boxOpened) openT = Math.min(1, openT + dt * 1.1)
  const e = 1 - Math.pow(1 - openT, 3)

  if (lidRef.value) {
    lidRef.value.position.set(e * 1.2, 1.3 + e * 1.3, 0)
    lidRef.value.rotation.z = -e * 0.95
    lidRef.value.rotation.x = e * 0.2
  }

  const beam = beamRef.value
  if (beam) {
    const mat = beam.material as MeshBasicMaterial
    mat.opacity = e * (0.32 + Math.sin(elapsed * 2.2) * 0.05)
    beam.visible = e > 0.01
  }

    if (lightRef.value) lightRef.value.intensity = (6 + e * 16 + Math.sin(elapsed * 3) * 1.5) * Math.min(1, appear)
  // القطع الخمسة بتلف فوق الهدية، ولما تتفتح بتطير وتختفي
  gems.forEach((gem, i) => {
    if (!gem) return
    const a = elapsed * 0.9 + (i * Math.PI * 2) / 5
    const radius = 1.05 * (1 + e * 1.5)
    gem.position.set(Math.cos(a) * radius, 2.5 + Math.sin(elapsed * 2 + i) * 0.12 + e * 3.5, Math.sin(a) * radius)
    gem.rotation.y = elapsed * 2
    gem.scale.setScalar(Math.max(0.0001, 1 - e))
  })
})
</script>

<template>
  <TresGroup ref="groupRef" :position="[BOX.x, 0, BOX.z]" :scale="[0.0001, 0.0001, 0.0001]" >
    <!-- الجسم -->
    <TresMesh :position="[0, 0.65, 0]" cast-shadow receive-shadow>
      <TresBoxGeometry :args="[1.6, 1.3, 1.6]" />
      <TresMeshStandardMaterial color="#f4a6c6" emissive="#f4a6c6" :emissive-intensity="0.12" :roughness="0.6" />
    </TresMesh>
    <TresMesh :position="[0, 0.65, 0]">
      <TresBoxGeometry :args="[0.28, 1.32, 1.62]" />
      <TresMeshStandardMaterial color="#ffd98a" :roughness="0.35" :metalness="0.3" />
    </TresMesh>
    <TresMesh :position="[0, 0.65, 0]">
      <TresBoxGeometry :args="[1.62, 1.32, 0.28]" />
      <TresMeshStandardMaterial color="#ffd98a" :roughness="0.35" :metalness="0.3" />
    </TresMesh>

    <!-- الغطا + الفيونكة -->
    <TresGroup ref="lidRef" :position="[0, 1.3, 0]">
      <TresMesh :position="[0, 0.175, 0]" cast-shadow>
        <TresBoxGeometry :args="[1.78, 0.35, 1.78]" />
        <TresMeshStandardMaterial color="#d8c4f5" :roughness="0.55" />
      </TresMesh>
      <TresMesh :position="[0, 0.175, 0]">
        <TresBoxGeometry :args="[0.3, 0.37, 1.8]" />
        <TresMeshStandardMaterial color="#ffd98a" :roughness="0.35" :metalness="0.3" />
      </TresMesh>
      <TresMesh :position="[0, 0.175, 0]">
        <TresBoxGeometry :args="[1.8, 0.37, 0.3]" />
        <TresMeshStandardMaterial color="#ffd98a" :roughness="0.35" :metalness="0.3" />
      </TresMesh>
      <TresMesh :position="[-0.3, 0.55, 0]" :rotation="[0, 0, 0.55]" :scale="[1.4, 0.8, 0.8]">
        <TresSphereGeometry :args="[0.3, 16, 16]" />
        <TresMeshStandardMaterial color="#ffd98a" :roughness="0.35" :metalness="0.3" />
      </TresMesh>
      <TresMesh :position="[0.3, 0.55, 0]" :rotation="[0, 0, -0.55]" :scale="[1.4, 0.8, 0.8]">
        <TresSphereGeometry :args="[0.3, 16, 16]" />
        <TresMeshStandardMaterial color="#ffd98a" :roughness="0.35" :metalness="0.3" />
      </TresMesh>
      <TresMesh :position="[0, 0.52, 0]">
        <TresSphereGeometry :args="[0.14, 12, 12]" />
        <TresMeshStandardMaterial color="#e0a93a" :roughness="0.35" :metalness="0.3" />
      </TresMesh>
    </TresGroup>

    <!-- القطع الخمسة -->
    <TresMesh
      v-for="(c, i) in GEM_COLORS"
      :key="'g' + i"
      :ref="(el) => setGem(i, el)"
      :position="[0, 2.5, 0]"
      :scale="[0.45, 0.65, 0.45]"
    >
      <TresOctahedronGeometry :args="[0.6, 0]" />
      <TresMeshStandardMaterial :color="c" :emissive="c" :emissive-intensity="0.8" :roughness="0.2" />
    </TresMesh>

    <!-- شعاع النور -->
    <TresMesh ref="beamRef" :position="[0, 5.5, 0]" :visible="false">
      <TresCylinderGeometry :args="[1.0, 0.5, 9, 24, 1, true]" />
      <TresMeshBasicMaterial
        color="#fff0f8"
        transparent
        :opacity="0"
        :depth-write="false"
        :side="DoubleSide"
        :blending="AdditiveBlending"
      />
    </TresMesh>

    <TresPointLight ref="lightRef" :position="[0, 2, 0]" color="#ffd1f0" :intensity="6" :distance="10" :decay="2" />

    <TresMesh :position="[0, 0.03, 0]" :rotation="[-Math.PI / 2, 0, 0]">
      <TresRingGeometry :args="[1.4, 1.9, 40]" />
      <TresMeshBasicMaterial
        color="#ffd6ec"
        transparent
        :opacity="0.35"
        :depth-write="false"
        :blending="AdditiveBlending"
      />
    </TresMesh>

    <Interactable
      id="castle-box"
      :x="BOX.x"
      :z="BOX.z"
      :radius="2.9"
      :prompt="castle.boxOpened ? content.castle.prompts.read : content.castle.prompts.open"
      :enabled="castle.wished"
      @interact="castle.boxOpened ? castle.reopenFinale() : castle.openBox()"
    />
  </TresGroup>
</template>