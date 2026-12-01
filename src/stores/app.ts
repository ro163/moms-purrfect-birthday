import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useAppStore = defineStore('app', () => {
  // بتبقى true بعد ما اللاعبة تدوس "ابدأي" (ده كمان هيفتح الصوت في Phase 7)
  const started = ref(false)
  return { started }
})