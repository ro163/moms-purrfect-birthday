<script setup lang="ts">
import { onBeforeUnmount, onMounted, shallowRef, watch } from 'vue'
import GameCanvas from '@/components/World/GameCanvas.vue'
import type { DirectionalLight, Object3D } from 'three'
import { content } from '@/data/content'
import { palette } from '@/game/config/palette'
import { createHeartGeometry } from '@/game/engine/heartGeometry'
import { useGardenStore } from '@/stores/garden'
import { useLevelStore } from '@/stores/level'
import SkyDome from '@/scenes/Village/SkyDome.vue'
import Sparkles from '@/scenes/Village/Sparkles.vue'
import PlayerController from '@/scenes/Village/PlayerController.vue'
import Portal from '@/scenes/shared/Portal.vue'
import BloomField from './BloomField.vue'
import GardenHeart from './GardenHeart.vue'
import HeartPond from './HeartPond.vue'
import FallingPetals from './FallingPetals.vue'
import {
  GARDEN_RADIUS,
  GARDEN_START,
  PORTAL_POS,
  NEXT_PORTAL_POS,
  bloomFlowers,
  gardenColliders,
  giantFlowers,
  heartSpots,
  roseBushes,
  topiaries,
} from './layout'

const garden = useGardenStore()
const level = useLevelStore()
const topiaryGeo = createHeartGeometry(0.35)

const SKY_FOG = '#fcc5dc'
const PETAL_ANGLES = Array.from({ length: 7 }, (_, n) => (n / 7) * Math.PI * 2)

// الظلال
const sunRef = shallowRef<DirectionalLight | null>(null)
watch(sunRef, (sun) => {
  if (!sun) return
  sun.shadow.mapSize.set(2048, 2048)
  const cam = sun.shadow.camera
  cam.left = -22
  cam.right = 22
  cam.top = 22
  cam.bottom = -22
  cam.near = 1
  cam.far = 60
  cam.updateProjectionMatrix()
  sun.shadow.bias = -0.0005
})

const camRef = shallowRef<Object3D | null>(null)

let timer: number | undefined
onMounted(() => {
  timer = window.setTimeout(() => garden.onEnter(), 1300)
})
onBeforeUnmount(() => window.clearTimeout(timer))
</script>

