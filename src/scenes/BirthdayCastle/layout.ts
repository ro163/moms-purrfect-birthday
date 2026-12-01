import { mulberry32 } from '@/game/engine/random'
import type { CircleCollider } from '@/game/engine/collision'

export type Vec3 = [number, number, number]

export const ROOM = { w: 26, d: 26, h: 11 }
export const CASTLE_RADIUS = 11.2
export const CASTLE_START: Vec3 = [0, 0, 9.2]
export const EXIT_POS: Vec3 = [0, 0, 11.7]

export const CAKE = { x: 0, z: -7 }
export const BOX = { x: 2.9, z: -5.4 }

// 5 شموع شكر
export const CANDLE_SPOTS: Vec3[] = [
  [-9, 0, -5.5],
  [-7, 0, 1],
  [0, 0, 3],
  [7, 0, 1],
  [9, 0, -5.5],
]

// 8 أعمدة على الجانبين
export const COLUMNS: Vec3[] = [-9, -3, 3, 9].flatMap((z) => [
  [-10.9, 0, z] as Vec3,
  [10.9, 0, z] as Vec3,
])

export const castleColliders: CircleCollider[] = [
  { x: CAKE.x, z: CAKE.z, radius: 1.45 },
  ...CANDLE_SPOTS.map((p) => ({ x: p[0], z: p[2], radius: 0.35 })),
  ...COLUMNS.map((p) => ({ x: p[0], z: p[2], radius: 0.6 })),
]
// الهدية بتبقى عائق بس لما تظهر
export const boxCollider: CircleCollider = { x: BOX.x, z: BOX.z, radius: 1.0 }

// ---- رايات ----
const flagColors = ['#f4a6c6', '#d8c4f5', '#ffd98a', '#9fd8c4', '#fff4e0', '#ff8fb8']
function strand(count: number, z: number, y: number, sag: number, x0: number, x1: number) {
  return Array.from({ length: count }, (_, i) => {
    const t = i / (count - 1)
    const u = t * 2 - 1
    return {
      position: [x0 + (x1 - x0) * t, y - sag * (1 - u * u), z] as Vec3,
      color: flagColors[i % flagColors.length],
    }
  })
}
export const bunting = [
  ...strand(22, -12.5, 10.2, 0.9, -12.4, 12.4),
  ...strand(24, -3, 9.4, 1.3, -12.4, 12.4),
]

// ---- بالونات ----
const rand = mulberry32(909)
const range = (a: number, b: number) => a + rand() * (b - a)
const balloonColors = ['#f4a6c6', '#d8c4f5', '#ffd98a', '#9fd8c4', '#ff8fb8', '#fff4e0', '#9b7bd4']

export const balloons = Array.from({ length: 30 }, (_, i) => {
  const a = rand() * Math.PI * 2
  const r = range(4.5, 10.8)
  return {
    x: Math.cos(a) * r,
    z: Math.sin(a) * r,
    y: range(2.8, 6.2),
    s: range(0.55, 0.8),
    color: balloonColors[i % balloonColors.length],
    phase: range(0, Math.PI * 2),
  }
})
  .filter((b) => Math.hypot(b.x - CAKE.x, b.z - CAKE.z) > 3.6 && Math.hypot(b.x, b.z - 9) > 2.5)
  .slice(0, 20)