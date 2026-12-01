<script setup lang="ts">
import { ref, shallowRef } from 'vue'
import { useRenderLoop } from '@tresjs/core'
import { Vector3 } from 'three'
import type { Object3D } from 'three'
import { useInputStore } from '@/stores/input'
import { useUiStore } from '@/stores/ui'
import { useGameStore } from '@/stores/game'
import { useDialogueStore } from '@/stores/dialogue'
import { useInteractionStore } from '@/stores/interaction'
import { useDesktopControls } from '@/composables/useDesktopControls'
import { clampToDisk, resolveCircleCollisions } from '@/game/engine/collision'
import type { CircleCollider } from '@/game/engine/collision'
import { playerState } from '@/game/engine/playerState'
import RonaModel from './RonaModel.vue'
import { playSfx } from '@/game/audio/engine'
import { useLevelStore } from '@/stores/level'

const props = withDefaults(
  defineProps<{
    colliders: CircleCollider[]
    boundsRadius: number
    camera: Object3D | null
    start?: [number, number, number]
  }>(),
  { start: () => [0, 0, 2] },
)

const MAX_SPEED = 5.5
const PLAYER_RADIUS = 0.5
const MEOWS = ['مياااو! 🐾', 'ميو ميو، أنا رونا!', 'بررررر... 💕', 'يلا نلعب! ✨']

const input = useInputStore()
const ui = useUiStore()
const game = useGameStore()
const dialogue = useDialogueStore()
const interaction = useInteractionStore()
useDesktopControls()
const level = useLevelStore()
const SURFACE: Record<string, number> = { 'memory-house': 1, 'birthday-castle': 2 } // الباقي عشب
let lastStepIdx = 0

const playerRef = shallowRef<Object3D | null>(null)
const modelRef = ref<InstanceType<typeof RonaModel> | null>(null)

const pos = { x: props.start[0], z: props.start[2] }
let vx = 0
let vz = 0
let facing = 0
let lastInteract = input.interactCount
let cameraReady = false
const lookAt = new Vector3(pos.x, 1.2, pos.z)
const desired = new Vector3()

function approachAngle(current: number, target: number, t: number) {
  const twoPi = Math.PI * 2
  const diff = ((((target - current + Math.PI) % twoPi) + twoPi) % twoPi) - Math.PI
  return current + diff * t
}

const { onLoop } = useRenderLoop()

onLoop(({ delta, elapsed }) => {
  const player = playerRef.value
  const cam = props.camera
  if (!player || !cam) return
  const dt = Math.min(delta, 0.05)

  // 1) اتجاه الحركة بالنسبة للكاميرا (مقفول أثناء الحوار والمكافأة)
  const locked = dialogue.active || game.rewardOpen || ui.overlayOpen
  const yaw = input.cameraYaw
  const ix = locked ? 0 : input.moveX
  const iy = locked ? 0 : input.moveY
  let dx = -Math.sin(yaw) * iy + Math.cos(yaw) * ix
  let dz = -Math.cos(yaw) * iy - Math.sin(yaw) * ix
  const len = Math.hypot(dx, dz)
  if (len > 1) {
    dx /= len
    dz /= len
  }

  // 2) تسارع ناعم
  const k = 1 - Math.exp(-12 * dt)
  vx += (dx * MAX_SPEED - vx) * k
  vz += (dz * MAX_SPEED - vz) * k

  const prevX = pos.x
  const prevZ = pos.z
  pos.x += vx * dt
  pos.z += vz * dt
  resolveCircleCollisions(pos, PLAYER_RADIUS, props.colliders)
  clampToDisk(pos, props.boundsRadius)
  player.position.set(pos.x, 0, pos.z)

  // مشاركة المكان مع باقي اللعبة + عدّاد المشي للمهمة
  playerState.x = pos.x
  playerState.z = pos.z
  const moved = Math.hypot(pos.x - prevX, pos.z - prevZ)
  if (moved > 0 && game.introSeen) game.addMovement(moved)

  // 3) رونا تلف ناحية اتجاه مشيها
  const speed = Math.hypot(vx, vz)
    // صوت الخطوات: متزامن مع نطّة رجليها (RonaModel بيتحرك بـ elapsed * 11)
  const stepIdx = Math.floor((elapsed * 11) / Math.PI)
  if (stepIdx !== lastStepIdx) {
    lastStepIdx = stepIdx
    if (!locked && speed > 1.2) playSfx('step', SURFACE[level.current] ?? 0)
  }
  if (speed > 0.3) {
    facing = approachAngle(facing, Math.atan2(vx, vz), 1 - Math.exp(-14 * dt))
  }
  player.rotation.y = facing

  // 4) التفاعل: لو فيه حاجة قريبة نتفاعل معاها، غير كده مياو
  if (input.interactCount !== lastInteract) {
    lastInteract = input.interactCount
    modelRef.value?.jump()
        if (!interaction.trigger()) {
      ui.showToast(MEOWS[Math.floor(Math.random() * MEOWS.length)])
      playSfx('meow')
    }
  }

  // 5) الأنيميشن
  modelRef.value?.animate(dt, elapsed, Math.min(speed / MAX_SPEED, 1))

  // 6) الكاميرا تتبعها
  const pitch = input.cameraPitch
  const dist = input.cameraDistance
  desired.set(
    pos.x + Math.sin(yaw) * Math.cos(pitch) * dist,
    1.2 + Math.sin(pitch) * dist,
    pos.z + Math.cos(yaw) * Math.cos(pitch) * dist,
  )
  if (!cameraReady) {
    cam.position.copy(desired)
    lookAt.set(pos.x, 1.2, pos.z)
    cameraReady = true
  } else {
    const ck = 1 - Math.exp(-8 * dt)
    cam.position.lerp(desired, ck)
    lookAt.lerp(desired.set(pos.x, 1.2, pos.z), ck)
  }
  cam.lookAt(lookAt)
})
</script>

<template>
  <TresGroup ref="playerRef" :position="start">
    <RonaModel ref="modelRef" />
  </TresGroup>
</template>