import { computed } from 'vue'
import { content } from '@/data/content'
import { useGameStore } from '@/stores/game'
import { useGardenStore } from '@/stores/garden'
import type { LevelId } from '@/stores/level'
import { useMemoryStore } from '@/stores/memory'
import { useWishStore } from '@/stores/wish'

export interface LevelEntry {
  id: LevelId
  emoji: string
  title: string
  unlocked: boolean
}

// قايمة الأماكن ومين فيهم مفتوح
export function useLevels() {
  const game = useGameStore()
  const garden = useGardenStore()
  const memory = useMemoryStore()
  const wish = useWishStore()
  // في وضع التطوير بس: كل الأماكن مفتوحة عشان التجربة. في النسخة النهائية بتتقفل زي اللعبة
  const dev = import.meta.env.DEV

  return computed<LevelEntry[]>(() => [
    { id: 'village', emoji: '🏡', title: content.village.title, unlocked: true },
    { id: 'love-garden', emoji: '🌸', title: content.garden.title, unlocked: dev || game.chestOpened },
    { id: 'memory-house', emoji: '🏠', title: content.memory.title, unlocked: dev || garden.complete },
    { id: 'wish-island', emoji: '⭐', title: content.wish.title, unlocked: dev || memory.complete },
    { id: 'birthday-castle', emoji: '🏰', title: content.castle.title, unlocked: dev || wish.complete },
  ])
}