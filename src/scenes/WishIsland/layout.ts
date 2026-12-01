import { mulberry32 } from '@/game/engine/random'
import type { CircleCollider } from '@/game/engine/collision'

export type Vec3 = [number, number, number]

export const ISLAND_RADIUS = 16
export const BOUNDS_RADIUS = 15
export const WISH_START: Vec3 = [0, 0, 12]
export const BACK_PORTAL_POS: Vec3 = [0, 0, 14.2]
export const NEXT_PORTAL_POS: Vec3 = [-13.6, 0, 0]
export const TREE = { x: 0, z: -2, radius: 1.4 }

// 3 فوانيس
export const LANTERN_SPOTS: Vec3[] = [
  [-8, 0, -5],
  [0, 0, -10.5],
  [8, 0, -5],
]

// 8 شرارات طايرة
export const FIREFLY_SPOTS = [
  [-11, 1.2, 3],
  [-9, 1.1, 10],
  [-3.5, 1.3, 7],
  [4.5, 1.2, 10],
  [12, 1.2, -3],
  [8, 1.1, -10.5],
  [-12, 1.3, -5],
  [4, 1.2, -13],
].map((p, i) => ({ id: `fly-${i + 1}`, position: p as Vec3 }))

// لغز النجوم: مذبح + 4 دواير حواليه
export const ALTAR = { x: 10.5, z: 4 }
export const PADS = [
  { x: ALTAR.x - 3.2, z: ALTAR.z, color: '#ff9ec4' },
  { x: ALTAR.x, z: ALTAR.z - 3.2, color: '#b79be6' },
  { x: ALTAR.x + 3.2, z: ALTAR.z, color: '#ffd98a' },
  { x: ALTAR.x, z: ALTAR.z + 3.2, color: '#9fd8c4' },
]

// الخمس نجوم
export const wishStars = [
  { id: 'star-1', position: [6, 1.3, 7] as Vec3, flee: false },
  { id: 'star-2', position: [0, 1.5, -6.2] as Vec3, flee: false },
  { id: 'star-3', position: [-4.5, 1.3, 3.5] as Vec3, flee: false },
  { id: 'star-4', position: [-9, 1.3, -8] as Vec3, flee: true },
  { id: 'star-5', position: [ALTAR.x, 1.3, ALTAR.z + 1.8] as Vec3, flee: false },
]

// ---- الديكور (أماكن ممنوعة عشان مفيش حاجة تتحط فوق التحديات) ----
const rand = mulberry32(777)
const range = (a: number, b: number) => a + rand() * (b - a)
function pick<T>(arr: T[]): T {
  return arr[Math.floor(rand() * arr.length)]
}

interface Blocker {
  x: number
  z: number
  r: number
}
const blockers: Blocker[] = [
  { x: WISH_START[0], z: WISH_START[2], r: 2.5 },
  { x: BACK_PORTAL_POS[0], z: BACK_PORTAL_POS[2], r: 3 },
  { x: NEXT_PORTAL_POS[0], z: NEXT_PORTAL_POS[2], r: 3 },
  { x: TREE.x, z: TREE.z, r: 2.6 },
  { x: ALTAR.x, z: ALTAR.z, r: 4.8 },
  { x: 0, z: 9, r: 2 },
  { x: 0, z: 6, r: 2 },
  { x: 0, z: 3, r: 2 },
  ...LANTERN_SPOTS.map((p) => ({ x: p[0], z: p[2], r: 1.8 })),
  ...wishStars.map((s) => ({ x: s.position[0], z: s.position[2], r: 2 })),
  ...FIREFLY_SPOTS.map((f) => ({ x: f.position[0], z: f.position[2], r: 1.2 })),
]

function place(minR: number, maxR: number, radius: number, solid: boolean) {
  for (let t = 0; t < 80; t++) {
    const a = rand() * Math.PI * 2
    const r = range(minR, maxR)
    const x = Math.cos(a) * r
    const z = Math.sin(a) * r
    if (blockers.every((b) => Math.hypot(b.x - x, b.z - z) > b.r + radius)) {
      if (solid) blockers.push({ x, z, r: radius + 0.5 })
      return { x, z }
    }
  }
  return null
}

function scatter<T>(
  count: number,
  minR: number,
  maxR: number,
  radius: number,
  solid: boolean,
  build: (x: number, z: number) => T,
): T[] {
  const out: T[] = []
  for (let i = 0; i < count; i++) {
    const p = place(minR, maxR, radius, solid)
    if (p) out.push(build(p.x, p.z))
  }
  return out
}

const crystalColors = ['#b79be6', '#ff9ec4', '#9fd8ff', '#d8c4f5']
export const crystals = scatter(14, 5, 14, 0.55, true, (x, z) => ({
  position: [x, 0, z] as Vec3,
  scale: range(0.8, 1.6),
  rotationY: range(0, Math.PI * 2),
  color: pick(crystalColors),
}))

export const blossoms = scatter(40, 3, 14.5, 0.3, false, (x, z) => ({
  position: [x, 0, z] as Vec3,
  scale: range(0.8, 1.4),
}))

export const wishColliders: CircleCollider[] = [
  { x: TREE.x, z: TREE.z, radius: TREE.radius },
  { x: ALTAR.x, z: ALTAR.z, radius: 0.9 },
  ...LANTERN_SPOTS.map((p) => ({ x: p[0], z: p[2], radius: 0.4 })),
  ...crystals.map((c) => ({ x: c.position[0], z: c.position[2], radius: 0.55 * c.scale })),
]