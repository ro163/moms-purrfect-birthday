import { defineStore } from 'pinia'
import { computed, ref, watch } from 'vue'
import { content } from '@/data/content'
import { useDialogueStore } from './dialogue'
import { useGameStore } from './game'
import { useUiStore } from './ui'

const SAVE_KEY = 'purrfect-birthday-wish-v1'
const WISH_PIECE = 4

// لازم يساووا عدد الفوانيس والشرارات في scenes/WishIsland/layout.ts
export const LANTERN_TOTAL = 3
export const FIREFLY_TOTAL = 8

interface SaveData {
  introSeen: boolean
  stars: string[]
  lanterns: number[]
  fireflies: string[]
  puzzleSolved: boolean
  complete: boolean
}

function loadSave(): SaveData | null {
  try {
    const raw = window.localStorage.getItem(SAVE_KEY)
    if (!raw) return null
    const d = JSON.parse(raw) as Partial<SaveData>
    return {
      introSeen: d.introSeen === true,
      stars: Array.isArray(d.stars) ? d.stars.filter((x): x is string => typeof x === 'string') : [],
      lanterns: Array.isArray(d.lanterns) ? d.lanterns.filter((x): x is number => typeof x === 'number') : [],
      fireflies: Array.isArray(d.fireflies) ? d.fireflies.filter((x): x is string => typeof x === 'string') : [],
      puzzleSolved: d.puzzleSolved === true,
      complete: d.complete === true,
    }
  } catch {
    return null
  }
}

export const useWishStore = defineStore('wish', () => {
  const dialogue = useDialogueStore()
  const game = useGameStore()
  const ui = useUiStore()
  const saved = loadSave()

  const introSeen = ref(saved?.introSeen ?? false)
  const stars = ref<string[]>(saved?.stars ?? [])
  const lanterns = ref<number[]>(saved?.lanterns ?? [])
  const fireflies = ref<string[]>(saved?.fireflies ?? [])
  const puzzleSolved = ref(saved?.puzzleSolved ?? false)
  const complete = ref(saved?.complete ?? false)

  const total = content.wish.messages.length
  const ar = (n: number) => n.toLocaleString('ar-EG')

  // كل نجمة بتظهر لما شرطها يتحقق
  const starActive = computed<Record<string, boolean>>(() => ({
    'star-1': true,
    'star-2': lanterns.value.length >= LANTERN_TOTAL,
    'star-3': fireflies.value.length >= FIREFLY_TOTAL,
    'star-4': true,
    'star-5': puzzleSolved.value,
  }))

  function saveNow() {
    try {
      const data: SaveData = {
        introSeen: introSeen.value,
        stars: stars.value,
        lanterns: lanterns.value,
        fireflies: fireflies.value,
        puzzleSolved: puzzleSolved.value,
        complete: complete.value,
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
  watch([introSeen, puzzleSolved, complete], scheduleSave)
  watch([stars, lanterns, fireflies], scheduleSave, { deep: true })
  window.addEventListener('pagehide', saveNow)

  function onEnter() {
    if (!introSeen.value) {
      dialogue.start(content.wish.intro, () => {
        introSeen.value = true
      })
    } else if (stars.value.length >= total && !complete.value) {
      finish()
    }
  }

  function lightLantern(i: number) {
    if (lanterns.value.includes(i)) return
    lanterns.value.push(i)
    const n = lanterns.value.length
    ui.showToast(content.wish.lanternLit(n, LANTERN_TOTAL), 1400)
    if (n >= LANTERN_TOTAL) window.setTimeout(() => ui.showToast(content.wish.lanternsDone, 2400), 1500)
  }

  function collectFirefly(id: string): boolean {
    if (fireflies.value.includes(id)) return false
    fireflies.value.push(id)
    const n = fireflies.value.length
    ui.showToast(content.wish.fireflyCount(n, FIREFLY_TOTAL), 1200)
    if (n >= FIREFLY_TOTAL) window.setTimeout(() => ui.showToast(content.wish.firefliesDone, 2400), 1400)
    return true
  }

  function solvePuzzle() {
    puzzleSolved.value = true
  }

  function collectStar(id: string): boolean {
    if (stars.value.includes(id)) return false
    stars.value.push(id)
    const n = stars.value.length
    const text = content.wish.messages[n - 1] ?? ''
    window.setTimeout(() => {
      dialogue.start([{ speaker: content.wish.letterSpeaker(n, total), text, variant: 'wish' }], () => {
        if (stars.value.length >= total && !complete.value) finish()
      })
    }, 700)
    return true
  }

  function finish() {
    if (complete.value) return
    complete.value = true
    if (!game.pieces.includes(WISH_PIECE)) game.pieces.push(WISH_PIECE)
    dialogue.start(content.wish.outro, () => {
      game.showReward(content.wish.reward, () => dialogue.start(content.wish.afterReward))
    })
  }

  function resetProgress() {
    window.clearTimeout(saveTimer)
    introSeen.value = false
    stars.value = []
    lanterns.value = []
    fireflies.value = []
    puzzleSolved.value = false
    complete.value = false
    try {
      window.localStorage.removeItem(SAVE_KEY)
    } catch {
      // تجاهل
    }
  }

  return {
    introSeen,
    stars,
    lanterns,
    fireflies,
    puzzleSolved,
    complete,
    total,
    starActive,
    onEnter,
    lightLantern,
    collectFirefly,
    solvePuzzle,
    collectStar,
    resetProgress,
  }
})