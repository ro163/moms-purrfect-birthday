<script setup lang="ts">
import { ref, shallowRef } from 'vue'
import { useRenderLoop } from '@tresjs/core'
import { AdditiveBlending } from 'three'
import type { Mesh, MeshBasicMaterial, Object3D } from 'three'
import { easeOutCubic } from '@/game/engine/easing'
import { createHeartGeometry } from '@/game/engine/heartGeometry'
import { playerState } from '@/game/engine/playerState'
import { useGardenStore } from '@/stores/garden'

const props = defineProps<{ id: string; position: [number, number, number] }>()

const PICKUP_RADIUS = 1.35
const DURATION = 0.7

const garden = useGardenStore()
const geo = createHeartGeometry(0.22)
const gone = ref(garden.hearts.includes(props.id))
let t = -1
const phase = props.position[0] * 0.9 + props.position[2]

const heartRef = shallowRef<Object3D | null>(null)
const haloRef = shallowRef<Mesh | null>(null)
const ringRef = shallowRef<Mesh | null>(null)
const burstRef = shallowRef<Object3D | null>(null)

const { onLoop } = useRenderLoop()

onLoop(({ delta, elapsed }) => {
  const heart = heartRef.value
  const halo = haloRef.value
  const ring = ringRef.value
  if (gone.value || !heart || !halo || !ring) return
  const dt = Math.min(delta, 0.05)
  const haloMat = halo.material as MeshBasicMaterial
  const ringMat = ring.material as MeshBasicMaterial

  if (t < 0) {
    const dist = Math.hypot(playerState.x - props.position[0], playerState.z - props.position[2])
    const near = Math.max(0, Math.min(1, 1 - dist / 10))

    // نبض القلب بيزيد كل ما رونا تقرب
    const beat = 1 + Math.pow(Math.max(0, Math.sin(elapsed * (2.5 + near * 7) + phase)), 4) * (0.08 + near * 0.22)
    heart.scale.setScalar(0.7 * beat)
    heart.position.y = props.position[1] + Math.sin(elapsed * 1.6 + phase) * 0.12
    heart.rotation.y = Math.sin(elapsed * 0.9 + phase) * 0.6
    haloMat.opacity = 0.12 + near * 0.3 + (beat - 1) * 0.6
    ring.scale.setScalar(1 + Math.sin(elapsed * 3 + phase) * 0.08)
    ringMat.opacity = 0.3

    if (dist < PICKUP_RADIUS && garden.collectHeart(props.id)) {
      t = 0
      if (burstRef.value) burstRef.value.visible = true
    }
    return
  }

  t += dt
  const p = Math.min(t / DURATION, 1)
  const e = easeOutCubic(p)

  heart.position.y += dt * 2.4
  heart.rotation.y += dt * 10
  heart.scale.setScalar(p < 0.3 ? 0.7 + p * 1.5 : Math.max(0, 1.15 * (1 - (p - 0.3) / 0.7)))
  haloMat.opacity = 0.5 * (1 - p)
  ring.scale.setScalar(1 + e * 5)
  ringMat.opacity = 0.6 * (1 - p)

  const burst = burstRef.value
  if (burst) {
    const n = burst.children.length
    burst.children.forEach((child, i) => {
      const a = (i / n) * Math.PI * 2
      child.position.set(Math.cos(a) * e * 1.5, Math.sin(p * Math.PI) * 0.8, Math.sin(a) * e * 1.5)
      child.scale.setScalar(Math.max(0, 1 - p))
    })
  }

  if (p >= 1) gone.value = true
})
</script>

<template>
  <TresGroup v-if="!gone" :position="[position[0], 0, position[2]]">
    <TresGroup ref="heartRef" :position="[0, position[1], 0]" :scale="[0.7, 0.7, 0.7]">
      <TresMesh :geometry="geo" cast-shadow>
        <TresMeshStandardMaterial color="#ff6f9f" emissive="#ff4f8b" :emissive-intensity="0.45" :roughness="0.35" />
      </TresMesh>
      <TresMesh ref="haloRef">
        <TresSphereGeometry :args="[0.9, 16, 16]" />
        <TresMeshBasicMaterial
          color="#ffc2dc"
          transparent
          :opacity="0.15"
          :depth-write="false"
          :blending="AdditiveBlending"
        />
      </TresMesh>
    </TresGroup>

    <TresMesh ref="ringRef" :position="[0, 0.04, 0]" :rotation="[-Math.PI / 2, 0, 0]">
      <TresRingGeometry :args="[0.4, 0.55, 32]" />
      <TresMeshBasicMaterial color="#ff8fb8" transparent :opacity="0.3" :depth-write="false" />
    </TresMesh>

    <TresGroup ref="burstRef" :position="[0, position[1], 0]" :visible="false">
      <TresMesh v-for="n in 10" :key="n">
        <TresSphereGeometry :args="[0.08, 8, 8]" />
        <TresMeshBasicMaterial color="#ffd6ec" />
      </TresMesh>
    </TresGroup>
  </TresGroup>
</template>