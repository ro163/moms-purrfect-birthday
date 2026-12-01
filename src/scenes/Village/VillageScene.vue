<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, shallowRef, watch } from 'vue'
import GameCanvas from '@/components/World/GameCanvas.vue'
import type { DirectionalLight, Object3D } from 'three'
import { content } from '@/data/content'
import { palette } from '@/game/config/palette'
import type { CircleCollider } from '@/game/engine/collision'
import { useGameStore } from '@/stores/game'
import { useUiStore } from '@/stores/ui'
import { houses, trees, flowers } from './layout'
import { chestCollider, villageColliders, VILLAGE_RADIUS } from './colliders'
import { collectibleSpots } from './collectibles'
import SkyDome from './SkyDome.vue'
import BlossomTree from './BlossomTree.vue'
import CatHouse from './CatHouse.vue'
import Sparkles from './Sparkles.vue'
import PlayerController from './PlayerController.vue'
import Collectible from './Collectible.vue'
import GiftChest from './GiftChest.vue'
import Portal from '@/scenes/shared/Portal.vue'
import { useLevelStore } from '@/stores/level'

const level = useLevelStore()
const game = useGameStore()
const ui = useUiStore()

// الصندوق بيبقى عائق بس لما يظهر
const activeColliders = computed<CircleCollider[]>(() =>
  game.chestVisible ? [...villageColliders, chestCollider] : villageColliders,
)

// ضبط الظلال (الشمس)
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

// بداية القصة: أول مرة حوار، ولو فيه حفظ قديم رسالة ترحيب
let introTimer: number | undefined
onMounted(() => {
  introTimer = window.setTimeout(() => {
    if (!game.introSeen) game.startIntro()
    else ui.showToast(content.ui.welcomeBack, 2800)
  }, 900)
})
onBeforeUnmount(() => window.clearTimeout(introTimer))
</script>

<template>
  <GameCanvas window-size :clear-color="palette.skyMid" shadows>
    <TresFog :args="[palette.skyMid, 28, 80]" />
    <SkyDome />

    <!-- الإضاءة -->
    <TresHemisphereLight :args="['#ffe8f3', palette.lavender, 0.9]" />
    <TresDirectionalLight ref="sunRef" :position="[10, 16, 8]" color="#fff1d6" :intensity="1.5" cast-shadow />

    <!-- الجزيرة -->
    <TresMesh :position="[0, -0.6, 0]" receive-shadow>
      <TresCylinderGeometry :args="[18, 18.8, 1.2, 64]" />
      <TresMeshStandardMaterial :color="palette.ground" :roughness="0.95" />
    </TresMesh>
    <TresMesh :position="[0, -5.2, 0]" :rotation="[Math.PI, 0, 0]">
      <TresConeGeometry :args="[18.8, 8, 48]" />
      <TresMeshStandardMaterial :color="palette.islandBase" :roughness="0.95" />
    </TresMesh>

    <!-- الميدان -->
    <TresMesh :position="[0, 0.02, 0]" :rotation="[-Math.PI / 2, 0, 0]" receive-shadow>
      <TresCircleGeometry :args="[4.2, 48]" />
      <TresMeshStandardMaterial :color="palette.lavender" :roughness="0.9" />
    </TresMesh>

    <!-- الكاميرا + رونا -->
    <TresPerspectiveCamera ref="camRef" :position="[10, 8, 14]" :fov="50" :near="0.1" :far="300" />
    <PlayerController :camera="camRef" :colliders="activeColliders" :bounds-radius="VILLAGE_RADIUS" />

    <!-- المهمة: كرات الصوف والصندوق -->
    <Collectible
      v-for="s in collectibleSpots"
      :key="s.id"
      :id="s.id"
      :position="s.position"
      :color="s.color"
    />
    <GiftChest />

    <Portal
      :active="game.chestOpened"
      :position="[0, 0, -11]"
      :prompt="content.ui.enterGarden"
      @enter="level.goTo('love-garden', content.garden.title)"
    />

    <!-- البيوت والأشجار -->
    <CatHouse
      v-for="(h, i) in houses"
      :key="'house' + i"
      :position="h.position"
      :rotation-y="h.rotationY"
      :color="h.color"
    />
    <BlossomTree
      v-for="(t, i) in trees"
      :key="'tree' + i"
      :position="t.position"
      :scale="t.scale"
      :tint="t.tint"
    />

    <!-- الورد -->
    <TresGroup v-for="(f, i) in flowers" :key="'flower' + i" :position="f.position" :scale="f.scale">
      <TresMesh :position="[0, 0.25, 0]">
        <TresCylinderGeometry :args="[0.03, 0.03, 0.5, 6]" />
        <TresMeshStandardMaterial :color="palette.stem" />
      </TresMesh>
      <TresMesh :position="[0, 0.55, 0]">
        <TresSphereGeometry :args="[0.14, 10, 10]" />
        <TresMeshStandardMaterial :color="f.color" :roughness="0.8" />
      </TresMesh>
    </TresGroup>

    <Sparkles />
  </GameCanvas>
</template>