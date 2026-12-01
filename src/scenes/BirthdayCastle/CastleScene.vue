<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, shallowRef, watch } from 'vue'
import GameCanvas from '@/components/World/GameCanvas.vue'
import { BackSide, DoubleSide } from 'three'
import type { DirectionalLight, Object3D } from 'three'
import { content } from '@/data/content'
import type { CircleCollider } from '@/game/engine/collision'
import { createHeartGeometry } from '@/game/engine/heartGeometry'
import { useCastleStore } from '@/stores/castle'
import { useLevelStore } from '@/stores/level'
import SkyDome from '@/scenes/Village/SkyDome.vue'
import Sparkles from '@/scenes/Village/Sparkles.vue'
import PlayerController from '@/scenes/Village/PlayerController.vue'
import Portal from '@/scenes/shared/Portal.vue'
import CandleStand from './CandleStand.vue'
import BirthdayCake from './BirthdayCake.vue'
import GiftBox from './GiftBox.vue'
import Balloons from './Balloons.vue'
import FloatingHearts from './FloatingHearts.vue'
import {
  createBannerTexture,
  createCastleWallTexture,
  createMarbleTexture,
  createStainedGlassTexture,
} from './textures'
import {
  CAKE,
  CANDLE_SPOTS,
  CASTLE_RADIUS,
  CASTLE_START,
  COLUMNS,
  EXIT_POS,
  ROOM,
  boxCollider,
  bunting,
  castleColliders,
} from './layout'

const castle = useCastleStore()
const level = useLevelStore()

const walls = createCastleWallTexture()
const marble = createMarbleTexture()
const glass = createStainedGlassTexture()
const banner = createBannerTexture(content.castle.bannerText)
const emblem = createHeartGeometry(0.1)

const activeColliders = computed<CircleCollider[]>(() =>
  castle.wished ? [...castleColliders, boxCollider] : castleColliders,
)

const WINDOW_X = [-8, 0, 8]
const HANG_X = [-4.2, 4.2]
const CHANDELIER_BULBS = Array.from({ length: 8 }, (_, i) => {
  const a = (i / 8) * Math.PI * 2
  return [Math.cos(a) * 1.4, -0.1, Math.sin(a) * 1.4] as [number, number, number]
})

// الظلال
const sunRef = shallowRef<DirectionalLight | null>(null)
watch(sunRef, (sun) => {
  if (!sun) return
  sun.shadow.mapSize.set(2048, 2048)
  const cam = sun.shadow.camera
  cam.left = -15
  cam.right = 15
  cam.top = 15
  cam.bottom = -15
  cam.near = 1
  cam.far = 40
  cam.updateProjectionMatrix()
  sun.shadow.bias = -0.0005
})

const camRef = shallowRef<Object3D | null>(null)

let timer: number | undefined
onMounted(() => {
  timer = window.setTimeout(() => castle.onEnter(), 1300)
})
onBeforeUnmount(() => {
  window.clearTimeout(timer)
  walls.dispose()
  marble.dispose()
  glass.dispose()
  banner.dispose()
})
</script>

