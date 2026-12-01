<script setup lang="ts">
import { onBeforeUnmount, onMounted, shallowRef, watch } from 'vue'
import GameCanvas from '@/components/World/GameCanvas.vue'
import { AdditiveBlending, BackSide } from 'three'
import type { DirectionalLight, Object3D } from 'three'
import { content } from '@/data/content'
import { useLevelStore } from '@/stores/level'
import { useMemoryStore } from '@/stores/memory'
import SkyDome from '@/scenes/Village/SkyDome.vue'
import Sparkles from '@/scenes/Village/Sparkles.vue'
import PlayerController from '@/scenes/Village/PlayerController.vue'
import Portal from '@/scenes/shared/Portal.vue'
import Interactable from '@/scenes/shared/Interactable.vue'
import MemoryFrames from './MemoryFrames.vue'
import MemoryTable from './MemoryTable.vue'
import Fireplace from './Fireplace.vue'
import Bookshelf from './Bookshelf.vue'
import { createNightTexture, createPlankTexture, createWallpaperTexture } from './textures'
import {
  ALBUM_POS,
  CUSHION_POS,
  EXIT_POS,
  FIREPLACE_POS,
  HOUSE_RADIUS,
  HOUSE_START,
  LAMP_POS,
  NEXT_PORTAL_POS,
  ROOM,
  SHELF_POS,
  TABLE_POS,
  fairyLights,
  houseColliders,
  skirting,
  windows,
} from './layout'

const memory = useMemoryStore()
const level = useLevelStore()

const wallpaper = createWallpaperTexture()
const planks = createPlankTexture()
const night = createNightTexture()

// الظلال
const sunRef = shallowRef<DirectionalLight | null>(null)
watch(sunRef, (sun) => {
  if (!sun) return
  sun.shadow.mapSize.set(2048, 2048)
  const cam = sun.shadow.camera
  cam.left = -12
  cam.right = 12
  cam.top = 12
  cam.bottom = -12
  cam.near = 1
  cam.far = 40
  cam.updateProjectionMatrix()
  sun.shadow.bias = -0.0005
})

const camRef = shallowRef<Object3D | null>(null)

let timer: number | undefined
onMounted(() => {
  timer = window.setTimeout(() => memory.onEnter(), 1300)
})
onBeforeUnmount(() => {
  window.clearTimeout(timer)
  wallpaper.dispose()
  planks.dispose()
  night.dispose()
})
</script>

