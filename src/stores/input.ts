import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { useDialogueStore } from './dialogue'
import { useGameStore } from './game'
import { useUiStore } from './ui'

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))

// مخزن واحد لكل المدخلات: الكيبورد (دلوقتي) والجويستيك (Phase 6) بيكتبوا فيه
export const useInputStore = defineStore('input', () => {
  const keyboardX = ref(0)
  const keyboardY = ref(0)
  const joystickX = ref(0)
  const joystickY = ref(0)

  const cameraYaw = ref(0.6)
  const cameraPitch = ref(0.5)
  const cameraDistance = ref(11)

  const interactCount = ref(0)

  const moveX = computed(() => clamp(keyboardX.value + joystickX.value, -1, 1))
  const moveY = computed(() => clamp(keyboardY.value + joystickY.value, -1, 1))

  function requestInteract() {
    const dialogue = useDialogueStore()
    const game = useGameStore()
    const ui = useUiStore()
    if (game.rewardOpen || ui.overlayOpen) return // النوافذ ليها أزرارها
    if (dialogue.active) {
      dialogue.advance() // أثناء الحوار: التفاعل يكمّل الحوار
      return
    }
    interactCount.value++
  }

  return {
    keyboardX,
    keyboardY,
    joystickX,
    joystickY,
    cameraYaw,
    cameraPitch,
    cameraDistance,
    interactCount,
    moveX,
    moveY,
    requestInteract,
  }
})