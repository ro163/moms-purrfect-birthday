import type { Component } from 'vue'
import type { LevelId } from '@/stores/level'

// كل مستوى بيتحمّل لوحده. نفس الدوال بتتستخدم للتحميل المسبق قبل الانتقال
export const sceneLoaders: Record<LevelId, () => Promise<{ default: Component }>> = {
  village: () => import('@/scenes/Village/VillageScene.vue'),
  'love-garden': () => import('@/scenes/LoveGarden/GardenScene.vue'),
  'memory-house': () => import('@/scenes/MemoryHouse/HouseScene.vue'),
  'wish-island': () => import('@/scenes/WishIsland/WishScene.vue'),
  'birthday-castle': () => import('@/scenes/BirthdayCastle/CastleScene.vue'),
}