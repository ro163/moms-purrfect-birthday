import { defineStore } from 'pinia'
import { shallowRef } from 'vue'

export interface Interactable {
  id: string
  prompt: string
  onInteract: () => void
}

// أي حاجة تتفاعلي معاها (صندوق، شخصية...) بتسجّل نفسها هنا لما رونا تقرب منها
export const useInteractionStore = defineStore('interaction', () => {
  const current = shallowRef<Interactable | null>(null)

  function register(item: Interactable) {
    current.value = item
  }

  function unregister(id: string) {
    if (current.value?.id === id) current.value = null
  }

  function trigger(): boolean {
    const item = current.value
    if (!item) return false
    item.onInteract()
    return true
  }

  return { current, register, unregister, trigger }
})