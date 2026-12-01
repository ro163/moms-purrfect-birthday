import { defineStore } from 'pinia'
import { computed, ref, watch } from 'vue'
import { content } from '@/data/content'
import { useDialogueStore } from './dialogue'
import { useGameStore } from './game'

const SAVE_KEY = 'purrfect-birthday-garden-v1'
const GARDEN_PIECE = 2

interface SaveData {
  introSeen: boolean
  hearts: string[]
  complete: boolean
}

function loadSave(): SaveData | null {
  try {
    const raw = window.localStorage.getItem(SAVE_KEY)
    if (!raw) return null
    const d = JSON.parse(raw) as Partial<SaveData>
    return {
      introSeen: d.introSeen === true,
      hearts: Array.isArray(d.hearts) ? d.hearts.filter((x): x is string => typeof x === 'string') : [],
      complete: d.complete === true,
    }
  } catch {
    return null
  }
}

export const useGardenStore = defineStore('garden', () => {
  const dialogue = useDialogueStore()
  const game = useGameStore()
  const saved = loadSave()

  const introSeen = ref(saved?.introSeen ?? false)
  const hearts = ref<string[]>(saved?.hearts ?? [])
  const complete = ref(saved?.complete ?? false)

  const total = content.garden.messages.length
  const progressCount = computed(() => hearts.value.length)

  function saveNow() {
    try {
      const data: SaveData = { introSeen: introSeen.value, hearts: hearts.value, complete: complete.value }
      window.localStorage.setItem(SAVE_KEY, JSON.stringify(data))
    } catch {
      // تجاهل
    }
  }
  let saveTimer: number | undefined
  watch([introSeen, complete], () => {
    window.clearTimeout(saveTimer)
    saveTimer = window.setTimeout(saveNow, 400)
  })
  watch(
    hearts,
    () => {
      window.clearTimeout(saveTimer)
      saveTimer = window.setTimeout(saveNow, 400)
    },
    { deep: true },
  )
  window.addEventListener('pagehide', saveNow)

  // بتتنادى لما ندخل الحديقة
  function onEnter() {
    if (!introSeen.value) {
      dialogue.start(content.garden.intro, () => {
        introSeen.value = true
      })
    } else if (hearts.value.length >= total && !complete.value) {
      finish()
    }
  }

  function collectHeart(id: string): boolean {
    if (hearts.value.includes(id)) return false
    hearts.value.push(id)
    const n = hearts.value.length
    const text = content.garden.messages[n - 1] ?? ''
    // نستنى أنيميشن الجمع يخلص وبعدين الرسالة تظهر
    window.setTimeout(() => {
      dialogue.start([{ speaker: content.garden.letterSpeaker(n, total), text, variant: 'letter' }], () => {
        if (hearts.value.length >= total && !complete.value) finish()
      })
    }, 700)
    return true
  }

  function finish() {
    complete.value = true
    if (!game.pieces.includes(GARDEN_PIECE)) game.pieces.push(GARDEN_PIECE)
    dialogue.start(content.garden.outro, () => {
      game.showReward(content.garden.reward, () => dialogue.start(content.garden.afterReward))
    })
  }

  function resetProgress() {
    window.clearTimeout(saveTimer)
    introSeen.value = false
    hearts.value = []
    complete.value = false
    try {
      window.localStorage.removeItem(SAVE_KEY)
    } catch {
      // تجاهل
    }
  }

  return { introSeen, hearts, complete, total, progressCount, onEnter, collectHeart, resetProgress }
})