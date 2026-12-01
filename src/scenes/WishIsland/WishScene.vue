<script setup lang="ts">
import { onBeforeUnmount, onMounted, shallowRef, watch } from 'vue'
import GameCanvas from '@/components/World/GameCanvas.vue'
import { AdditiveBlending } from 'three'
import type { DirectionalLight, Object3D } from 'three'
import { content } from '@/data/content'
import { palette } from '@/game/config/palette'
import { useLevelStore } from '@/stores/level'
import { useWishStore } from '@/stores/wish'
import SkyDome from '@/scenes/Village/SkyDome.vue'
import Sparkles from '@/scenes/Village/Sparkles.vue'
import PlayerController from '@/scenes/Village/PlayerController.vue'
import Portal from '@/scenes/shared/Portal.vue'
import NightStars from './NightStars.vue'
import FloatingRocks from './FloatingRocks.vue'
import WishTree from './WishTree.vue'
import WishStar from './WishStar.vue'
import Lantern from './Lantern.vue'
import FireflyField from './FireflyField.vue'
import ConstellationPuzzle from './ConstellationPuzzle.vue'
import {
  BACK_PORTAL_POS,
  NEXT_PORTAL_POS,
  BOUNDS_RADIUS,
  FIREFLY_SPOTS,
  LANTERN_SPOTS,
  WISH_START,
  blossoms,
  crystals,
  wishColliders,
  wishStars,
} from './layout'

const wish = useWishStore()
const level = useLevelStore()

const SKY_FOG = '#3d2b7a'

// ضوء القمر والظلال
const sunRef = shallowRef<DirectionalLight | null>(null)
watch(sunRef, (sun) => {
  if (!sun) return
  sun.shadow.mapSize.set(2048, 2048)
  const cam = sun.shadow.camera
  cam.left = -20
  cam.right = 20
  cam.top = 20
  cam.bottom = -20
  cam.near = 1
  cam.far = 60
  cam.updateProjectionMatrix()
  sun.shadow.bias = -0.0005
})

const camRef = shallowRef<Object3D | null>(null)

let timer: number | undefined
onMounted(() => {
  timer = window.setTimeout(() => wish.onEnter(), 1300)
})
onBeforeUnmount(() => window.clearTimeout(timer))
</script>

