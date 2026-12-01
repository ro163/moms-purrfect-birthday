import { defineStore } from 'pinia'
import { ref, watch } from 'vue'
import { setVolumes } from '@/game/audio/engine'

const KEY = 'purrfect-birthday-audio-v1'

interface Saved {
  musicVolume: number
  sfxVolume: number
  muted: boolean
}

const clamp01 = (n: unknown, fallback: number) => (typeof n === 'number' && n >= 0 && n <= 1 ? n : fallback)

function load(): Saved {
  try {
    const raw = window.localStorage.getItem(KEY)
    if (raw) {
      const d = JSON.parse(raw) as Partial<Saved>
      return {
        musicVolume: clamp01(d.musicVolume, 0.6),
        sfxVolume: clamp01(d.sfxVolume, 0.8),
        muted: d.muted === true,
      }
    }
  } catch {
    // تجاهل
  }
  return { musicVolume: 0.6, sfxVolume: 0.8, muted: false }
}

export const useAudioStore = defineStore('audio', () => {
  const saved = load()
  const musicVolume = ref(saved.musicVolume)
  const sfxVolume = ref(saved.sfxVolume)
  const muted = ref(saved.muted)

  watch(
    [musicVolume, sfxVolume, muted],
    () => {
      setVolumes({ music: musicVolume.value, sfx: sfxVolume.value, muted: muted.value })
      try {
        window.localStorage.setItem(
          KEY,
          JSON.stringify({ musicVolume: musicVolume.value, sfxVolume: sfxVolume.value, muted: muted.value }),
        )
      } catch {
        // تجاهل
      }
    },
    { immediate: true },
  )

  return { musicVolume, sfxVolume, muted }
})