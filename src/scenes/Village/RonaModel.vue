<script setup lang="ts">
import { shallowRef } from 'vue'
import type { Object3D } from 'three'
import { palette } from '@/game/config/palette'

const pivotRef = shallowRef<Object3D | null>(null)
const headRef = shallowRef<Object3D | null>(null)
const tailRef = shallowRef<Object3D | null>(null)
const legFL = shallowRef<Object3D | null>(null)
const legFR = shallowRef<Object3D | null>(null)
const legBL = shallowRef<Object3D | null>(null)
const legBR = shallowRef<Object3D | null>(null)
const eyeL = shallowRef<Object3D | null>(null)
const eyeR = shallowRef<Object3D | null>(null)
const earL = shallowRef<Object3D | null>(null)
const earR = shallowRef<Object3D | null>(null)

const JUMP_DURATION = 0.55
let jumpT = -1

function jump() {
  if (jumpT < 0) jumpT = 0
}

// بتتنادى كل فريم من PlayerController. speed من 0 لـ 1
function animate(delta: number, elapsed: number, speed: number) {
  const pivot = pivotRef.value
  if (!pivot) return

  // الأرجل
  const swing = Math.sin(elapsed * 11) * 0.9 * speed
  if (legFL.value) legFL.value.rotation.x = swing
  if (legBR.value) legBR.value.rotation.x = swing
  if (legFR.value) legFR.value.rotation.x = -swing
  if (legBL.value) legBL.value.rotation.x = -swing

  // نطّة خفيفة وقت المشي + تنفّس وقت الوقوف
  let y = Math.abs(Math.sin(elapsed * 11)) * 0.07 * speed + Math.sin(elapsed * 2.2) * 0.015 * (1 - speed)
  let sx = 1
  let sy = 1

  // النطة
  if (jumpT >= 0) {
    jumpT += delta
    const p = jumpT / JUMP_DURATION
    if (p >= 1) {
      jumpT = -1
    } else {
      const s = Math.sin(p * Math.PI)
      y += s * 0.9
      sy = 1 + 0.18 * s
      sx = 1 - 0.08 * s
    }
  }
  pivot.position.y = y
  pivot.scale.set(sx, sy, sx)

  // الديل
  if (tailRef.value) {
    tailRef.value.rotation.z = Math.sin(elapsed * (3 + speed * 5)) * (0.3 + 0.2 * speed)
    tailRef.value.rotation.x = -0.75 + speed * 0.25
  }

  // الراس
  if (headRef.value) {
    headRef.value.rotation.z = Math.sin(elapsed * 1.3) * 0.05 * (1 - speed)
  }

  // الودان (رعشة صغيرة كل 5 ثواني)
  const tw = elapsed % 5
  const flick = tw < 0.25 ? Math.sin(tw * 40) * 0.15 : 0
  if (earL.value) earL.value.rotation.z = 0.2 + flick
  if (earR.value) earR.value.rotation.z = -0.2 - flick

  // الرمش
  const blink = elapsed % 3.8 < 0.12 ? 0.1 : 1.2
  if (eyeL.value) eyeL.value.scale.y = blink
  if (eyeR.value) eyeR.value.scale.y = blink
}

defineExpose({ animate, jump })
</script>

