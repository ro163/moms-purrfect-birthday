import { defineStore } from 'pinia'
import { ref } from 'vue'

export const usePerfStore = defineStore('perf', () => {
  // العدّاد بيفتح من القايمة أو لو الرابط فيه ?debug
  const show = ref(new URLSearchParams(window.location.search).has('debug'))
  const fps = ref(0)
  const calls = ref(0)
  const triangles = ref(0)
  const textures = ref(0)
  const geometries = ref(0)
  return { show, fps, calls, triangles, textures, geometries }
})