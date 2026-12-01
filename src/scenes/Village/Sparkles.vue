<script setup lang="ts">
import { shallowRef } from 'vue'
import { useRenderLoop } from '@tresjs/core'
import type { Object3D } from 'three'
import { mulberry32 } from '@/game/engine/random'

const props = withDefaults(defineProps<{ count?: number; radius?: number }>(), {
  count: 140,
  radius: 16,
})

const rand = mulberry32(99)
const positions = new Float32Array(props.count * 3)
for (let i = 0; i < props.count; i++) {
  const a = rand() * Math.PI * 2
  const r = Math.sqrt(rand()) * props.radius
  positions[i * 3] = Math.cos(a) * r
  positions[i * 3 + 1] = 0.6 + rand() * 7
  positions[i * 3 + 2] = Math.sin(a) * r
}

const groupRef = shallowRef<Object3D | null>(null)
const { onLoop } = useRenderLoop()
onLoop(({ elapsed }) => {
  if (!groupRef.value) return
  groupRef.value.rotation.y = elapsed * 0.03
  groupRef.value.position.y = Math.sin(elapsed * 0.8) * 0.2
})
</script>

<template>
  <TresGroup ref="groupRef">
    <TresPoints>
      <TresBufferGeometry :position="[positions, 3]" />
      <TresPointsMaterial
        :size="0.18"
        color="#fff7c2"
        :size-attenuation="true"
        transparent
        :opacity="0.9"
        :depth-write="false"
      />
    </TresPoints>
  </TresGroup>
</template>