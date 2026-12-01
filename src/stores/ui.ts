import { defineStore } from 'pinia'
import { ref } from 'vue'

const TOUCH_KEY = 'purrfect-birthday-touch-v1'

// أزرار اللمس: بتظهر تلقائيًا على الأجهزة اللمس، وتقدري تغيّريها من القايمة
function initialTouch(): boolean {
  try {
    const v = window.localStorage.getItem(TOUCH_KEY)
    if (v === 'on') return true
    if (v === 'off') return false
  } catch {
    // تجاهل
  }
  return window.matchMedia('(pointer: coarse)').matches
}

export const useUiStore = defineStore('ui', () => {
  const toast = ref<string | null>(null)
  // true لما يكون فيه نافذة (لعبة أو ألبوم أو قايمة) فوق اللعبة: بنوقف الحركة والتفاعل
  const overlayOpen = ref(false)
  const touchControls = ref(initialTouch())
  let timer: number | undefined

  function showToast(text: string, ms = 1800) {
    toast.value = text
    window.clearTimeout(timer)
    timer = window.setTimeout(() => {
      toast.value = null
    }, ms)
  }

  function setTouchControls(value: boolean) {
    touchControls.value = value
    try {
      window.localStorage.setItem(TOUCH_KEY, value ? 'on' : 'off')
    } catch {
      // تجاهل
    }
  }

  return { toast, overlayOpen, touchControls, showToast, setTouchControls }
})