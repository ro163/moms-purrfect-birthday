import { defineStore } from 'pinia'
import { ref } from 'vue'
import { content } from '@/data/content'
import { sceneLoaders } from '@/scenes/loaders'
import { useUiStore } from './ui'

export type LevelId = 'village' | 'love-garden' | 'memory-house' | 'wish-island' | 'birthday-castle'

const LEVELS: LevelId[] = ['village', 'love-garden', 'memory-house', 'wish-island', 'birthday-castle']
const SAVE_KEY = 'purrfect-birthday-level-v1'
const wait = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms))

function load(): LevelId {
  try {
    const raw = window.localStorage.getItem(SAVE_KEY)
    if (raw && (LEVELS as string[]).includes(raw)) return raw as LevelId
  } catch {
    // تجاهل
  }
  return 'village'
}

export const useLevelStore = defineStore('level', () => {
  const current = ref<LevelId>(load())
  const overlay = ref(false)
  const overlayTitle = ref('')
  let busy = false

  function save() {
    try {
      window.localStorage.setItem(SAVE_KEY, current.value)
    } catch {
      // تجاهل
    }
  }

  async function goTo(id: LevelId, title: string) {
    if (busy || id === current.value) return
    busy = true
    overlayTitle.value = title
    overlay.value = true // الشاشة بتتغطى

    try {
      // بنحمّل المكان الجديد وقت ما الشاشة بتتغطى
      await Promise.all([wait(750), sceneLoaders[id]()])
    } catch (err) {
      console.error('[level] failed to load', id, err)
      overlay.value = false
      busy = false
      useUiStore().showToast(content.ui.levelLoadFailed, 3000)
      return // بنفضل في المكان الحالي
    }

    current.value = id
    save()
    await wait(1100) // المشهد الجديد بيتحمّل والعنوان ظاهر
    overlay.value = false
    busy = false
  }

  function resetProgress() {
    current.value = 'village'
    try {
      window.localStorage.removeItem(SAVE_KEY)
    } catch {
      // تجاهل
    }
  }

  return { current, overlay, overlayTitle, goTo, resetProgress }
})