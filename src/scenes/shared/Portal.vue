<script setup lang="ts">
import { onBeforeUnmount, shallowRef } from 'vue'
import { useRenderLoop } from '@tresjs/core'
import { AdditiveBlending, DoubleSide } from 'three'
import type { Mesh, MeshBasicMaterial, Object3D, PointLight } from 'three'
import { easeOutBack } from '@/game/engine/easing'
import { createHeartGeometry } from '@/game/engine/heartGeometry'
import { playerState } from '@/game/engine/playerState'
import { useInteractionStore } from '@/stores/interaction'

const props = withDefaults(
  defineProps<{
    position: [number, number, number]
    rotationY?: number
    prompt: string
    active?: boolean
    color?: string
  }>(),
  { rotationY: 0, active: true, color: '#f4a6c6' },
)
const emit = defineEmits<{ enter: [] }>()

const interaction = useInteractionStore()
const heartGeo = createHeartGeometry(0.2)
const id = `portal-${props.position[0]}_${props.position[2]}`

const groupRef = shallowRef<Object3D | null>(null)
const ringRef = shallowRef<Object3D | null>(null)
const discRef = shallowRef<Mesh | null>(null)
const heartRef = shallowRef<Object3D | null>(null)
const lightRef = shallowRef<PointLight | null>(null)

let appear = props.active ? 1 : 0
let near = false

const { onLoop } = useRenderLoop()

onLoop(({ delta, elapsed }) => {
  const group = groupRef.value
  if (!group) return
  const dt = Math.min(delta, 0.05)

  // ظهور بحركة مرنة
  const target = props.active ? 1 : 0
  appear = Math.min(1, Math.max(0, appear + Math.sign(target - appear) * dt * 1.2))
  group.scale.setScalar(appear <= 0 ? 0.0001 : easeOutBack(appear))
  if (lightRef.value) lightRef.value.intensity = (8 + Math.sin(elapsed * 3) * 2) * Math.min(1, appear)

  if (ringRef.value) ringRef.value.rotation.z = elapsed * 0.6
  if (discRef.value) (discRef.value.material as MeshBasicMaterial).opacity = 0.3 + Math.sin(elapsed * 2.2) * 0.08
  if (lightRef.value) lightRef.value.intensity = 8 + Math.sin(elapsed * 3) * 2
  if (heartRef.value) {
    heartRef.value.position.y = 3.9 + Math.sin(elapsed * 2) * 0.1
    heartRef.value.rotation.y = Math.sin(elapsed) * 0.4
  }

  // لو رونا قريبة نسجّل التفاعل
  const d = Math.hypot(playerState.x - props.position[0], playerState.z - props.position[2])
  const shouldBeNear = props.active && appear > 0.8 && d < 2.6
  if (shouldBeNear !== near) {
    near = shouldBeNear
    if (near) interaction.register({ id, prompt: props.prompt, onInteract: () => emit('enter') })
    else interaction.unregister(id)
  }
})

onBeforeUnmount(() => interaction.unregister(id))
</script>

<template>
  <TresGroup ref="groupRef" :position="position" :rotation="[0, rotationY, 0]" :scale="[0.0001, 0.0001, 0.0001]">
    <!-- القاعدة -->
    <TresMesh :position="[0, 0.06, 0]" receive-shadow>
      <TresCylinderGeometry :args="[1.9, 2.1, 0.12, 32]" />
      <TresMeshStandardMaterial color="#fff4e0" :roughness="0.85" />
    </TresMesh>

    <!-- الحلقة الكبيرة -->
    <TresMesh :position="[0, 1.9, 0]" cast-shadow>
      <TresTorusGeometry :args="[1.5, 0.14, 16, 48]" />
      <TresMeshStandardMaterial :color="color" :emissive="color" :emissive-intensity="0.5" :roughness="0.4" />
    </TresMesh>

    <!-- حلقة بتلف -->
    <TresMesh ref="ringRef" :position="[0, 1.9, 0]">
      <TresTorusGeometry :args="[1.2, 0.05, 8, 48]" />
      <TresMeshBasicMaterial color="#fff7c2" />
    </TresMesh>

    <!-- قرص النور -->
    <TresMesh ref="discRef" :position="[0, 1.9, 0]">
      <TresCircleGeometry :args="[1.4, 40]" />
      <TresMeshBasicMaterial
        :color="color"
        transparent
        :opacity="0.3"
        :side="DoubleSide"
        :depth-write="false"
        :blending="AdditiveBlending"
      />
    </TresMesh>

    <!-- قلب فوق البوابة -->
    <TresMesh ref="heartRef" :position="[0, 3.9, 0]" :scale="[0.55, 0.55, 0.55]" :geometry="heartGeo">
      <TresMeshStandardMaterial color="#ff7aa8" emissive="#ff7aa8" :emissive-intensity="0.5" :roughness="0.35" />
    </TresMesh>

    <TresPointLight ref="lightRef" :position="[0, 1.9, 0.8]" :color="color" :intensity="8" :distance="7" :decay="2" />

    <!-- حلقة نور على الأرض -->
    <TresMesh :position="[0, 0.03, 0]" :rotation="[-Math.PI / 2, 0, 0]">
      <TresRingGeometry :args="[1.7, 2.2, 48]" />
      <TresMeshBasicMaterial
        :color="color"
        transparent
        :opacity="0.3"
        :depth-write="false"
        :blending="AdditiveBlending"
      />
    </TresMesh>
  </TresGroup>
</template>