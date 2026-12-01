<script setup lang="ts">
import { useRenderLoop } from '@tresjs/core'
import { AdditiveBlending } from 'three'
import type { Object3D } from 'three'
import { playerState } from '@/game/engine/playerState'
import { useWishStore } from '@/stores/wish'

const props = defineProps<{ spots: { id: string; position: [number, number, number] }[] }>()

const PICKUP_RADIUS = 1.2
const wish = useWishStore()

// كل شرارة ليها حالتها (من حفظ قديم أو لا)
const flies = props.spots.map((s) => ({
  id: s.id,
  x: s.position[0],
  y: s.position[1],
  z: s.position[2],
  gone: wish.fireflies.includes(s.id),
  t: -1,
}))

const groups: (Object3D | null)[] = []
function setRef(i: number, el: unknown) {
  groups[i] = (el as Object3D | null) ?? null
}

const { onLoop } = useRenderLoop()
onLoop(({ delta, elapsed }) => {
  const dt = Math.min(delta, 0.05)
  flies.forEach((f, i) => {
    const g = groups[i]
    if (!g || f.gone) return

    g.position.set(
      f.x + Math.sin(elapsed * 0.9 + i) * 0.5,
      f.y + Math.sin(elapsed * 1.7 + i * 2) * 0.3,
      f.z + Math.cos(elapsed * 0.8 + i * 1.3) * 0.5,
    )

    if (f.t < 0) {
      g.scale.setScalar(1 + Math.sin(elapsed * 4 + i) * 0.15)
      const d = Math.hypot(playerState.x - f.x, playerState.z - f.z)
      if (d < PICKUP_RADIUS && wish.collectFirefly(f.id)) f.t = 0
    } else {
      f.t += dt
      const p = Math.min(f.t / 0.5, 1)
      g.scale.setScalar(Math.max(0.0001, (1 - p) * (1 + p * 2.5)))
      if (p >= 1) {
        f.gone = true
        g.visible = false
      }
    }
  })
})
</script>

<template>
  <TresGroup
    v-for="(f, i) in flies"
    :key="f.id"
    :ref="(el) => setRef(i, el)"
    :position="[f.x, f.y, f.z]"
    :visible="!f.gone"
  >
    <TresMesh>
      <TresSphereGeometry :args="[0.12, 10, 10]" />
      <TresMeshBasicMaterial color="#eaff8f" />
    </TresMesh>
    <TresMesh>
      <TresSphereGeometry :args="[0.45, 12, 12]" />
      <TresMeshBasicMaterial
        color="#d4ff6a"
        transparent
        :opacity="0.28"
        :depth-write="false"
        :blending="AdditiveBlending"
      />
    </TresMesh>
  </TresGroup>
</template>