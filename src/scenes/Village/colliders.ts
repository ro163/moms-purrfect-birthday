import type { CircleCollider } from '@/game/engine/collision'
import { houses, trees } from './layout'

export const VILLAGE_RADIUS = 17

// مكان الصندوق السحري في الميدان
export const CHEST_POS = { x: 0, z: -1.5 }

export const villageColliders: CircleCollider[] = [
  ...houses.map((h) => ({ x: h.position[0], z: h.position[2], radius: 2.3 })),
  ...trees.map((t) => ({ x: t.position[0], z: t.position[2], radius: 0.5 * t.scale })),
]

// بيتضاف بس لما الصندوق يظهر
export const chestCollider: CircleCollider = { x: CHEST_POS.x, z: CHEST_POS.z, radius: 0.95 }