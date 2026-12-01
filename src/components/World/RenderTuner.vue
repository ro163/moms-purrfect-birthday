<script setup lang="ts">
import { useRenderLoop, useTresContext } from '@tresjs/core'
import type { DirectionalLight, Scene, WebGLRenderer } from 'three'
import { content } from '@/data/content'
import { qualityLevel, qualitySettings } from '@/game/config/quality'
import { usePerfStore } from '@/stores/perf'
import { useUiStore } from '@/stores/ui'

const perf = usePerfStore()
const ui = useUiStore()
const tres = useTresContext() as unknown as { renderer?: unknown; scene?: unknown }

// بنتعامل مع الـ ref وغير الـ ref عشان الكود يفضل شغال لو النسخة اتغيّرت
function unwrap<T>(x: unknown): T | null {
  const v = (x as { value?: unknown } | undefined)?.value ?? x
  return (v as T) ?? null
}
function getRenderer(): WebGLRenderer | null {
  const v = unwrap<{ instance?: unknown }>(tres.renderer)
  const inst = (v?.instance ?? v) as WebGLRenderer | null
  return inst && typeof inst.info === 'object' ? inst : null
}
function getScene(): Scene | null {
  const s = unwrap<Scene>(tres.scene)
  return s && typeof s.traverse === 'function' ? s : null
}

let tick = 0
let tuned = false
let frames = 0
let acc = 0
let slowSeconds = 0
let warned = false

const { onLoop } = useRenderLoop()
onLoop(({ delta, elapsed }) => {
  tick++

  // نضبط حجم خريطة الظل حسب الجودة (مرة واحدة بعد ما المشهد يتجهّز)
  if (!tuned && tick > 5) {
    tuned = true
    const size = qualitySettings.shadowMap
    getScene()?.traverse((o) => {
      const l = o as DirectionalLight
      if (l.isDirectionalLight && l.castShadow && l.shadow.mapSize.x !== size) {
        l.shadow.mapSize.set(size, size)
        l.shadow.map?.dispose()
        l.shadow.map = null
      }
    })
  }

  // قياس السرعة (كل ثانية)
  if (document.hidden) {
    frames = 0
    acc = 0
    return
  }
  frames++
  acc += delta
  if (acc < 1) return
  const fps = Math.round(frames / acc)
  frames = 0
  acc = 0
  perf.fps = fps

  const r = getRenderer()
  if (r) {
    perf.calls = r.info.render.calls
    perf.triangles = r.info.render.triangles
    perf.textures = r.info.memory.textures
    perf.geometries = r.info.memory.geometries
  }

  // لو بطيء 6 ثواني ورا بعض (بنتجاهل أول 5 ثواني عشان التحميل) نقترح تقليل الجودة
  if (elapsed > 5 && fps < 24) slowSeconds++
  else slowSeconds = 0
  if (!warned && qualityLevel !== 'low' && slowSeconds >= 6) {
    warned = true
    ui.showToast(content.perf.slowHint, 6000)
  }
})
</script>

<template>
  <span />
</template>