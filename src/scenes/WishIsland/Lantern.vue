<script setup lang="ts">
import { computed } from 'vue'
import { AdditiveBlending } from 'three'
import { content } from '@/data/content'
import { useWishStore } from '@/stores/wish'
import Interactable from '@/scenes/shared/Interactable.vue'

const props = defineProps<{ index: number; position: [number, number, number] }>()
const wish = useWishStore()
const lit = computed(() => wish.lanterns.includes(props.index))
</script>

<template>
  <TresGroup :position="[position[0], 0, position[2]]">
    <TresMesh :position="[0, 0.06, 0]" receive-shadow>
      <TresCylinderGeometry :args="[0.7, 0.8, 0.12, 20]" />
      <TresMeshStandardMaterial color="#c9b6f2" :roughness="0.9" />
    </TresMesh>
    <TresMesh :position="[0, 1.1, 0]" cast-shadow>
      <TresCylinderGeometry :args="[0.07, 0.09, 2.2, 8]" />
      <TresMeshStandardMaterial color="#8a6b8f" :roughness="0.9" />
    </TresMesh>

    <!-- الفانوس -->
    <TresMesh :position="[0, 2.4, 0]" cast-shadow>
      <TresBoxGeometry :args="[0.55, 0.75, 0.55]" />
      <TresMeshStandardMaterial
        :color="lit ? '#fff4e0' : '#8f7fb8'"
        :emissive="lit ? '#ffcf70' : '#3b2f6b'"
        :emissive-intensity="lit ? 1.4 : 0.1"
        :roughness="0.5"
      />
    </TresMesh>
    <TresMesh :position="[0, 2.95, 0]" :rotation="[0, Math.PI / 4, 0]">
      <TresConeGeometry :args="[0.5, 0.4, 4]" />
      <TresMeshStandardMaterial color="#9b7bd4" :roughness="0.8" />
    </TresMesh>

    <!-- هالة الضوء -->
    <TresMesh v-if="lit" :position="[0, 2.4, 0]">
      <TresSphereGeometry :args="[1.1, 16, 16]" />
      <TresMeshBasicMaterial
        color="#ffd98a"
        transparent
        :opacity="0.22"
        :depth-write="false"
        :blending="AdditiveBlending"
      />
    </TresMesh>

    <!-- حلقة نور على الأرض لو لسه مش منوّر -->
    <TresMesh v-if="!lit" :position="[0, 0.03, 0]" :rotation="[-Math.PI / 2, 0, 0]">
      <TresRingGeometry :args="[0.95, 1.25, 32]" />
      <TresMeshBasicMaterial
        color="#ffd6ec"
        transparent
        :opacity="0.3"
        :depth-write="false"
        :blending="AdditiveBlending"
      />
    </TresMesh>

    <Interactable
      :id="'lantern-' + index"
      :x="position[0]"
      :z="position[2]"
      :radius="2"
      :prompt="content.wish.lightLantern"
      :enabled="!lit"
      @interact="wish.lightLantern(index)"
    />
  </TresGroup>
</template>