<template>
  <GameCanvas window-size clear-color="#2a1f4d" shadows>
    <SkyDome top="#1e1646" mid="#5b3f8c" bottom="#f4a6c6" />

    <!-- إضاءة دافية -->
    <TresHemisphereLight :args="['#ffe9d6', '#8d6e9f', 0.85]" />
    <TresDirectionalLight ref="sunRef" :position="[-4, 9, 6]" color="#ffe2c0" :intensity="0.7" cast-shadow />

    <!-- الغرفة: الحيطان بتظهر من جوه بس، فالكاميرا دايمًا شايفة جوه البيت -->
    <TresMesh :position="[0, ROOM.h / 2, 0]">
      <TresBoxGeometry :args="[ROOM.w, ROOM.h, ROOM.d]" />
      <TresMeshStandardMaterial :map="wallpaper" :side="BackSide" :roughness="0.95" />
    </TresMesh>

    <!-- الأرضية -->
    <TresMesh :position="[0, 0.01, 0]" :rotation="[-Math.PI / 2, 0, 0]" receive-shadow>
      <TresPlaneGeometry :args="[ROOM.w, ROOM.d]" />
      <TresMeshStandardMaterial :map="planks" :roughness="0.85" />
    </TresMesh>

    <!-- زوايا الحيطان -->
    <TresMesh v-for="(s, i) in skirting" :key="'sk' + i" :position="s.position">
      <TresBoxGeometry :args="s.size" />
      <TresMeshStandardMaterial color="#fff4e0" :roughness="0.8" />
    </TresMesh>

    <!-- السجادة -->
    <TresMesh :position="[0, 0.02, -0.5]" :rotation="[-Math.PI / 2, 0, 0]" receive-shadow>
      <TresCircleGeometry :args="[4.8, 48]" />
      <TresMeshStandardMaterial color="#f4a6c6" :roughness="1" />
    </TresMesh>
    <TresMesh :position="[0, 0.025, -0.5]" :rotation="[-Math.PI / 2, 0, 0]" receive-shadow>
      <TresCircleGeometry :args="[4.1, 48]" />
      <TresMeshStandardMaterial color="#fff4e0" :roughness="1" />
    </TresMesh>
    <TresMesh :position="[0, 0.03, -0.5]" :rotation="[-Math.PI / 2, 0, 0]" receive-shadow>
      <TresCircleGeometry :args="[3.3, 48]" />
      <TresMeshStandardMaterial color="#d8c4f5" :roughness="1" />
    </TresMesh>

    <!-- الكاميرا + رونا -->
    <TresPerspectiveCamera ref="camRef" :position="[8, 8, 18]" :fov="50" :near="0.1" :far="300" />
    <PlayerController
      :camera="camRef"
      :colliders="houseColliders"
      :bounds-radius="HOUSE_RADIUS"
      :start="HOUSE_START"
    />

    <!-- البراويز والترابيزة -->
    <MemoryFrames />
    <MemoryTable :position="[TABLE_POS.x, 0, TABLE_POS.z]" />
    <Interactable
      id="memory-table"
      :x="TABLE_POS.x"
      :z="TABLE_POS.z"
      :radius="2.5"
      :prompt="content.memory.playGame"
      :enabled="!memory.complete"
      @interact="memory.openGame()"
    />

    <!-- حامل الألبوم -->
    <TresGroup :position="[ALBUM_POS.x, 0, ALBUM_POS.z]">
      <TresMesh :position="[0, 0.55, 0]" cast-shadow>
        <TresCylinderGeometry :args="[0.3, 0.42, 1.1, 14]" />
        <TresMeshStandardMaterial color="#b98b73" :roughness="0.7" />
      </TresMesh>
      <TresGroup :position="[0, 1.25, 0]" :rotation="[-0.5, 0, 0]">
        <TresMesh cast-shadow>
          <TresBoxGeometry :args="[1.3, 0.1, 0.95]" />
          <TresMeshStandardMaterial color="#f4a6c6" :roughness="0.6" />
        </TresMesh>
        <TresMesh :position="[0, 0.07, 0]">
          <TresBoxGeometry :args="[1.15, 0.06, 0.8]" />
          <TresMeshStandardMaterial color="#fff4e0" :roughness="0.9" />
        </TresMesh>
      </TresGroup>
      <TresMesh :position="[0, 0.03, 0]" :rotation="[-Math.PI / 2, 0, 0]">
        <TresRingGeometry :args="[1.2, 1.6, 40]" />
        <TresMeshBasicMaterial
          color="#ffd6ec"
          transparent
          :opacity="0.3"
          :depth-write="false"
          :blending="AdditiveBlending"
        />
      </TresMesh>
    </TresGroup>
    <Interactable
      id="memory-album"
      :x="ALBUM_POS.x"
      :z="ALBUM_POS.z"
      :radius="2.3"
      :prompt="content.memory.openAlbum"
      @interact="memory.openAlbum()"
    />

    <!-- مدفأة وكتب -->
    <Fireplace :position="FIREPLACE_POS" :rotation-y="Math.PI / 2" />
    <Bookshelf :position="SHELF_POS" :rotation-y="-Math.PI / 2" />

    <!-- وسادة رونا + كورة صوف -->
    <TresGroup :position="[CUSHION_POS[0], 0, CUSHION_POS[2]]">
      <TresMesh :position="[0, 0.2, 0]" receive-shadow cast-shadow>
        <TresCylinderGeometry :args="[0.85, 0.9, 0.35, 28]" />
        <TresMeshStandardMaterial color="#f9c6d9" :roughness="0.95" />
      </TresMesh>
      <TresMesh :position="[0, 0.38, 0]" :rotation="[Math.PI / 2, 0, 0]">
        <TresTorusGeometry :args="[0.78, 0.12, 12, 32]" />
        <TresMeshStandardMaterial color="#f4a6c6" :roughness="0.95" />
      </TresMesh>
    </TresGroup>
    <TresMesh :position="[CUSHION_POS[0] - 1.4, 0.22, CUSHION_POS[2] + 0.9]" cast-shadow>
      <TresSphereGeometry :args="[0.22, 16, 16]" />
      <TresMeshStandardMaterial color="#d8c4f5" :roughness="0.9" />
    </TresMesh>

    <!-- أباجورة -->
    <TresGroup :position="[LAMP_POS[0], 0, LAMP_POS[2]]">
      <TresMesh :position="[0, 0.05, 0]">
        <TresCylinderGeometry :args="[0.3, 0.34, 0.1, 18]" />
        <TresMeshStandardMaterial color="#b98b73" />
      </TresMesh>
      <TresMesh :position="[0, 1.3, 0]" cast-shadow>
        <TresCylinderGeometry :args="[0.05, 0.05, 2.5, 8]" />
        <TresMeshStandardMaterial color="#b98b73" />
      </TresMesh>
      <TresMesh :position="[0, 2.75, 0]">
        <TresCylinderGeometry :args="[0.45, 0.72, 0.75, 20, 1, true]" />
        <TresMeshStandardMaterial
          color="#fff4e0"
          emissive="#ffe2b0"
          :emissive-intensity="0.7"
          :side="2"
          :roughness="0.9"
        />
      </TresMesh>
      <TresPointLight :position="[0, 2.7, 0]" color="#ffe2b0" :intensity="9" :distance="9" :decay="2" />
    </TresGroup>

    <!-- الشبابيك -->
    <TresGroup v-for="(w, i) in windows" :key="'win' + i" :position="w.position" :rotation="[0, w.rotationY, 0]">
      <TresMesh :position="[0, 0, 0.02]">
        <TresPlaneGeometry :args="[2.4, 3.2]" />
        <TresMeshBasicMaterial :map="night" />
      </TresMesh>
      <TresMesh :position="[0, 1.7, 0.08]"><TresBoxGeometry :args="[2.8, 0.2, 0.2]" /><TresMeshStandardMaterial color="#b98b73" /></TresMesh>
      <TresMesh :position="[0, -1.7, 0.08]"><TresBoxGeometry :args="[2.8, 0.2, 0.2]" /><TresMeshStandardMaterial color="#b98b73" /></TresMesh>
      <TresMesh :position="[-1.3, 0, 0.08]"><TresBoxGeometry :args="[0.2, 3.6, 0.2]" /><TresMeshStandardMaterial color="#b98b73" /></TresMesh>
      <TresMesh :position="[1.3, 0, 0.08]"><TresBoxGeometry :args="[0.2, 3.6, 0.2]" /><TresMeshStandardMaterial color="#b98b73" /></TresMesh>
      <TresMesh :position="[0, 0, 0.1]"><TresBoxGeometry :args="[2.4, 0.08, 0.1]" /><TresMeshStandardMaterial color="#b98b73" /></TresMesh>
      <TresMesh :position="[0, 0, 0.1]"><TresBoxGeometry :args="[0.08, 3.2, 0.1]" /><TresMeshStandardMaterial color="#b98b73" /></TresMesh>
      <TresMesh :position="[-1.75, 0, 0.15]"><TresBoxGeometry :args="[0.5, 3.6, 0.15]" /><TresMeshStandardMaterial color="#f9c6d9" :roughness="1" /></TresMesh>
      <TresMesh :position="[1.75, 0, 0.15]"><TresBoxGeometry :args="[0.5, 3.6, 0.15]" /><TresMeshStandardMaterial color="#f9c6d9" :roughness="1" /></TresMesh>
    </TresGroup>

    <!-- أضواء معلّقة -->
    <TresMesh v-for="(l, i) in fairyLights" :key="'fl' + i" :position="l.position">
      <TresSphereGeometry :args="[0.09, 8, 8]" />
      <TresMeshBasicMaterial :color="l.color" />
    </TresMesh>

    <!-- بوابة الرجوع للحديقة -->
    <Portal
      :position="EXIT_POS"
      :rotation-y="-Math.PI / 2"
      :prompt="content.ui.backToGarden"
      @enter="level.goTo('love-garden', content.garden.title)"
    />

    <!-- بوابة جزيرة الأمنيات (بتظهر لما الصورة تكتمل) -->
    <Portal
      :active="memory.complete"
      :position="NEXT_PORTAL_POS"
      :rotation-y="Math.PI / 2"
      color="#9b7bd4"
      :prompt="content.ui.enterWishIsland"
      @enter="level.goTo('wish-island', content.wish.title)"
    />


    <Sparkles :count="60" :radius="8" />
  </GameCanvas>
</template>