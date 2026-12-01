import { useCastleStore } from '@/stores/castle'
import { useGameStore } from '@/stores/game'
import { useGardenStore } from '@/stores/garden'
import { useLevelStore } from '@/stores/level'
import { useMemoryStore } from '@/stores/memory'
import { useWishStore } from '@/stores/wish'

// بتمسح كل التقدم وتعيد تحميل الصفحة
export function useResetAll() {
  const game = useGameStore()
  const garden = useGardenStore()
  const memory = useMemoryStore()
  const wish = useWishStore()
  const castle = useCastleStore()
  const level = useLevelStore()

  return function resetAll() {
    game.resetProgress()
    garden.resetProgress()
    memory.resetProgress()
    wish.resetProgress()
    castle.resetProgress()
    level.resetProgress()
    window.location.reload()
  }
}