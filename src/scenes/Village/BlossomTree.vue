<script setup lang="ts">
import { palette } from '@/game/config/palette'

withDefaults(
  defineProps<{
    position: [number, number, number]
    scale?: number
    tint?: string
  }>(),
  { scale: 1, tint: '#f9c6d9' },
)
</script>

<template>
  <TresGroup :position="position" :scale="scale">
    <TresMesh :position="[0, 0.9, 0]" cast-shadow>
      <TresCylinderGeometry :args="[0.18, 0.28, 1.8, 10]" />
      <TresMeshStandardMaterial :color="palette.trunk" :roughness="0.9" />
    </TresMesh>
    <TresMesh :position="[0, 2.5, 0]" cast-shadow>
      <TresSphereGeometry :args="[1.25, 16, 16]" />
      <TresMeshStandardMaterial :color="tint" :roughness="0.85" />
    </TresMesh>
    <TresMesh :position="[0.8, 2.0, 0.3]" cast-shadow>
      <TresSphereGeometry :args="[0.8, 14, 14]" />
      <TresMeshStandardMaterial :color="tint" :roughness="0.85" />
    </TresMesh>
    <TresMesh :position="[-0.75, 2.1, -0.2]" cast-shadow>
      <TresSphereGeometry :args="[0.85, 14, 14]" />
      <TresMeshStandardMaterial :color="tint" :roughness="0.85" />
    </TresMesh>
  </TresGroup>
</template>