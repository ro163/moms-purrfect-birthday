import { ExtrudeGeometry, Shape } from 'three'

// نجمة خماسية 3D بحواف مدوّرة شوية
export function createStarGeometry(depth = 0.16): ExtrudeGeometry {
  const s = new Shape()
  const outer = 0.5
  const inner = 0.23
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outer : inner
    const a = Math.PI / 2 + (i * Math.PI) / 5
    const x = Math.cos(a) * r
    const y = Math.sin(a) * r
    if (i === 0) s.moveTo(x, y)
    else s.lineTo(x, y)
  }
  s.closePath()
  const g = new ExtrudeGeometry(s, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.04,
    bevelSegments: 3,
  })
  g.center()
  return g
}