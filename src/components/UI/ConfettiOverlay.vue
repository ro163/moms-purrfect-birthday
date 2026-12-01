<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useFxStore } from '@/stores/fx'

interface Piece {
  x: number
  y: number
  vx: number
  vy: number
  rot: number
  vr: number
  w: number
  h: number
  color: string
  shape: number
  life: number
  max: number
}

const fx = useFxStore()
const canvasRef = ref<HTMLCanvasElement | null>(null)

const COLORS = ['#f4a6c6', '#ff8fb8', '#d8c4f5', '#9b7bd4', '#ffd98a', '#fff4e0', '#9fd8c4', '#ffffff']
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

let pieces: Piece[] = []
let raf = 0
let last = 0
let W = 0
let H = 0
let dpr = 1

function resize() {
  const c = canvasRef.value
  if (!c) return
  dpr = Math.min(window.devicePixelRatio || 1, 2)
  W = window.innerWidth
  H = window.innerHeight
  c.width = W * dpr
  c.height = H * dpr
  c.style.width = W + 'px'
  c.style.height = H + 'px'
}

function spawn(power: number) {
  const scale = H / 900
  const n = Math.round(120 * power * (reduced ? 0.4 : 1))
  for (let i = 0; i < n; i++) {
    const cannon = i % 3 !== 2
    let x: number, y: number, vx: number, vy: number
    if (cannon) {
      const left = i % 2 === 0
      x = left ? W * 0.04 : W * 0.96
      y = H * 1.02
      const a = ((left ? -62 : -118) + (Math.random() - 0.5) * 36) * (Math.PI / 180)
      const s = (650 + Math.random() * 750) * scale
      vx = Math.cos(a) * s
      vy = Math.sin(a) * s
    } else {
      x = Math.random() * W
      y = -20 - Math.random() * H * 0.3
      vx = (Math.random() - 0.5) * 120
      vy = 60 + Math.random() * 140
    }
    pieces.push({
      x,
      y,
      vx,
      vy,
      rot: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 12,
      w: 8 + Math.random() * 8,
      h: 5 + Math.random() * 7,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      shape: Math.floor(Math.random() * 3),
      life: 0,
      max: 4 + Math.random() * 2.5,
    })
  }
  if (!raf) {
    last = performance.now()
    raf = requestAnimationFrame(tick)
  }
}

function drawHeart(ctx: CanvasRenderingContext2D, s: number) {
  ctx.beginPath()
  ctx.moveTo(0, s * 0.35)
  ctx.bezierCurveTo(-s, -s * 0.3, -s * 0.5, -s, 0, -s * 0.4)
  ctx.bezierCurveTo(s * 0.5, -s, s, -s * 0.3, 0, s * 0.35)
  ctx.fill()
}

function tick(now: number) {
  const c = canvasRef.value
  const ctx = c?.getContext('2d')
  if (!c || !ctx) {
    raf = 0
    return
  }
  const dt = Math.min((now - last) / 1000, 0.05)
  last = now
  const scale = H / 900
  const gravity = 900 * scale
  const maxFall = 380 * scale

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.clearRect(0, 0, W, H)

  pieces = pieces.filter((p) => {
    p.life += dt
    p.vy = Math.min(p.vy + gravity * dt, maxFall)
    p.vx *= Math.pow(0.985, dt * 60)
    p.x += p.vx * dt
    p.y += p.vy * dt
    p.rot += p.vr * dt
    if (p.life > p.max || p.y > H + 40) return false

    ctx.save()
    ctx.globalAlpha = Math.min(1, (p.max - p.life) / 0.8)
    ctx.translate(p.x, p.y)
    ctx.rotate(p.rot)
    ctx.fillStyle = p.color
    if (p.shape === 0) ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h)
    else if (p.shape === 1) {
      ctx.beginPath()
      ctx.arc(0, 0, p.h * 0.6, 0, Math.PI * 2)
      ctx.fill()
    } else drawHeart(ctx, p.w * 0.7)
    ctx.restore()
    return true
  })

  raf = pieces.length > 0 ? requestAnimationFrame(tick) : 0
}

watch(
  () => fx.burstId,
  () => spawn(fx.burstPower),
)

onMounted(() => {
  resize()
  window.addEventListener('resize', resize)
})
onBeforeUnmount(() => {
  window.removeEventListener('resize', resize)
  cancelAnimationFrame(raf)
})
</script>

<template>
  <canvas ref="canvasRef" class="confetti" aria-hidden="true"></canvas>
</template>

<style scoped>
.confetti {
  position: fixed;
  inset: 0;
  z-index: 70;
  pointer-events: none;
}
</style>