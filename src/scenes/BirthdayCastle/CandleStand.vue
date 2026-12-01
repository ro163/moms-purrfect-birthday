<script setup lang="ts">
import { computed, shallowRef } from 'vue'
import { useRenderLoop } from '@tresjs/core'
import { AdditiveBlending } from 'three'
import type { Object3D } from 'three'
import { content } from '@/data/content'
import { useCastleStore } from '@/stores/castle'
import Interactable from '@/scenes/shared/Interactable.vue'

const props = defineProps<{ index: number; position: [number, number, number] }>()
const castle = useCastleStore()
const lit = computed(() => castle.candles.includes(props.index))

const flameRef = shallowRef<Object3D | null>(null)
const { onLoop } = useRenderLoop()
onLoop(({ elapsed }) => {
  const f = flameRef.value
  if (!f) return
  f.scale.set(1 + Math.sin(elapsed * 13 + props.index) * 0.12, 1 + Math.sin(elapsed * 9 + props.index * 2) * 0.18, 1)
})
</script>

<template>
  <TresGroup :position="[position[0], 0, position[2]]">
    <!-- القاعدة والعمود -->
    <TresMesh :position="[0, 0.07, 0]" receive-shadow>
      <TresCylinderGeometry :args="[0.55, 0.65, 0.14, 20]" />
      <TresMeshStandardMaterial color="#ffd98a" :roughness="0.35" :metalness="0.3" />
    </TresMesh>
    <TresMesh :position="[0, 1.0, 0]" cast-shadow>
      <TresCylinderGeometry :args="[0.07, 0.1, 1.8, 10]" />
      <TresMeshStandardMaterial color="#ffd98a" :roughness="0.35" :metalness="0.3" />
    </TresMesh>
    <TresMesh :position="[0, 1.95, 0]">
      <TresCylinderGeometry :args="[0.28, 0.12, 0.14, 16]" />
      <TresMeshStandardMaterial color="#ffd98a" :roughness="0.35" :metalness="0.3" />
    </TresMesh>

    <!-- الشمعة -->
    <TresMesh :position="[0, 2.3, 0]" cast-shadow>
      <TresCylinderGeometry :args="[0.1, 0.1, 0.6, 12]" />
      <TresMeshStandardMaterial color="#fff4e0" :roughness="0.8" />
    </TresMesh>

    <!-- اللهب -->
    <TresGroup v-if="lit" ref="flameRef" :position="[0, 2.75, 0]">
      <TresMesh :scale="[1, 1.5, 1]">
        <TresSphereGeometry :args="[0.11, 12, 12]" />
        <TresMeshBasicMaterial color="#ffd36a" />
      </TresMesh>
      <TresMesh>
        <TresSphereGeometry :args="[0.5, 14, 14]" />
        <TresMeshBasicMaterial
          color="#ffb54d"
          transparent
          :opacity="0.28"
          :depth-write="false"
          :blending="AdditiveBlending"
        />
      </TresMesh>
    </TresGroup>

    <!-- حلقة على الأرض لو لسه مش منوّرة -->
    <TresMesh v-if="!lit" :position="[0, 0.03, 0]" :rotation="[-Math.PI / 2, 0, 0]">
      <TresRingGeometry :args="[0.95, 1.3, 32]" />
      <TresMeshBasicMaterial
        color="#ffd6ec"
        transparent
        :opacity="0.35"
        :depth-write="false"
        :blending="AdditiveBlending"
      />
    </TresMesh>

    <Interactable
      :id="'candle-' + index"
      :x="position[0]"
      :z="position[2]"
      :radius="2.1"
      :prompt="content.castle.prompts.light"
      :enabled="!lit"
      @interact="castle.lightCandle(index)"
    />
  </TresGroup>
</template>