<template>
  <GameCanvas window-size clear-color="#2a1f4d" shadows>
    <SkyDome top="#1e1646" mid="#7a4fa0" bottom="#f4a6c6" />

    <!-- إضاءة دافية -->
    <TresHemisphereLight :args="['#fff0e0', '#a88bc9', 0.95]" />
    <TresDirectionalLight ref="sunRef" :position="[-5, 12, 8]" color="#ffe6c8" :intensity="0.75" cast-shadow />

    <!-- القاعة: الحيطان بتظهر من جوه بس -->
    <TresMesh :position="[0, ROOM.h / 2, 0]">
      <TresBoxGeometry :args="[ROOM.w, ROOM.h, ROOM.d]" />
      <TresMeshStandardMaterial :map="walls" :side="BackSide" :roughness="0.95" />
    </TresMesh>

    <!-- الأرضية -->
    <TresMesh :position="[0, 0.01, 0]" :rotation="[-Math.PI / 2, 0, 0]" receive-shadow>
      <TresPlaneGeometry :args="[ROOM.w, ROOM.d]" />
      <TresMeshStandardMaterial :map="marble" :roughness="0.5" :metalness="0.05" />
    </TresMesh>

    <!-- السجادة -->
    <TresMesh :position="[0, 0.025, 3.3]" :rotation="[-Math.PI / 2, 0, 0]" receive-shadow>
      <TresPlaneGeometry :args="[3.2, 13.6]" />
      <TresMeshStandardMaterial color="#f4a6c6" :roughness="1" />
    </TresMesh>
    <TresMesh :position="[-1.62, 0.03, 3.3]" :rotation="[-Math.PI / 2, 0, 0]">
      <TresPlaneGeometry :args="[0.14, 13.6]" />
      <TresMeshStandardMaterial color="#ffd98a" :roughness="0.4" :metalness="0.3" />
    </TresMesh>
    <TresMesh :position="[1.62, 0.03, 3.3]" :rotation="[-Math.PI / 2, 0, 0]">
      <TresPlaneGeometry :args="[0.14, 13.6]" />
      <TresMeshStandardMaterial color="#ffd98a" :roughness="0.4" :metalness="0.3" />
    </TresMesh>

    <!-- المنصة (دواير مسطّحة) -->
    <TresMesh :position="[CAKE.x, 0.03, CAKE.z]" :rotation="[-Math.PI / 2, 0, 0]" receive-shadow>
      <TresCircleGeometry :args="[4.1, 56]" />
      <TresMeshStandardMaterial color="#ffd98a" :roughness="0.4" :metalness="0.3" />
    </TresMesh>
    <TresMesh :position="[CAKE.x, 0.035, CAKE.z]" :rotation="[-Math.PI / 2, 0, 0]" receive-shadow>
      <TresCircleGeometry :args="[3.8, 56]" />
      <TresMeshStandardMaterial color="#f4a6c6" :roughness="0.9" />
    </TresMesh>
    <TresMesh :position="[CAKE.x, 0.04, CAKE.z]" :rotation="[-Math.PI / 2, 0, 0]" receive-shadow>
      <TresCircleGeometry :args="[3.2, 56]" />
      <TresMeshStandardMaterial color="#fff4e0" :roughness="0.9" />
    </TresMesh>

    <!-- الأعمدة -->
    <TresGroup v-for="(c, i) in COLUMNS" :key="'col' + i" :position="c">
      <TresMesh :position="[0, 0.25, 0]" cast-shadow>
        <TresBoxGeometry :args="[1.3, 0.5, 1.3]" />
        <TresMeshStandardMaterial color="#fff4e0" :roughness="0.7" />
      </TresMesh>
      <TresMesh :position="[0, 5, 0]" cast-shadow>
        <TresCylinderGeometry :args="[0.45, 0.55, 9, 16]" />
        <TresMeshStandardMaterial color="#fbe3ec" :roughness="0.6" />
      </TresMesh>
      <TresMesh :position="[0, 3.2, 0]" :rotation="[Math.PI / 2, 0, 0]">
        <TresTorusGeometry :args="[0.5, 0.06, 8, 20]" />
        <TresMeshStandardMaterial color="#ffd98a" :roughness="0.35" :metalness="0.3" />
      </TresMesh>
      <TresMesh :position="[0, 9.7, 0]" cast-shadow>
        <TresBoxGeometry :args="[1.3, 0.6, 1.3]" />
        <TresMeshStandardMaterial color="#ffd98a" :roughness="0.4" :metalness="0.3" />
      </TresMesh>
    </TresGroup>

    <!-- شبابيك الزجاج الملوّن في الحيطة الخلفية -->
    <TresGroup v-for="x in WINDOW_X" :key="'w' + x" :position="[x, 5.2, -12.9]">
      <TresMesh :position="[0, 0, -0.03]">
        <TresBoxGeometry :args="[3.6, 6.4, 0.08]" />
        <TresMeshStandardMaterial color="#e8c77a" :roughness="0.4" :metalness="0.3" />
      </TresMesh>
      <TresMesh :position="[0, 0, 0.03]">
        <TresPlaneGeometry :args="[3.3, 6]" />
        <TresMeshBasicMaterial :map="glass" transparent :alpha-test="0.1" :side="DoubleSide" />
      </TresMesh>
    </TresGroup>

    <!-- لافتة كل سنة وإنتي طيبة -->
    <TresMesh :position="[0, 9.6, -12.9]">
      <TresPlaneGeometry :args="[12, 2.1]" />
      <TresMeshBasicMaterial :map="banner" transparent />
    </TresMesh>

    <!-- رايات قماش مدلّاة -->
    <TresGroup v-for="x in HANG_X" :key="'hang' + x" :position="[x, 6.3, -12.88]">
      <TresMesh>
        <TresPlaneGeometry :args="[1.8, 5.2]" />
        <TresMeshStandardMaterial color="#f4a6c6" :roughness="0.9" :side="DoubleSide" />
      </TresMesh>
      <TresMesh :position="[0, -2.6, 0.02]" :rotation="[0, 0, Math.PI]">
        <TresConeGeometry :args="[0.9, 0.7, 3]" />
        <TresMeshStandardMaterial color="#f4a6c6" :roughness="0.9" />
      </TresMesh>
      <TresMesh :geometry="emblem" :position="[0, 0.3, 0.12]" :scale="[1.1, 1.1, 1.1]">
        <TresMeshStandardMaterial color="#ffd98a" :roughness="0.35" :metalness="0.3" />
      </TresMesh>
    </TresGroup>

    <!-- ثريا -->
    <TresGroup :position="[0, 8.4, -1]">
      <TresMesh :position="[0, 1.3, 0]">
        <TresCylinderGeometry :args="[0.03, 0.03, 2.6, 6]" />
        <TresMeshStandardMaterial color="#ffd98a" :metalness="0.3" />
      </TresMesh>
      <TresMesh :rotation="[Math.PI / 2, 0, 0]">
        <TresTorusGeometry :args="[1.4, 0.08, 10, 32]" />
        <TresMeshStandardMaterial color="#ffd98a" :roughness="0.35" :metalness="0.3" />
      </TresMesh>
      <TresMesh v-for="(b, i) in CHANDELIER_BULBS" :key="'cb' + i" :position="b">
        <TresSphereGeometry :args="[0.11, 10, 10]" />
        <TresMeshBasicMaterial color="#fff2c8" />
      </TresMesh>
      <TresPointLight :position="[0, -0.6, 0]" color="#ffe6b0" :intensity="14" :distance="20" :decay="2" />
    </TresGroup>

    <!-- رايات الزينة -->
    <TresMesh
      v-for="(f, i) in bunting"
      :key="'f' + i"
      :position="f.position"
      :rotation="[Math.PI, 0, (i % 2 ? 1 : -1) * 0.08]"
    >
      <TresConeGeometry :args="[0.28, 0.55, 3]" />
      <TresMeshStandardMaterial :color="f.color" :roughness="0.8" />
    </TresMesh>

    <Balloons />

    <!-- التورتة والشموع والهدية -->
    <BirthdayCake />
    <CandleStand v-for="(p, i) in CANDLE_SPOTS" :key="'cs' + i" :index="i" :position="p" />
    <GiftBox />

    <!-- الكاميرا + رونا -->
    <TresPerspectiveCamera ref="camRef" :position="[8, 8, 20]" :fov="50" :near="0.1" :far="300" />
    <PlayerController
      :camera="camRef"
      :colliders="activeColliders"
      :bounds-radius="CASTLE_RADIUS"
      :start="CASTLE_START"
    />

    <!-- بوابة الرجوع لجزيرة الأمنيات -->
    <Portal
      :position="EXIT_POS"
      :rotation-y="Math.PI"
      color="#9b7bd4"
      :prompt="content.ui.backToWish"
      @enter="level.goTo('wish-island', content.wish.title)"
    />

    <FloatingHearts />
    <Sparkles :count="70" :radius="11" />
  </GameCanvas>
</template>