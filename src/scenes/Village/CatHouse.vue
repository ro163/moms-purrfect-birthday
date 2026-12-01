<script setup lang="ts">
import { palette } from '@/game/config/palette'

defineProps<{
  position: [number, number, number]
  rotationY: number
  color: string
}>()
</script>

<template>
  <TresGroup :position="position" :rotation="[0, rotationY, 0]">
    <!-- الجسم (راس القطة) -->
    <TresMesh :position="[0, 1.2, 0]" cast-shadow receive-shadow>
      <TresBoxGeometry :args="[3.2, 2.4, 3]" />
      <TresMeshStandardMaterial :color="palette.cream" :roughness="0.8" />
    </TresMesh>

    <!-- الودان -->
    <TresMesh :position="[-1.0, 2.95, 0]" :rotation="[0, Math.PI / 4, 0]" cast-shadow>
      <TresConeGeometry :args="[0.85, 1.2, 4]" />
      <TresMeshStandardMaterial :color="color" :roughness="0.8" />
    </TresMesh>
    <TresMesh :position="[1.0, 2.95, 0]" :rotation="[0, Math.PI / 4, 0]" cast-shadow>
      <TresConeGeometry :args="[0.85, 1.2, 4]" />
      <TresMeshStandardMaterial :color="color" :roughness="0.8" />
    </TresMesh>

    <!-- العيون (شبابيك) -->
    <TresMesh :position="[-0.8, 1.7, 1.52]" :scale="[1, 1.2, 0.2]">
      <TresSphereGeometry :args="[0.3, 16, 16]" />
      <TresMeshStandardMaterial :color="palette.deepPurple" :emissive="palette.softPurple" :emissive-intensity="0.4" />
    </TresMesh>
    <TresMesh :position="[0.8, 1.7, 1.52]" :scale="[1, 1.2, 0.2]">
      <TresSphereGeometry :args="[0.3, 16, 16]" />
      <TresMeshStandardMaterial :color="palette.deepPurple" :emissive="palette.softPurple" :emissive-intensity="0.4" />
    </TresMesh>

    <!-- الباب -->
    <TresMesh :position="[0, 0.55, 1.52]">
      <TresBoxGeometry :args="[0.9, 1.1, 0.1]" />
      <TresMeshStandardMaterial :color="color" :roughness="0.7" />
    </TresMesh>
  </TresGroup>
</template>