<template>
  <TresGroup ref="pivotRef">
    <!-- الجسم -->
    <TresMesh :position="[0, 0.62, 0]" :scale="[1, 0.85, 1.3]" cast-shadow>
      <TresSphereGeometry :args="[0.5, 24, 24]" />
      <TresMeshStandardMaterial :color="palette.white" :roughness="0.85" />
    </TresMesh>

    <!-- الراس -->
    <TresGroup ref="headRef" :position="[0, 1.18, 0.6]">
      <TresMesh :scale="[1.15, 1, 1]" cast-shadow>
        <TresSphereGeometry :args="[0.5, 28, 28]" />
        <TresMeshStandardMaterial :color="palette.white" :roughness="0.85" />
      </TresMesh>

      <!-- الودان -->
      <TresGroup ref="earL" :position="[-0.32, 0.37, -0.05]" :rotation="[0.15, 0, 0.2]">
        <TresMesh :position="[0, 0.19, 0]" cast-shadow>
          <TresConeGeometry :args="[0.2, 0.38, 4]" />
          <TresMeshStandardMaterial :color="palette.white" :roughness="0.85" />
        </TresMesh>
        <TresMesh :position="[0, 0.15, 0.05]">
          <TresConeGeometry :args="[0.11, 0.26, 4]" />
          <TresMeshStandardMaterial :color="palette.babyPink" :roughness="0.9" />
        </TresMesh>
      </TresGroup>
      <TresGroup ref="earR" :position="[0.32, 0.37, -0.05]" :rotation="[0.15, 0, -0.2]">
        <TresMesh :position="[0, 0.19, 0]" cast-shadow>
          <TresConeGeometry :args="[0.2, 0.38, 4]" />
          <TresMeshStandardMaterial :color="palette.white" :roughness="0.85" />
        </TresMesh>
        <TresMesh :position="[0, 0.15, 0.05]">
          <TresConeGeometry :args="[0.11, 0.26, 4]" />
          <TresMeshStandardMaterial :color="palette.babyPink" :roughness="0.9" />
        </TresMesh>
      </TresGroup>

      <!-- العيون -->
      <TresMesh ref="eyeL" :position="[-0.21, 0.04, 0.43]" :scale="[1, 1.2, 0.6]">
        <TresSphereGeometry :args="[0.13, 16, 16]" />
        <TresMeshStandardMaterial :color="palette.deepPurple" :roughness="0.3" />
      </TresMesh>
      <TresMesh ref="eyeR" :position="[0.21, 0.04, 0.43]" :scale="[1, 1.2, 0.6]">
        <TresSphereGeometry :args="[0.13, 16, 16]" />
        <TresMeshStandardMaterial :color="palette.deepPurple" :roughness="0.3" />
      </TresMesh>
      <!-- لمعة العيون -->
      <TresMesh :position="[-0.17, 0.1, 0.5]">
        <TresSphereGeometry :args="[0.045, 10, 10]" />
        <TresMeshBasicMaterial color="#ffffff" />
      </TresMesh>
      <TresMesh :position="[0.25, 0.1, 0.5]">
        <TresSphereGeometry :args="[0.045, 10, 10]" />
        <TresMeshBasicMaterial color="#ffffff" />
      </TresMesh>

      <!-- الخدود والمناخير -->
      <TresMesh :position="[-0.36, -0.1, 0.36]" :scale="[1, 0.7, 0.4]">
        <TresSphereGeometry :args="[0.1, 12, 12]" />
        <TresMeshStandardMaterial :color="palette.pink" :roughness="0.9" />
      </TresMesh>
      <TresMesh :position="[0.36, -0.1, 0.36]" :scale="[1, 0.7, 0.4]">
        <TresSphereGeometry :args="[0.1, 12, 12]" />
        <TresMeshStandardMaterial :color="palette.pink" :roughness="0.9" />
      </TresMesh>
      <TresMesh :position="[0, -0.08, 0.49]">
        <TresSphereGeometry :args="[0.05, 10, 10]" />
        <TresMeshStandardMaterial :color="palette.pink" :roughness="0.6" />
      </TresMesh>
    </TresGroup>

    <!-- الأرجل: كل رجل Group من فوق عشان تتأرجح -->
    <TresGroup ref="legFL" :position="[0.26, 0.42, 0.4]">
      <TresMesh :position="[0, -0.21, 0]" cast-shadow>
        <TresCylinderGeometry :args="[0.09, 0.09, 0.42, 10]" />
        <TresMeshStandardMaterial :color="palette.white" :roughness="0.85" />
      </TresMesh>
      <TresMesh :position="[0, -0.42, 0.03]" cast-shadow>
        <TresSphereGeometry :args="[0.11, 12, 12]" />
        <TresMeshStandardMaterial :color="palette.white" :roughness="0.85" />
      </TresMesh>
    </TresGroup>
    <TresGroup ref="legFR" :position="[-0.26, 0.42, 0.4]">
      <TresMesh :position="[0, -0.21, 0]" cast-shadow>
        <TresCylinderGeometry :args="[0.09, 0.09, 0.42, 10]" />
        <TresMeshStandardMaterial :color="palette.white" :roughness="0.85" />
      </TresMesh>
      <TresMesh :position="[0, -0.42, 0.03]" cast-shadow>
        <TresSphereGeometry :args="[0.11, 12, 12]" />
        <TresMeshStandardMaterial :color="palette.white" :roughness="0.85" />
      </TresMesh>
    </TresGroup>
    <TresGroup ref="legBL" :position="[0.26, 0.42, -0.4]">
      <TresMesh :position="[0, -0.21, 0]" cast-shadow>
        <TresCylinderGeometry :args="[0.09, 0.09, 0.42, 10]" />
        <TresMeshStandardMaterial :color="palette.white" :roughness="0.85" />
      </TresMesh>
      <TresMesh :position="[0, -0.42, 0.03]" cast-shadow>
        <TresSphereGeometry :args="[0.11, 12, 12]" />
        <TresMeshStandardMaterial :color="palette.white" :roughness="0.85" />
      </TresMesh>
    </TresGroup>
    <TresGroup ref="legBR" :position="[-0.26, 0.42, -0.4]">
      <TresMesh :position="[0, -0.21, 0]" cast-shadow>
        <TresCylinderGeometry :args="[0.09, 0.09, 0.42, 10]" />
        <TresMeshStandardMaterial :color="palette.white" :roughness="0.85" />
      </TresMesh>
      <TresMesh :position="[0, -0.42, 0.03]" cast-shadow>
        <TresSphereGeometry :args="[0.11, 12, 12]" />
        <TresMeshStandardMaterial :color="palette.white" :roughness="0.85" />
      </TresMesh>
    </TresGroup>

    <!-- الديل -->
    <TresGroup ref="tailRef" :position="[0, 0.7, -0.62]" :rotation="[-0.75, 0, 0]">
      <TresMesh :position="[0, 0.38, 0]" cast-shadow>
        <TresCapsuleGeometry :args="[0.09, 0.62, 4, 10]" />
        <TresMeshStandardMaterial :color="palette.white" :roughness="0.85" />
      </TresMesh>
    </TresGroup>
  </TresGroup>
</template>