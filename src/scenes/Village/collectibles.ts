import { mulberry32 } from '@/game/engine/random'
import { villageColliders } from './colliders'
import type { Vec3 } from './layout'

const COUNT = 5
const HEIGHT = 0.9
const COLORS = ['#f4a6c6', '#c9b6f2', '#ffd98a', '#9fd8c4', '#f9c6d9']

const rand = mulberry32(7)

function isClear(x: number, z: number, taken: Vec3[]) {
  const r = Math.hypot(x, z)
  if (r < 5.8 || r > 14.5) return false // بعيد عن الميدان وجوه الجزيرة
  if (!villageColliders.every((c) => Math.hypot(c.x - x, c.z - z) > c.radius + 1.4)) return false
  return taken.every((p) => Math.hypot(p[0] - x, p[2] - z) > 4)
}

const positions: Vec3[] = []
for (let i = 0; i < COUNT; i++) {
  let candidate: Vec3 = [0, HEIGHT, 0]
  for (let attempt = 0; attempt < 120; attempt++) {
    // كل كورة في قطاع من الدايرة عشان يتوزعوا على القرية كلها
    const angle = (i / COUNT) * Math.PI * 2 + (rand() - 0.5) * 0.9
    const radius = 6 + rand() * 8
    candidate = [Math.cos(angle) * radius, HEIGHT, Math.sin(angle) * radius]
    if (isClear(candidate[0], candidate[2], positions)) break
  }
  positions.push(candidate)
}

export const collectibleSpots = positions.map((position, i) => ({
  id: `yarn-${i + 1}`,
  position,
  color: COLORS[i % COLORS.length],
}))