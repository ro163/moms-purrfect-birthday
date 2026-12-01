import { ExtrudeGeometry, Shape, ShapeGeometry } from 'three'

function heartShape(): Shape {
  const s = new Shape()
  s.moveTo(0.25, 0.25)
  s.bezierCurveTo(0.25, 0.25, 0.2, 0, 0, 0)
  s.bezierCurveTo(-0.3, 0, -0.3, 0.35, -0.3, 0.35)
  s.bezierCurveTo(-0.3, 0.55, -0.1, 0.77, 0.25, 0.95)
  s.bezierCurveTo(0.6, 0.77, 0.8, 0.55, 0.8, 0.35)
  s.bezierCurveTo(0.8, 0.35, 0.8, 0, 0.5, 0)
  s.bezierCurveTo(0.35, 0, 0.25, 0.25, 0.25, 0.25)
  return s
}

// قلب 3D ليه سُمك وحواف مدوّرة
export function createHeartGeometry(depth = 0.2): ExtrudeGeometry {
  const g = new ExtrudeGeometry(heartShape(), {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.07,
    bevelSize: 0.06,
    bevelSegments: 4,
    curveSegments: 24,
  })
  g.center()
  return g
}

// قلب مسطّح (للبركة)
export function createFlatHeartGeometry(): ShapeGeometry {
  const g = new ShapeGeometry(heartShape(), 32)
  g.center()
  return g
}