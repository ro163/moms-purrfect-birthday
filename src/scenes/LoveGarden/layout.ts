import { mulberry32 } from '@/game/engine/random'
import type { CircleCollider } from '@/game/engine/collision'

export type Vec3 = [number, number, number]

export const GARDEN_RADIUS = 17
export const GARDEN_START: Vec3 = [0, 0, 11.5]
export const PORTAL_POS: Vec3 = [0, 0, 14.8]
export const NEXT_PORTAL_POS: Vec3 = [15.4, 0, 0]
export const POND = { x: 0, z: -1, scale: 5, radius: 2.5 }

const deg = (d: number) => (d * Math.PI) / 180

// 5 قلوب موزعة على الحديقة (كل واحد في "قطاع")
const heartRadii = [9.5, 12.5, 8.5, 13, 10.5]
export const heartSpots = heartRadii.map((r, i) => {
  const a = deg(50 + i * 72)
  return { id: `heart-${i + 1}`, index: i, position: [Math.cos(a) * r, 1.05, Math.sin(a) * r] as Vec3 }
})

const rand = mulberry32(2718)
const range = (a: number, b: number) => a + rand() * (b - a)
function pick<T>(arr: T[]): T {
  return arr[Math.floor(rand() * arr.length)]
}

const giantColors = ['#f4a6c6', '#f9c6d9', '#d8c4f5', '#ffb3c7']
const roseColors = ['#f4a6c6', '#ff8fb8', '#f9c6d9', '#ffffff', '#d8c4f5']
const flowerColors = ['#f9c6d9', '#f4a6c6', '#fff4e0', '#d8c4f5', '#ffb3c7', '#ffd98a']
const topiaryColors = ['#f4a6c6', '#d8c4f5', '#f9c6d9']

// أماكن ممنوع حد يتحط فيها (البركة، البوابة، نقطة البداية، القلوب، والممر)
interface Blocker {
  x: number
  z: number
  r: number
}
const blockers: Blocker[] = [
  { x: POND.x, z: POND.z, r: POND.radius + 0.4 },
  { x: PORTAL_POS[0], z: PORTAL_POS[2], r: 3 },
  { x: NEXT_PORTAL_POS[0], z: NEXT_PORTAL_POS[2], r: 3 },
  { x: GARDEN_START[0], z: GARDEN_START[2], r: 2.5 },
  { x: 0, z: 8, r: 2 },
  { x: 0, z: 5, r: 2 },
  ...heartSpots.map((h) => ({ x: h.position[0], z: h.position[2], r: 2.4 })),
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

// ---- الأشياء الصلبة (رونا مش بتعدي منها) ----
export const giantFlowers = scatter(8, 12.5, 16, 0.6, true, (x, z) => ({
  position: [x, 0, z] as Vec3,
  scale: range(0.9, 1.4),
  color: pick(giantColors),
}))

export const roseBushes = scatter(9, 5, 15, 0.9, true, (x, z) => ({
  position: [x, 0, z] as Vec3,
  scale: range(0.85, 1.2),
  roses: Array.from({ length: 7 }, () => {
    const th = rand() * Math.PI * 2
    const ph = range(0.2, 1.25)
    return {
      position: [
        Math.sin(ph) * Math.cos(th) * 0.85,
        0.55 + Math.cos(ph) * 0.62,
        Math.sin(ph) * Math.sin(th) * 0.85,
      ] as Vec3,
      color: pick(roseColors),
    }
  }),
}))

export const topiaries = scatter(5, 5, 14, 0.7, true, (x, z) => ({
  position: [x, 0, z] as Vec3,
  rotationY: range(0, Math.PI * 2),
  color: pick(topiaryColors),
}))

// ---- الورد اللي بيتفتح (مش صلب) ----
export const bloomFlowers = scatter(90, 3.2, 16.5, 0.35, false, (x, z) => {
  let best = 0
  let bestDist = Infinity
  heartSpots.forEach((h, i) => {
    const d = Math.hypot(h.position[0] - x, h.position[2] - z)
    if (d < bestDist) {
      bestDist = d
      best = i
    }
  })
  return {
    position: [x, 0, z] as Vec3,
    scale: range(0.8, 1.5),
    color: pick(flowerColors),
    sector: best, // بيتفتح لما القلب اللي في قطاعه يتجمع
    delay: bestDist / 9, // موجة بتنتشر من القلب
    phase: range(0, Math.PI * 2),
  }
})

export const gardenColliders: CircleCollider[] = [
  { x: POND.x, z: POND.z, radius: POND.radius },
  ...giantFlowers.map((g) => ({ x: g.position[0], z: g.position[2], radius: 0.5 })),
  ...roseBushes.map((b) => ({ x: b.position[0], z: b.position[2], radius: 0.9 * b.scale })),
  ...topiaries.map((t) => ({ x: t.position[0], z: t.position[2], radius: 0.6 })),
]