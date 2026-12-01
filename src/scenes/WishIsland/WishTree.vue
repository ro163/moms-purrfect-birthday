<script setup lang="ts">
import { computed } from 'vue'
import { AdditiveBlending } from 'three'
import { useWishStore } from '@/stores/wish'
import { TREE } from './layout'

const wish = useWishStore()

const canopy = [
  { p: [0, 4.2, 0], r: 2.2, c: '#9b7bd4' },
  { p: [-1.5, 3.6, 0.6], r: 1.5, c: '#b79be6' },
  { p: [1.6, 3.8, -0.4], r: 1.6, c: '#c9b6f2' },
  { p: [0.2, 5.4, 0.5], r: 1.4, c: '#b79be6' },
]

// خمس زينة: كل واحدة بتنوّر لما نجمة تتجمع
const ornaments = [
  [-1.6, 3.9, 1.7],
  [1.7, 4.3, 1.2],
  [0.4, 5.3, 1.6],
  [-1.0, 4.9, -1.6],
  [2.0, 3.5, -1.0],
]

const lightIntensity = computed(() => 2 + wish.stars.length * 3)
</script>

<template>
  <TresGroup :position="[TREE.x, 0, TREE.z]">
    <TresMesh :position="[0, 1.5, 0]" cast-shadow>
      <TresCylinderGeometry :args="[0.28, 0.5, 3, 12]" />
      <TresMeshStandardMaterial color="#8a6b8f" :roughness="0.9" />
    </TresMesh>

    <TresMesh v-for="(c, i) in canopy" :key="'c' + i" :position="c.p" cast-shadow>
      <TresSphereGeometry :args="[c.r, 18, 16]" />
      <TresMeshStandardMaterial :color="c.c" emissive="#5b3fa0" :emissive-intensity="0.25" :roughness="0.85" />
    </TresMesh>

    <TresGroup v-for="(o, i) in ornaments" :key="'o' + i" :position="o">
      <TresMesh>
        <TresSphereGeometry :args="[0.22, 14, 14]" />
        <TresMeshStandardMaterial
          :color="wish.stars.length > i ? '#ffe27a' : '#8f7fb8'"
          :emissive="wish.stars.length > i ? '#ffd23f' : '#3b2f6b'"
          :emissive-intensity="wish.stars.length > i ? 1.6 : 0.1"
          :roughness="0.4"
        />
      </TresMesh>
      <TresMesh v-if="wish.stars.length > i">
        <TresSphereGeometry :args="[0.6, 14, 14]" />
        <TresMeshBasicMaterial
          color="#ffe27a"
          transparent
          :opacity="0.25"
          :depth-write="false"
          :blending="AdditiveBlending"
        />
      </TresMesh>
    </TresGroup>

    <TresPointLight :position="[0, 4.5, 1.5]" color="#ffe6a8" :intensity="lightIntensity" :distance="13" :decay="2" />

    <TresMesh :position="[0, 0.03, 0]" :rotation="[-Math.PI / 2, 0, 0]">
      <TresRingGeometry :args="[1.6, 2.4, 40]" />
      <TresMeshBasicMaterial
        color="#d8c4f5"
        transparent
        :opacity="0.3"
        :depth-write="false"
        :blending="AdditiveBlending"
      />
    </TresMesh>
  </TresGroup>
</template>