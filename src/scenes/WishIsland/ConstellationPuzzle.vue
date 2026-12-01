<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import { useRenderLoop } from '@tresjs/core'
import { AdditiveBlending, DoubleSide } from 'three'
import { content } from '@/data/content'
import { playerState } from '@/game/engine/playerState'
import { useUiStore } from '@/stores/ui'
import { useWishStore } from '@/stores/wish'
import Interactable from '@/scenes/shared/Interactable.vue'
import { ALTAR, PADS } from './layout'
import { playSfx } from '@/game/audio/engine'

type State = 'idle' | 'showing' | 'input' | 'done'

const wish = useWishStore()
const ui = useUiStore()

const state = ref<State>(wish.puzzleSolved ? 'done' : 'idle')
const lit = ref(-1) // أي دايرة منوّرة دلوقتي

let seq: number[] = []
let pos = 0
const inside = PADS.map(() => false)
const timers: number[] = []
const later = (fn: () => void, ms: number) => {
  timers.push(window.setTimeout(fn, ms))
}

function newSequence() {
  seq = []
  for (let i = 0; i < 4; i++) {
    let n = Math.floor(Math.random() * PADS.length)
    if (i > 0 && n === seq[i - 1]) n = (n + 1) % PADS.length // نتجنب التكرار المتتالي
    seq.push(n)
  }
}

function show() {
  state.value = 'showing'
  pos = 0
  ui.showToast(content.wish.puzzle.watch, 1500)
  let t = 1200
  seq.forEach((idx) => {
        later(() => {
      lit.value = idx
      playSfx('pad', idx)
    }, t)
    later(() => (lit.value = -1), t + 600)
    t += 950
  })
  later(() => {
    state.value = 'input'
    ui.showToast(content.wish.puzzle.yourTurn, 1800)
  }, t)
}

function onAltar() {
  if (state.value === 'idle') {
    newSequence()
    show()
  } else if (state.value === 'input') {
    show() // نفس الترتيب تاني
  }
}

function step(i: number) {
    playSfx('pad', i)
  lit.value = i
  later(() => {
    if (lit.value === i) lit.value = -1
  }, 350)

  if (i === seq[pos]) {
    pos++
    if (pos >= seq.length) {
      state.value = 'done'
      ui.showToast(content.wish.puzzle.solved, 2200)
      wish.solvePuzzle()
    }
  } else {
    state.value = 'showing' // نقفل الإدخال لحد ما نعيد الترتيب
    ui.showToast(content.wish.puzzle.wrong, 1400)
    later(show, 1500)
  }
}

const { onLoop } = useRenderLoop()
onLoop(() => {
  PADS.forEach((p, i) => {
    const now = Math.hypot(playerState.x - p.x, playerState.z - p.z) < 1.05
    if (now && !inside[i] && state.value === 'input') step(i)
    inside[i] = now
  })
})

onBeforeUnmount(() => timers.forEach((t) => window.clearTimeout(t)))
</script>

<template>
  <TresGroup>
    <!-- المذبح -->
    <TresGroup :position="[ALTAR.x, 0, ALTAR.z]">
      <TresMesh :position="[0, 0.4, 0]" cast-shadow>
        <TresCylinderGeometry :args="[0.6, 0.8, 0.8, 8]" />
        <TresMeshStandardMaterial color="#c9b6f2" :roughness="0.8" />
      </TresMesh>
      <TresMesh :position="[0, 1.2, 0]" :scale="[0.45, 0.7, 0.45]">
        <TresOctahedronGeometry :args="[0.6, 0]" />
        <TresMeshStandardMaterial
          color="#ffe27a"
          emissive="#ffd23f"
          :emissive-intensity="state === 'done' ? 1.5 : 0.6"
          :roughness="0.2"
        />
      </TresMesh>
    </TresGroup>

    <Interactable
      id="wish-altar"
      :x="ALTAR.x"
      :z="ALTAR.z"
      :radius="2.2"
      :prompt="content.wish.puzzle.prompt"
      :enabled="state === 'idle' || state === 'input'"
      @interact="onAltar"
    />

    <!-- الدواير -->
    <TresGroup v-for="(p, i) in PADS" :key="i" :position="[p.x, 0, p.z]">
      <TresMesh :position="[0, 0.08, 0]" receive-shadow>
        <TresCylinderGeometry :args="[0.95, 1.05, 0.16, 28]" />
        <TresMeshStandardMaterial
          :color="p.color"
          :emissive="p.color"
          :emissive-intensity="lit === i ? 1.8 : state === 'done' ? 1.0 : 0.25"
          :roughness="0.4"
        />
      </TresMesh>
      <TresMesh v-if="lit === i || state === 'done'" :position="[0, 2.2, 0]">
        <TresCylinderGeometry :args="[0.5, 0.9, 4.4, 18, 1, true]" />
        <TresMeshBasicMaterial
          :color="p.color"
          transparent
          :opacity="0.28"
          :depth-write="false"
          :side="DoubleSide"
          :blending="AdditiveBlending"
        />
      </TresMesh>
    </TresGroup>
  </TresGroup>
</template>