<script setup lang="ts">
import { ref, shallowRef } from 'vue'
import { useRenderLoop } from '@tresjs/core'
import { AdditiveBlending } from 'three'
import type { Mesh, MeshBasicMaterial, Object3D } from 'three'
import { content } from '@/data/content'
import { easeOutBack, easeOutCubic } from '@/game/engine/easing'
import { playerState } from '@/game/engine/playerState'
import { createStarGeometry } from '@/game/engine/starGeometry'
import { useDialogueStore } from '@/stores/dialogue'
import { useUiStore } from '@/stores/ui'
import { useWishStore } from '@/stores/wish'

const props = withDefaults(
  defineProps<{
    id: string
    position: [number, number, number]
    active: boolean
    flee?: boolean
    bounds?: number
  }>(),
  { flee: false, bounds: 13.5 },
)

const DURATION = 0.7
const FLEE_SPEED = 2.4 // رونا أسرع بكتير (5.5)
const FLEE_DISTANCE = 4.2 // بتبدأ تجري لما رونا تقرب لحد كده
const FLEE_MAX_SECONDS = 9 // بعدها النجمة بتتعب وتقف

const wish = useWishStore()
const dialogue = useDialogueStore()
const ui = useUiStore()
const geo = createStarGeometry(0.18)

const pickupRadius = props.flee ? 1.7 : 1.4

const gone = ref(wish.stars.includes(props.id))
let appear = 0
let t = -1
let px = props.position[0]
let pz = props.position[2]
let fleeTime = 0
let tiredShown = false
const phase = props.position[0] * 0.7 + props.position[2]

const groupRef = shallowRef<Object3D | null>(null)
const starRef = shallowRef<Object3D | null>(null)
const haloRef = shallowRef<Mesh | null>(null)
const beamRef = shallowRef<Mesh | null>(null)
const burstRef = shallowRef<Object3D | null>(null)

const { onLoop } = useRenderLoop()

onLoop(({ delta, elapsed }) => {
  const group = groupRef.value
  const star = starRef.value
  const halo = haloRef.value
  const beam = beamRef.value
  if (gone.value || !group || !star || !halo || !beam) return
  const dt = Math.min(delta, 0.05)

  // ظهور تدريجي لما الشرط يتحقق
  appear = Math.min(1, Math.max(0, appear + (props.active ? 1 : -1) * dt * 1.1))
  group.visible = appear > 0
  if (appear <= 0) return

  const haloMat = halo.material as MeshBasicMaterial
  const beamMat = beam.material as MeshBasicMaterial

  if (t < 0) {
    // النجمة الهاربة
    if (props.flee && appear >= 1 && !dialogue.active) {
      if (fleeTime >= FLEE_MAX_SECONDS) {
        // تعبت: بتقف وتستنّى
        if (!tiredShown) {
          tiredShown = true
          ui.showToast(content.wish.fleeTired, 2600)
        }
      } else {
        const dx = px - playerState.x
        const dz = pz - playerState.z
        const d = Math.hypot(dx, dz) || 0.001
        if (d < FLEE_DISTANCE) {
          fleeTime += dt
          const nx = dx / d
          const nz = dz / d
          // اتجاه جانبي ناحية النص عشان متتحاصرش في الحافة
          let tx = -nz
          let tz = nx
          if (tx * -px + tz * -pz < 0) {
            tx = -tx
            tz = -tz
          }
          let mx = nx + tx * 0.7
          let mz = nz + tz * 0.7
          const r = Math.hypot(px, pz)
          const edge = props.bounds - 2
          if (r > edge) {
            const k = (r - edge) / 2
            mx += (-px / r) * k * 1.5
            mz += (-pz / r) * k * 1.5
          }
          const ml = Math.hypot(mx, mz) || 1
          const speed = FLEE_SPEED * Math.min(1, (FLEE_DISTANCE - d) / 3 + 0.35)
          px += (mx / ml) * speed * dt
          pz += (mz / ml) * speed * dt
        }
        const r2 = Math.hypot(px, pz)
        if (r2 > props.bounds) {
          px = (px / r2) * props.bounds
          pz = (pz / r2) * props.bounds
        }
      }
    }

    group.position.set(px, 0, pz)
    group.scale.setScalar(easeOutBack(appear))
    star.position.y = props.position[1] + Math.sin(elapsed * 2 + phase) * 0.15
    star.rotation.y = elapsed * 1.4
    star.rotation.z = Math.sin(elapsed * 1.2 + phase) * 0.2
    haloMat.opacity = 0.2 + Math.sin(elapsed * 3 + phase) * 0.06
    beamMat.opacity = 0.12 + Math.sin(elapsed * 2 + phase) * 0.03

    if (appear >= 1 && !dialogue.active) {
      const d = Math.hypot(playerState.x - px, playerState.z - pz)
      if (d < pickupRadius && wish.collectStar(props.id)) {
        t = 0
        if (burstRef.value) burstRef.value.visible = true
      }
    }
    return
  }

  // أنيميشن الجمع
  t += dt
  const p = Math.min(t / DURATION, 1)
  const e = easeOutCubic(p)
  star.position.y += dt * 2.4
  star.rotation.y += dt * 10
  star.scale.setScalar(p < 0.3 ? 1 + p * 1.5 : Math.max(0, 1.45 * (1 - (p - 0.3) / 0.7)))
  haloMat.opacity = 0.5 * (1 - p)
  beamMat.opacity = 0.12 * (1 - p)

  const burst = burstRef.value
  if (burst) {
    const n = burst.children.length
    burst.children.forEach((child, i) => {
      const a = (i / n) * Math.PI * 2
      child.position.set(Math.cos(a) * e * 1.7, Math.sin(p * Math.PI) * 0.9, Math.sin(a) * e * 1.7)
      child.scale.setScalar(Math.max(0, 1 - p))
    })
  }
  if (p >= 1) gone.value = true
})
</script>

<template>
  <TresGroup
    v-if="!gone"
    ref="groupRef"
    :position="[position[0], 0, position[2]]"
    :scale="[0.0001, 0.0001, 0.0001]"
    :visible="false"
  >
    <TresMesh ref="starRef" :geometry="geo" :position="[0, position[1], 0]" cast-shadow>
      <TresMeshStandardMaterial color="#ffe27a" emissive="#ffd23f" :emissive-intensity="0.9" :roughness="0.3" />
    </TresMesh>

    <TresMesh ref="haloRef" :position="[0, position[1], 0]">
      <TresSphereGeometry :args="[0.95, 16, 16]" />
      <TresMeshBasicMaterial
        color="#ffe27a"
        transparent
        :opacity="0.2"
        :depth-write="false"
        :blending="AdditiveBlending"
      />
    </TresMesh>

    <!-- عمود نور بيساعد تلاقي النجمة من بعيد -->
    <TresMesh ref="beamRef" :position="[0, position[1] + 3, 0]">
      <TresCylinderGeometry :args="[0.08, 0.35, 6, 12, 1, true]" />
      <TresMeshBasicMaterial
        color="#fff0a8"
        transparent
        :opacity="0.12"
        :depth-write="false"
        :blending="AdditiveBlending"
      />
    </TresMesh>

    <TresGroup ref="burstRef" :position="[0, position[1], 0]" :visible="false">
      <TresMesh v-for="n in 12" :key="n">
        <TresSphereGeometry :args="[0.08, 8, 8]" />
        <TresMeshBasicMaterial color="#fff7c2" />
      </TresMesh>
    </TresGroup>
  </TresGroup>
</template>