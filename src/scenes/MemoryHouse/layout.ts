import type { CircleCollider } from '@/game/engine/collision'

export type Vec3 = [number, number, number]

export const ROOM = { w: 18, d: 18, h: 7 }
export const HOUSE_RADIUS = 8.3
export const HOUSE_START: Vec3 = [0, 0, 6.5]

export const TABLE_POS = { x: 0, z: -3.2 }
export const ALBUM_POS = { x: -4.6, z: 3.8 }
export const EXIT_POS: Vec3 = [7.2, 0, 4]
export const NEXT_PORTAL_POS: Vec3 = [-7, 0, 1.8]
export const FIREPLACE_POS: Vec3 = [-8.3, 0, -2]
export const SHELF_POS: Vec3 = [8.4, 0, -3.5]
export const CUSHION_POS: Vec3 = [4.4, 0, 1.6]
export const LAMP_POS: Vec3 = [-6.6, 0, 5.8]

export const houseColliders: CircleCollider[] = [
  { x: TABLE_POS.x, z: TABLE_POS.z, radius: 1.25 },
  { x: ALBUM_POS.x, z: ALBUM_POS.z, radius: 0.8 },
  { x: FIREPLACE_POS[0], z: FIREPLACE_POS[2], radius: 1.5 },
  { x: SHELF_POS[0], z: SHELF_POS[2], radius: 1.4 },
  { x: CUSHION_POS[0], z: CUSHION_POS[2], radius: 0.95 },
  { x: LAMP_POS[0], z: LAMP_POS[2], radius: 0.4 },
]

// 6 براويز على الحيطة الخلفية
export const frameSlots: { position: Vec3 }[] = [-6.5, -3.9, -1.3, 1.3, 3.9, 6.5].map((x) => ({
  position: [x, 3.7, -8.88] as Vec3,
}))

// شبابيك (على الحيطة الشمال واليمين)
export const windows: { position: Vec3; rotationY: number }[] = [
  { position: [-8.9, 3.8, 5.6], rotationY: Math.PI / 2 },
  { position: [8.9, 3.8, 0.2], rotationY: -Math.PI / 2 },
]

// زوايا أسفل الحيطان
export const skirting: { position: Vec3; size: Vec3 }[] = [
  { position: [0, 0.18, -8.92], size: [18, 0.36, 0.16] },
  { position: [0, 0.18, 8.92], size: [18, 0.36, 0.16] },
  { position: [-8.92, 0.18, 0], size: [0.16, 0.36, 18] },
  { position: [8.92, 0.18, 0], size: [0.16, 0.36, 18] },
]

// أضواء معلّقة (خيطين)
const lightColors = ['#ffd98a', '#ffb3d9', '#d8c4f5', '#fff4e0']
function strand(count: number, z: number, y: number, sag: number, x0 = -8.6, x1 = 8.6) {
  return Array.from({ length: count }, (_, i) => {
    const t = i / (count - 1)
    const u = t * 2 - 1
    return {
      position: [x0 + (x1 - x0) * t, y - sag * (1 - u * u), z] as Vec3,
      color: lightColors[i % lightColors.length],
    }
  })
}
export const fairyLights = [...strand(16, -8.75, 6.5, 0.8), ...strand(18, 2, 6.5, 0.9, -8.8, 8.8)]