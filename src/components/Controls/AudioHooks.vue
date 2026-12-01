<script setup lang="ts">
import { onBeforeUnmount, onMounted, watch } from 'vue'
import { playSfx, setMusic } from '@/game/audio/engine'
import { useCastleStore } from '@/stores/castle'
import { useFxStore } from '@/stores/fx'
import { useGameStore } from '@/stores/game'
import { useGardenStore } from '@/stores/garden'
import { useLevelStore } from '@/stores/level'
import { useMemoryStore } from '@/stores/memory'
import { useWishStore } from '@/stores/wish'

// بيربط أحداث اللعبة بالأصوات من مكان واحد (من غير ما نلمس ملفات المراحل)
const level = useLevelStore()
const game = useGameStore()
const garden = useGardenStore()
const memory = useMemoryStore()
const wish = useWishStore()
const castle = useCastleStore()
const fx = useFxStore()

// موسيقى المكان
watch(() => level.current, (id) => setMusic(id), { immediate: true })
watch(() => level.overlay, (on) => on && playSfx('portal'))

// القرية
watch(() => game.collected.length, (n, o) => n > o && playSfx('collect'))
watch(() => game.chestOpened, (v) => v && playSfx('chest'))
watch(() => game.rewardOpen, (v) => v && playSfx('reward'))

// الحديقة والذكريات
watch(() => garden.hearts.length, (n, o) => n > o && playSfx('heart'))
watch(() => memory.matched.length, (n, o) => n > o && playSfx('match'))

// جزيرة الأمنيات
watch(() => wish.lanterns.length, (n, o) => n > o && playSfx('lantern', n))
watch(() => wish.fireflies.length, (n, o) => n > o && playSfx('firefly', n))
watch(() => wish.stars.length, (n, o) => n > o && playSfx('star'))
watch(() => wish.puzzleSolved, (v) => v && playSfx('success'))

// القلعة
watch(() => castle.candles.length, (n, o) => n > o && playSfx('candle', n))
watch(() => castle.wished, (v) => v && playSfx('blow'))
watch(() => castle.boxOpened, (v) => v && playSfx('box'))
watch(
  () => [castle.finaleOpen, castle.finaleStage] as const,
  ([open]) => open && playSfx('finale'),
)

// الكونفتي
watch(() => fx.burstId, () => playSfx('confetti'))

// أي زرار (غير كروت لعبة الذكريات، لأنها ليها صوتها)
function onClick(e: MouseEvent) {
  const el = e.target as Element | null
  if (el?.closest('button:not(.card)')) playSfx('click')
}
onMounted(() => document.addEventListener('click', onClick, true))
onBeforeUnmount(() => document.removeEventListener('click', onClick, true))
</script>

<template>
  <span hidden></span>
</template>