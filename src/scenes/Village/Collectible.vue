<script setup lang="ts">
import { ref, shallowRef } from 'vue'
import { useRenderLoop } from '@tresjs/core'
import { AdditiveBlending } from 'three'
import type { Mesh, MeshBasicMaterial, Object3D } from 'three'
import { content } from '@/data/content'
import { easeOutCubic } from '@/game/engine/easing'
import { playerState } from '@/game/engine/playerState'
import { useGameStore } from '@/stores/game'
import { useUiStore } from '@/stores/ui'

const props = withDefaults(
  defineProps<{
    id: string
    position: [number, number, number]
    color?: string
  }>(),
  { color: '#f4a6c6' },
)

const PICKUP_RADIUS = 1.2
const COLLECT_DURATION = 0.6

const game = useGameStore()
const ui = useUiStore()

// لو اتجمعت قبل كده (حفظ قديم) منرسمهاش أصلًا
const gone = ref(game.collected.includes(props.id))
let collectT = -1
const phase = props.position[0] * 1.7 + props.position[2]

const ballRef = shallowRef<Object3D | null>(null)
const ringRef = shallowRef<Mesh | null>(null)
const burstRef = shallowRef<Object3D | null>(null)

const { onLoop } = useRenderLoop()

onLoop(({ delta, elapsed }) => {
  const ball = ballRef.value
  const ring = ringRef.value
  if (gone.value || !ball || !ring) return
  const dt = Math.min(delta, 0.05)
  const ringMat = ring.material as MeshBasicMaterial

  // --- الحالة العادية: طفو ودوران + مراقبة قرب رونا ---
  if (collectT < 0) {
    ball.position.y = props.position[1] + Math.sin(elapsed * 2 + phase) * 0.14
    ball.rotation.y += dt * 1.6
    ball.rotation.z = Math.sin(elapsed * 1.5 + phase) * 0.15
    ring.scale.setScalar(1 + Math.sin(elapsed * 3 + phase) * 0.08)
    ringMat.opacity = 0.35

    const dx = playerState.x - props.position[0]
    const dz = playerState.z - props.position[2]
    if (dx * dx + dz * dz < PICKUP_RADIUS * PICKUP_RADIUS && game.collect(props.id)) {
      collectT = 0
      ui.showToast(content.ui.yarnCollected(game.collected.length, game.collectTotal), 1400)
      if (burstRef.value) burstRef.value.visible = true
    }
    return
  }

  // --- أنيميشن الجمع ---
  collectT += dt
  const p = Math.min(collectT / COLLECT_DURATION, 1)
  const e = easeOutCubic(p)

  ball.scale.setScalar(p < 0.35 ? 1 + p * 1.4 : Math.max(0, 1.5 * (1 - (p - 0.35) / 0.65)))
  ball.position.y += dt * 2.2
  ball.rotation.y += dt * 12

  ring.scale.setScalar(1 + e * 4.5)
  ringMat.opacity = 0.6 * (1 - p)

  const burst = burstRef.value
  if (burst) {
    const n = burst.children.length
    burst.children.forEach((child, i) => {
      const a = (i / n) * Math.PI * 2
      child.position.set(Math.cos(a) * e * 1.3, Math.sin(p * Math.PI) * 0.6, Math.sin(a) * e * 1.3)
      child.scale.setScalar(Math.max(0, 1 - p))
    })
  }

  if (p >= 1) gone.value = true
})
</script>

<template>
  <TresGroup v-if="!gone" :position="[position[0], 0, position[2]]">
    <!-- كورة الصوف -->
    <TresGroup ref="ballRef" :position="[0, position[1], 0]">
      <TresMesh cast-shadow>
        <TresSphereGeometry :args="[0.3, 20, 20]" />
        <TresMeshStandardMaterial :color="color" :emissive="color" :emissive-intensity="0.35" :roughness="0.7" />
      </TresMesh>
      <TresMesh :rotation="[Math.PI / 2, 0, 0]">
        <TresTorusGeometry :args="[0.31, 0.022, 8, 32]" />
        <TresMeshStandardMaterial color="#ffffff" :roughness="0.8" />
      </TresMesh>
      <TresMesh :rotation="[0.5, 0.8, 0]">
        <TresTorusGeometry :args="[0.31, 0.022, 8, 32]" />
        <TresMeshStandardMaterial color="#ffffff" :roughness="0.8" />
      </TresMesh>
      <TresMesh :rotation="[-0.6, 0, 1]">
        <TresTorusGeometry :args="[0.31, 0.022, 8, 32]" />
        <TresMeshStandardMaterial color="#ffffff" :roughness="0.8" />
      </TresMesh>
      <!-- خيط صغير متدلّي -->
      <TresMesh :position="[0.28, -0.22, 0.05]" :rotation="[0, 0, 2.4]">
        <TresTorusGeometry :args="[0.14, 0.02, 8, 16, Math.PI * 1.2]" />
        <TresMeshStandardMaterial color="#ffffff" :roughness="0.8" />
      </TresMesh>
      <!-- هالة ضوء -->
      <TresMesh>
        <TresSphereGeometry :args="[0.58, 16, 16]" />
        <TresMeshBasicMaterial
          color="#ffd6ec"
          transparent
          :opacity="0.18"
          :depth-write="false"
          :blending="AdditiveBlending"
        />
      </TresMesh>
    </TresGroup>

    <!-- حلقة على الأرض (علامة المكان + موجة الجمع) -->
    <TresMesh ref="ringRef" :position="[0, 0.04, 0]" :rotation="[-Math.PI / 2, 0, 0]">
      <TresRingGeometry :args="[0.35, 0.5, 32]" />
      <TresMeshBasicMaterial :color="color" transparent :opacity="0.35" :depth-write="false" />
    </TresMesh>

    <!-- شرارات الجمع -->
    <TresGroup ref="burstRef" :position="[0, position[1], 0]" :visible="false">
      <TresMesh v-for="n in 8" :key="n">
        <TresSphereGeometry :args="[0.07, 8, 8]" />
        <TresMeshBasicMaterial color="#fff7c2" />
      </TresMesh>
    </TresGroup>
  </TresGroup>
</template>