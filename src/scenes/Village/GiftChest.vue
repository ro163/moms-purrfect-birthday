<script setup lang="ts">
import { onBeforeUnmount, shallowRef } from 'vue'
import { useRenderLoop } from '@tresjs/core'
import { AdditiveBlending, DoubleSide } from 'three'
import type { Mesh, MeshBasicMaterial, Object3D, PointLight } from 'three'
import { content } from '@/data/content'
import { palette } from '@/game/config/palette'
import { easeOutBack } from '@/game/engine/easing'
import { playerState } from '@/game/engine/playerState'
import { useGameStore } from '@/stores/game'
import { useInteractionStore } from '@/stores/interaction'
import { CHEST_POS } from './colliders'

const INTERACT_ID = 'village-chest'
const OPEN_ANGLE = -1.9
const GOLD = '#ffd98a'

const game = useGameStore()
const interaction = useInteractionStore()

const groupRef = shallowRef<Object3D | null>(null)
const lidRef = shallowRef<Object3D | null>(null)
const beamRef = shallowRef<Mesh | null>(null)
const lightRef = shallowRef<PointLight | null>(null)

let appear = game.chestVisible ? 1 : 0
let lidAngle = game.chestOpened ? OPEN_ANGLE : 0
let near = false

const { onLoop } = useRenderLoop()

onLoop(({ delta, elapsed }) => {
  const group = groupRef.value
  if (!group) return
  const dt = Math.min(delta, 0.05)

  // ظهور بحركة مرنة
  const target = game.chestVisible ? 1 : 0
  appear = Math.min(1, Math.max(0, appear + Math.sign(target - appear) * dt * 1.4))
  group.scale.setScalar(appear <= 0 ? 0.0001 : easeOutBack(appear))
  

  // الغطا
  lidAngle += ((game.chestOpened ? OPEN_ANGLE : 0) - lidAngle) * (1 - Math.exp(-5 * dt))
  if (lidRef.value) lidRef.value.rotation.x = lidAngle

  // النور
  if (lightRef.value) {
     lightRef.value.intensity = ((game.chestOpened ? 26 : 10) + Math.sin(elapsed * 3) * 2) * Math.min(1, appear)
  }

  // الشعاع
  const beam = beamRef.value
  if (beam) {
    const mat = beam.material as MeshBasicMaterial
    const goal = game.chestOpened ? 0.28 + Math.sin(elapsed * 2.5) * 0.05 : 0
    mat.opacity += (goal - mat.opacity) * (1 - Math.exp(-4 * dt))
    beam.visible = mat.opacity > 0.01
  }

  // هل رونا قريبة كفاية؟
  const d = Math.hypot(playerState.x - CHEST_POS.x, playerState.z - CHEST_POS.z)
  const shouldBeNear = game.chestVisible && !game.chestOpened && appear > 0.8 && d < 2.8
  if (shouldBeNear !== near) {
    near = shouldBeNear
    if (near) {
      interaction.register({
        id: INTERACT_ID,
        prompt: content.ui.openChest,
        onInteract: () => game.openChest(),
      })
    } else {
      interaction.unregister(INTERACT_ID)
    }
  }
})

onBeforeUnmount(() => interaction.unregister(INTERACT_ID))
</script>

<template>
  <TresGroup ref="groupRef" :position="[CHEST_POS.x, 0, CHEST_POS.z]" :scale="[0.0001, 0.0001, 0.0001]">
    <!-- الجسم -->
    <TresMesh :position="[0, 0.45, 0]" cast-shadow receive-shadow>
      <TresBoxGeometry :args="[1.5, 0.9, 1.0]" />
      <TresMeshStandardMaterial
        :color="palette.babyPink"
        :emissive="palette.pink"
        :emissive-intensity="0.12"
        :roughness="0.6"
      />
    </TresMesh>
    <!-- الشريط -->
    <TresMesh :position="[0, 0.45, 0]">
      <TresBoxGeometry :args="[0.24, 0.92, 1.02]" />
      <TresMeshStandardMaterial :color="palette.softPurple" :roughness="0.5" />
    </TresMesh>
    <!-- القفل -->
    <TresMesh :position="[0, 0.62, 0.53]">
      <TresBoxGeometry :args="[0.2, 0.24, 0.08]" />
      <TresMeshStandardMaterial :color="GOLD" :emissive="GOLD" :emissive-intensity="0.4" :roughness="0.3" />
    </TresMesh>

    <!-- الغطا (محوره عند الحافة الخلفية) -->
    <TresGroup ref="lidRef" :position="[0, 0.9, -0.5]">
      <TresMesh :position="[0, 0.15, 0.5]" cast-shadow>
        <TresBoxGeometry :args="[1.56, 0.3, 1.06]" />
        <TresMeshStandardMaterial :color="palette.lavender" :roughness="0.55" />
      </TresMesh>
      <TresMesh :position="[0, 0.15, 0.5]">
        <TresBoxGeometry :args="[0.26, 0.32, 1.08]" />
        <TresMeshStandardMaterial :color="palette.softPurple" :roughness="0.5" />
      </TresMesh>
      <!-- الفيونكة -->
      <TresMesh :position="[-0.2, 0.42, 0.5]" :rotation="[0, 0, 0.5]" :scale="[1.3, 0.8, 0.7]">
        <TresSphereGeometry :args="[0.2, 16, 16]" />
        <TresMeshStandardMaterial :color="palette.softPurple" :roughness="0.5" />
      </TresMesh>
      <TresMesh :position="[0.2, 0.42, 0.5]" :rotation="[0, 0, -0.5]" :scale="[1.3, 0.8, 0.7]">
        <TresSphereGeometry :args="[0.2, 16, 16]" />
        <TresMeshStandardMaterial :color="palette.softPurple" :roughness="0.5" />
      </TresMesh>
      <TresMesh :position="[0, 0.4, 0.5]">
        <TresSphereGeometry :args="[0.11, 12, 12]" />
        <TresMeshStandardMaterial :color="palette.deepPurple" :roughness="0.5" />
      </TresMesh>
    </TresGroup>

    <!-- نور ناعم -->
    <TresPointLight ref="lightRef" :position="[0, 1.4, 0]" color="#ffd1f0" :intensity="10" :distance="8" :decay="2" />

    <!-- شعاع الضوء (بيظهر لما الصندوق يتفتح) -->
    <TresMesh ref="beamRef" :position="[0, 3.2, 0]" :visible="false">
      <TresCylinderGeometry :args="[0.9, 0.45, 6, 20, 1, true]" />
      <TresMeshBasicMaterial
        color="#ffe6f5"
        transparent
        :opacity="0"
        :depth-write="false"
        :blending="AdditiveBlending"
        :side="DoubleSide"
      />
    </TresMesh>

    <!-- حلقة نور على الأرض -->
    <TresMesh :position="[0, 0.03, 0]" :rotation="[-Math.PI / 2, 0, 0]">
      <TresRingGeometry :args="[1.15, 1.45, 48]" />
      <TresMeshBasicMaterial
        color="#ffd6ec"
        transparent
        :opacity="0.4"
        :depth-write="false"
        :blending="AdditiveBlending"
      />
    </TresMesh>
  </TresGroup>
</template>