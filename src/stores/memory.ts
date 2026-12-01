import { defineStore } from 'pinia'
import { computed, ref, watch } from 'vue'
import { content } from '@/data/content'
import { useDialogueStore } from './dialogue'
import { useGameStore } from './game'
import { useUiStore } from './ui'

const SAVE_KEY = 'purrfect-birthday-memory-v1'
const MEMORY_PIECE = 3

interface SaveData {
  introSeen: boolean
  matched: string[]
  complete: boolean
}

function loadSave(): SaveData | null {
  try {
    const raw = window.localStorage.getItem(SAVE_KEY)
    if (!raw) return null
    const d = JSON.parse(raw) as Partial<SaveData>
    return {
      introSeen: d.introSeen === true,
      matched: Array.isArray(d.matched) ? d.matched.filter((x): x is string => typeof x === 'string') : [],
      complete: d.complete === true,
    }
  } catch {
    return null
  }
}

export const useMemoryStore = defineStore('memory', () => {
  const dialogue = useDialogueStore()
  const game = useGameStore()
  const ui = useUiStore()
  const saved = loadSave()

  const introSeen = ref(saved?.introSeen ?? false)
  const matched = ref<string[]>(saved?.matched ?? [])
  const complete = ref(saved?.complete ?? false)

  const gameOpen = ref(false)
  const albumOpen = ref(false)

  const total = content.memory.memories.length
  const progressCount = computed(() => matched.value.length)

  // لما نافذة تتفتح نوقف حركة رونا والتفاعل
  watch(
    () => gameOpen.value || albumOpen.value,
    (open) => {
      ui.overlayOpen = open
    },
  )

  function saveNow() {
    try {
      const data: SaveData = { introSeen: introSeen.value, matched: matched.value, complete: complete.value }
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
  watch([introSeen, complete], scheduleSave)
  watch(matched, scheduleSave, { deep: true })
  window.addEventListener('pagehide', saveNow)

  function onEnter() {
    if (!introSeen.value) {
      dialogue.start(content.memory.intro, () => {
        introSeen.value = true
      })
    } else if (matched.value.length >= total && !complete.value) {
      finish()
    }
  }

  function openGame() {
    if (!complete.value) gameOpen.value = true
  }
  function closeGame() {
    gameOpen.value = false
  }
  function openAlbum() {
    albumOpen.value = true
  }
  function closeAlbum() {
    albumOpen.value = false
  }

  function unlock(id: string) {
    if (!matched.value.includes(id)) matched.value.push(id)
  }

  function finish() {
    if (complete.value) return
    complete.value = true
    if (!game.pieces.includes(MEMORY_PIECE)) game.pieces.push(MEMORY_PIECE)
    dialogue.start(content.memory.outro, () => {
      game.showReward(content.memory.reward, () => dialogue.start(content.memory.afterReward))
    })
  }

  function resetProgress() {
    window.clearTimeout(saveTimer)
    introSeen.value = false
    matched.value = []
    complete.value = false
    gameOpen.value = false
    albumOpen.value = false
    try {
      window.localStorage.removeItem(SAVE_KEY)
    } catch {
      // تجاهل
    }
  }

  return {
    introSeen,
    matched,
    complete,
    total,
    progressCount,
    gameOpen,
    albumOpen,
    onEnter,
    openGame,
    closeGame,
    openAlbum,
    closeAlbum,
    unlock,
    finish,
    resetProgress,
  }
})