<template>
  <GameCanvas window-size :clear-color="SKY_FOG" shadows>
    <TresFog :args="[SKY_FOG, 30, 90]" />
    <SkyDome top="#120c2e" mid="#3d2b7a" bottom="#c77dbb" />
    <NightStars />

    <!-- القمر -->
    <TresGroup :position="[-34, 30, -46]">
      <TresMesh>
        <TresSphereGeometry :args="[5, 24, 24]" />
        <TresMeshBasicMaterial color="#fff7d6" :fog="false" />
      </TresMesh>
      <TresMesh>
        <TresSphereGeometry :args="[8.5, 24, 24]" />
        <TresMeshBasicMaterial
          color="#fff0b8"
          transparent
          :opacity="0.18"
          :depth-write="false"
          :blending="AdditiveBlending"
          :fog="false"
        />
      </TresMesh>
    </TresGroup>

    <!-- إضاءة ليل حالم -->
    <TresHemisphereLight :args="['#cdbfff', '#4b3a8c', 0.95]" />
    <TresDirectionalLight ref="sunRef" :position="[-8, 16, 10]" color="#c9c0ff" :intensity="1.15" cast-shadow />

    <!-- الجزيرة -->
    <TresMesh :position="[0, -0.6, 0]" receive-shadow>
      <TresCylinderGeometry :args="[16, 16.8, 1.2, 64]" />
      <TresMeshStandardMaterial color="#8d78d6" :roughness="0.95" />
    </TresMesh>
    <TresMesh :position="[0, -5.2, 0]" :rotation="[Math.PI, 0, 0]">
      <TresConeGeometry :args="[16.8, 8, 48]" />
      <TresMeshStandardMaterial color="#5a4aa8" :roughness="0.95" />
    </TresMesh>
    <!-- ممر غبار النجوم -->
    <TresMesh :position="[0, 0.015, 6.5]" :rotation="[-Math.PI / 2, 0, 0]" receive-shadow>
      <TresPlaneGeometry :args="[2.2, 13]" />
      <TresMeshStandardMaterial color="#a995e8" :roughness="0.9" />
    </TresMesh>

    <WishTree />

    <!-- الكاميرا + رونا -->
    <TresPerspectiveCamera ref="camRef" :position="[10, 8, 24]" :fov="50" :near="0.1" :far="300" />
    <PlayerController
      :camera="camRef"
      :colliders="wishColliders"
      :bounds-radius="BOUNDS_RADIUS"
      :start="WISH_START"
    />

    <!-- التحديات -->
    <Lantern v-for="(p, i) in LANTERN_SPOTS" :key="'l' + i" :index="i" :position="p" />
    <FireflyField :spots="FIREFLY_SPOTS" />
    <ConstellationPuzzle />

    <!-- النجوم الخمسة -->
    <WishStar
      v-for="s in wishStars"
      :key="s.id"
      :id="s.id"
      :position="s.position"
      :active="wish.starActive[s.id]"
      :flee="s.flee"
      :bounds="13.5"
    />

    <!-- بلورات -->
    <TresGroup
      v-for="(c, i) in crystals"
      :key="'cr' + i"
      :position="c.position"
      :scale="c.scale"
      :rotation="[0, c.rotationY, 0]"
    >
      <TresMesh :position="[0, 0.9, 0]" cast-shadow>
        <TresConeGeometry :args="[0.38, 1.8, 5]" />
        <TresMeshStandardMaterial :color="c.color" :emissive="c.color" :emissive-intensity="0.5" :roughness="0.25" />
      </TresMesh>
      <TresMesh :position="[0.35, 0.5, 0.1]" :rotation="[0, 0, -0.35]">
        <TresConeGeometry :args="[0.2, 1.0, 5]" />
        <TresMeshStandardMaterial :color="c.color" :emissive="c.color" :emissive-intensity="0.5" :roughness="0.25" />
      </TresMesh>
      <TresMesh :position="[-0.3, 0.4, -0.1]" :rotation="[0, 0, 0.4]">
        <TresConeGeometry :args="[0.18, 0.8, 5]" />
        <TresMeshStandardMaterial :color="c.color" :emissive="c.color" :emissive-intensity="0.5" :roughness="0.25" />
      </TresMesh>
    </TresGroup>

    <!-- زهور نجمية صغيرة -->
    <TresGroup v-for="(b, i) in blossoms" :key="'bl' + i" :position="b.position" :scale="b.scale">
      <TresMesh :position="[0, 0.22, 0]">
        <TresCylinderGeometry :args="[0.02, 0.03, 0.44, 6]" />
        <TresMeshStandardMaterial :color="palette.stem" />
      </TresMesh>
      <TresMesh :position="[0, 0.48, 0]">
        <TresSphereGeometry :args="[0.1, 8, 8]" />
        <TresMeshStandardMaterial color="#fff0a8" emissive="#ffe27a" :emissive-intensity="0.9" />
      </TresMesh>
    </TresGroup>

    <FloatingRocks />

    <!-- بوابة الرجوع لبيت الذكريات -->
    <Portal
      :position="BACK_PORTAL_POS"
      :rotation-y="Math.PI"
      color="#9b7bd4"
      :prompt="content.ui.backToMemoryHouse"
      @enter="level.goTo('memory-house', content.memory.title)"
    />

        <!-- بوابة القلعة (بتظهر لما النجوم الخمسة تنوّر) -->
    <Portal
      :active="wish.complete"
      :position="NEXT_PORTAL_POS"
      :rotation-y="Math.PI / 2"
      color="#ffd98a"
      :prompt="content.ui.enterCastle"
      @enter="level.goTo('birthday-castle', content.castle.title)"
    />

    <Sparkles :count="80" :radius="15" />
  </GameCanvas>
</template>