<template>
  <GameCanvas window-size :clear-color="SKY_FOG" shadows>
    <TresFog :args="[SKY_FOG, 26, 75]" />
    <SkyDome top="#e6b8f0" mid="#fcc5dc" bottom="#fff0d9" />

    <!-- الإضاءة: صباح وردي دافي -->
    <TresHemisphereLight :args="['#ffe3f0', '#c9b6f2', 0.95]" />
    <TresDirectionalLight ref="sunRef" :position="[-8, 14, 10]" color="#ffe0c2" :intensity="1.45" cast-shadow />

    <!-- الجزيرة -->
    <TresMesh :position="[0, -0.6, 0]" receive-shadow>
      <TresCylinderGeometry :args="[18, 18.8, 1.2, 64]" />
      <TresMeshStandardMaterial color="#e6f5dd" :roughness="0.95" />
    </TresMesh>
    <TresMesh :position="[0, -5.2, 0]" :rotation="[Math.PI, 0, 0]">
      <TresConeGeometry :args="[18.8, 8, 48]" />
      <TresMeshStandardMaterial :color="palette.islandBase" :roughness="0.95" />
    </TresMesh>

    <!-- الممر من البوابة للبركة -->
    <TresMesh :position="[0, 0.015, 8.5]" :rotation="[-Math.PI / 2, 0, 0]" receive-shadow>
      <TresPlaneGeometry :args="[2.4, 12]" />
      <TresMeshStandardMaterial color="#fbd9e6" :roughness="0.9" />
    </TresMesh>

    <HeartPond />

    <!-- الكاميرا + رونا -->
    <TresPerspectiveCamera ref="camRef" :position="[10, 8, 24]" :fov="50" :near="0.1" :far="300" />
    <PlayerController
      :camera="camRef"
      :colliders="gardenColliders"
      :bounds-radius="GARDEN_RADIUS"
      :start="GARDEN_START"
    />

    <!-- البوابة: رجوع للقرية -->
    <Portal
      :position="PORTAL_POS"
      :rotation-y="Math.PI"
      :prompt="content.ui.backToVillage"
      @enter="level.goTo('village', content.village.title)"
    />

    <!-- بوابة بيت الذكريات (بتظهر لما الحديقة تخلص) -->
    <Portal
      :active="garden.complete"
      :position="NEXT_PORTAL_POS"
      :rotation-y="-Math.PI / 2"
      color="#d8c4f5"
      :prompt="content.ui.enterMemoryHouse"
      @enter="level.goTo('memory-house', content.memory.title)"
    />


    <!-- القلوب -->
    <GardenHeart v-for="h in heartSpots" :key="h.id" :id="h.id" :position="h.position" />

    <!-- الورد اللي بيتفتح -->
    <BloomField :flowers="bloomFlowers" />

    <!-- زهور عملاقة -->
    <TresGroup v-for="(g, i) in giantFlowers" :key="'gf' + i" :position="g.position" :scale="g.scale">
      <TresMesh :position="[0, 1.7, 0]" cast-shadow>
        <TresCylinderGeometry :args="[0.1, 0.14, 3.4, 8]" />
        <TresMeshStandardMaterial :color="palette.stem" :roughness="0.9" />
      </TresMesh>
      <TresMesh :position="[0.35, 1.0, 0]" :rotation="[0, 0, -0.7]" :scale="[1.3, 0.2, 0.6]">
        <TresSphereGeometry :args="[0.4, 10, 8]" />
        <TresMeshStandardMaterial :color="palette.stem" :roughness="0.9" />
      </TresMesh>
      <TresMesh :position="[-0.35, 1.5, 0]" :rotation="[0, 0, 0.7]" :scale="[1.3, 0.2, 0.6]">
        <TresSphereGeometry :args="[0.4, 10, 8]" />
        <TresMeshStandardMaterial :color="palette.stem" :roughness="0.9" />
      </TresMesh>
      <TresGroup :position="[0, 3.5, 0]" :rotation="[-0.35, 0, 0]">
        <TresMesh>
          <TresSphereGeometry :args="[0.3, 12, 12]" />
          <TresMeshStandardMaterial color="#ffd98a" :roughness="0.7" />
        </TresMesh>
        <TresGroup v-for="(a, n) in PETAL_ANGLES" :key="n" :rotation="[0, a, 0]">
          <TresMesh :position="[0.58, 0, 0]" :scale="[1.1, 0.25, 0.55]" cast-shadow>
            <TresSphereGeometry :args="[0.4, 12, 10]" />
            <TresMeshStandardMaterial :color="g.color" :roughness="0.8" />
          </TresMesh>
        </TresGroup>
      </TresGroup>
    </TresGroup>

    <!-- شجيرات ورد -->
    <TresGroup v-for="(b, i) in roseBushes" :key="'rb' + i" :position="b.position" :scale="b.scale">
      <TresMesh :position="[0, 0.6, 0]" :scale="[1, 0.8, 1]" cast-shadow>
        <TresSphereGeometry :args="[0.9, 16, 14]" />
        <TresMeshStandardMaterial color="#a8dcb4" :roughness="0.9" />
      </TresMesh>
      <TresMesh v-for="(r, k) in b.roses" :key="k" :position="r.position">
        <TresSphereGeometry :args="[0.17, 10, 10]" />
        <TresMeshStandardMaterial :color="r.color" :roughness="0.7" />
      </TresMesh>
    </TresGroup>

    <!-- شجيرات على شكل قلب -->
    <TresGroup v-for="(t, i) in topiaries" :key="'tp' + i" :position="t.position" :rotation="[0, t.rotationY, 0]">
      <TresMesh :position="[0, 0.45, 0]" cast-shadow>
        <TresCylinderGeometry :args="[0.08, 0.12, 0.9, 8]" />
        <TresMeshStandardMaterial :color="palette.trunk" :roughness="0.9" />
      </TresMesh>
      <TresMesh :geometry="topiaryGeo" :position="[0, 1.55, 0]" :scale="[1.3, 1.3, 1.3]" cast-shadow>
        <TresMeshStandardMaterial :color="t.color" :roughness="0.85" />
      </TresMesh>
    </TresGroup>

    <FallingPetals />
    <Sparkles :count="90" :radius="16" />
  </GameCanvas>
</template>