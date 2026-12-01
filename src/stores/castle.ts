import { defineStore } from 'pinia'
import { computed, ref, watch } from 'vue'
import { content } from '@/data/content'
import { useDialogueStore } from './dialogue'
import { useFxStore } from './fx'
import { useGameStore } from './game'
import { useUiStore } from './ui'

const SAVE_KEY = 'purrfect-birthday-castle-v1'
const CASTLE_PIECE = 5

// لازم يساوي عدد الشموع في scenes/BirthdayCastle/layout.ts
export const CANDLE_TOTAL = 5

export type FinaleStage = 'title' | 'photos' | 'letter' | 'end'

interface SaveData {
  introSeen: boolean
  candles: number[]
  wished: boolean
  boxOpened: boolean
  finaleSeen: boolean
}

function loadSave(): SaveData | null {
  try {
    const raw = window.localStorage.getItem(SAVE_KEY)
    if (!raw) return null
    const d = JSON.parse(raw) as Partial<SaveData>
    return {
      introSeen: d.introSeen === true,
      candles: Array.isArray(d.candles) ? d.candles.filter((x): x is number => typeof x === 'number') : [],
      wished: d.wished === true,
      boxOpened: d.boxOpened === true,
      finaleSeen: d.finaleSeen === true,
    }
  } catch {
    return null
  }
}

export const useCastleStore = defineStore('castle', () => {
  const dialogue = useDialogueStore()
  const game = useGameStore()
  const ui = useUiStore()
  const fx = useFxStore()
  const saved = loadSave()

  const introSeen = ref(saved?.introSeen ?? false)
  const candles = ref<number[]>(saved?.candles ?? [])
  const wished = ref(saved?.wished ?? false)
  const boxOpened = ref(saved?.boxOpened ?? false)
  const finaleSeen = ref(saved?.finaleSeen ?? false)

  const finaleOpen = ref(false)
  const finaleStage = ref<FinaleStage>('title')

  const allLit = computed(() => candles.value.length >= CANDLE_TOTAL)

  // وقت الاحتفال النهائي بنوقف حركة رونا والتفاعل
  watch(finaleOpen, (open) => {
    ui.overlayOpen = open
  })

  function saveNow() {
    try {
      const data: SaveData = {
        introSeen: introSeen.value,
        candles: candles.value,
        wished: wished.value,
        boxOpened: boxOpened.value,
        finaleSeen: finaleSeen.value,
      }
      window.localStorage.setItem(SAVE_KEY, JSON.stringify(data))
    } catch {
      // تجاهل
    }
  }
  let saveTimer: number | undefined
  const scheduleSave = () => {
    window.clearTimeout(saveTimer)
    saveTimer = window.setTimeout(saveNow, 400)
  }
  watch([introSeen, wished, boxOpened, finaleSeen], scheduleSave)
  watch(candles, scheduleSave, { deep: true })
  window.addEventListener('pagehide', saveNow)

  function onEnter() {
    if (!introSeen.value) {
      dialogue.start(content.castle.intro, () => {
        introSeen.value = true
      })
    } else if (boxOpened.value && !finaleSeen.value) {
      startFinale()
    }
  }

  function lightCandle(i: number) {
    if (candles.value.includes(i)) return
    candles.value.push(i)
    const n = candles.value.length
    const text = content.castle.gratitude[n - 1] ?? ''
    window.setTimeout(() => {
      dialogue.start(
        [{ speaker: content.castle.candleSpeaker(n, CANDLE_TOTAL), text, variant: 'thanks' }],
        () => {
          if (candles.value.length >= CANDLE_TOTAL) dialogue.start(content.castle.allLit)
        },
      )
    }, 500)
  }

  function blowOut() {
    if (wished.value || !allLit.value) return
    wished.value = true
    fx.confetti(0.7)
    if (!game.pieces.includes(CASTLE_PIECE)) game.pieces.push(CASTLE_PIECE)
    dialogue.start(content.castle.wishLines, () => {
      window.setTimeout(() => {
        game.showReward(content.castle.reward, () => dialogue.start(content.castle.afterWish))
      }, 500)
    })
  }

  function openBox() {
    if (!wished.value || boxOpened.value) return
    boxOpened.value = true
    fx.confetti(1)
    window.setTimeout(() => dialogue.start(content.castle.beforeFinale, startFinale), 1800)
  }

  function startFinale() {
    finaleStage.value = 'title'
    finaleOpen.value = true
  }

  function reopenFinale() {
    finaleStage.value = 'end'
    finaleOpen.value = true
  }

  function setStage(stage: FinaleStage) {
    finaleStage.value = stage
  }

  function closeFinale() {
    finaleOpen.value = false
    finaleSeen.value = true
  }

  function resetProgress() {
    window.clearTimeout(saveTimer)
    introSeen.value = false
    candles.value = []
    wished.value = false
    boxOpened.value = false
    finaleSeen.value = false
    finaleOpen.value = false
    finaleStage.value = 'title'
    try {
      window.localStorage.removeItem(SAVE_KEY)
    } catch {
      // تجاهل
    }
  }

  return {
    introSeen,
    candles,
    wished,
    boxOpened,
    finaleSeen,
    finaleOpen,
    finaleStage,
    allLit,
    onEnter,
    lightCandle,
    blowOut,
    openBox,
    startFinale,
    reopenFinale,
    setStage,
    closeFinale,
    resetProgress,
  }
})