import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type { DialogueLine } from '@/game/missions/types'

export const useDialogueStore = defineStore('dialogue', () => {
  const queue = ref<DialogueLine[]>([])
  const index = ref(0)
  const lineId = ref(0) // بيزيد مع كل سطر جديد، والـ DialogueBox بتراقبه
  const typingDone = ref(true)
  const revealTick = ref(0) // بيزيد لما نطلب إظهار السطر كله فورًا
  let onComplete: (() => void) | null = null

  const active = computed(() => queue.value.length > 0)
  const current = computed(() => queue.value[index.value] ?? null)

  function start(lines: DialogueLine[], done?: () => void) {
    if (lines.length === 0) {
      done?.()
      return
    }
    queue.value = lines
    index.value = 0
    lineId.value++
    typingDone.value = false
    onComplete = done ?? null
  }

  function advance() {
    if (!active.value) return
    if (!typingDone.value) {
      revealTick.value++
      return
    }
    if (index.value < queue.value.length - 1) {
      index.value++
      lineId.value++
      typingDone.value = false
    } else {
      const cb = onComplete
      onComplete = null
      queue.value = []
      index.value = 0
      typingDone.value = true
      cb?.()
    }
  }

  function setTypingDone(value: boolean) {
    typingDone.value = value
  }

  return { queue, index, lineId, typingDone, revealTick, active, current, start, advance, setTypingDone }
})