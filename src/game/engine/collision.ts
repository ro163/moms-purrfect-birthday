export interface CircleCollider {
  x: number
  z: number
  radius: number
}

export interface Point2 {
  x: number
  z: number
}

// لو اللاعب دخل في دايرة، ندفعه برّه
export function resolveCircleCollisions(pos: Point2, radius: number, colliders: CircleCollider[]) {
  for (const c of colliders) {
    const dx = pos.x - c.x
    const dz = pos.z - c.z
    const dist = Math.hypot(dx, dz)
    const min = radius + c.radius
    if (dist < min && dist > 0.0001) {
      const push = (min - dist) / dist
      pos.x += dx * push
      pos.z += dz * push
    }
  }
}

// نمنعه يخرج برّه حدود الجزيرة
export function clampToDisk(pos: Point2, maxRadius: number) {
  const dist = Math.hypot(pos.x, pos.z)
  if (dist > maxRadius) {
    pos.x = (pos.x / dist) * maxRadius
    pos.z = (pos.z / dist) * maxRadius
  }
}