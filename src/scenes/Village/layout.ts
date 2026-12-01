import { mulberry32 } from '@/game/engine/random'
import { palette } from '@/game/config/palette'

export type Vec3 = [number, number, number]

const rand = mulberry32(2024)
const range = (min: number, max: number) => min + rand() * (max - min)

function farFrom(x: number, z: number, list: { position: Vec3 }[], minDist: number) {
  return list.every((o) => Math.hypot(o.position[0] - x, o.position[2] - z) > minDist)
}

// 5 بيوت حوالين الميدان، وشها ناحية النص
const houseColors = [palette.pink, palette.lavender, palette.babyPink, palette.softPurple, palette.pink]
export const houses = Array.from({ length: 5 }, (_, i) => {
  const angle = (i / 5) * Math.PI * 2 + 0.4
  const x = Math.cos(angle) * 9
  const z = Math.sin(angle) * 9
  return {
    position: [x, 0, z] as Vec3,
    rotationY: Math.atan2(-x, -z),
    color: houseColors[i],
  }
})

// أشجار على الأطراف
const treeTints = ['#f9c6d9', '#f4a6c6', '#fbd5e6', '#e9c9f5']
export const trees: { position: Vec3; scale: number; tint: string }[] = []
for (let i = 0; i < 80 && trees.length < 14; i++) {
  const a = rand() * Math.PI * 2
  const r = range(12, 15.5)
  const x = Math.cos(a) * r
  const z = Math.sin(a) * r
  if (!farFrom(x, z, houses, 4.5) || !farFrom(x, z, trees, 3)) continue
  trees.push({
    position: [x, 0, z],
    scale: range(0.85, 1.25),
    tint: treeTints[Math.floor(rand() * treeTints.length)],
  })
}

// ورد مبعثر (برّه الميدان وبعيد عن البيوت)
const flowerColors = [palette.pink, palette.white, palette.lavender, '#ffd98a', palette.softPurple]
export const flowers: { position: Vec3; scale: number; color: string }[] = []
for (let i = 0; i < 300 && flowers.length < 70; i++) {
  const a = rand() * Math.PI * 2
  const r = range(4.8, 15.5)
  const x = Math.cos(a) * r
  const z = Math.sin(a) * r
  if (!farFrom(x, z, houses, 3)) continue
  flowers.push({
    position: [x, 0, z],
    scale: range(0.8, 1.4),
    color: flowerColors[Math.floor(rand() * flowerColors.length)],
  })
}