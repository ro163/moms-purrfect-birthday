import { Howl, Howler } from 'howler'
import { assetUrl } from '@/game/engine/assets'
import { musicFiles, soundFiles } from './files'
import { MOODS } from './moods'
import type { MoodId } from './moods'
import { Track } from './music'
import { sfxRecipes } from './sfx'
import type { SfxKey } from './sfx'

// الصوت كله بيمرّ على سياق Howler (عشان الفتح والكتم يبقوا في مكان واحد)
let ctx: AudioContext | null = null
let musicBus: GainNode | null = null
let sfxBus: GainNode | null = null
let unlocked = false

let musicVolume = 0.6
let sfxVolume = 0.8
let muted = false

let currentMood: MoodId | null = null
let track: Track | null = null
let fileMusic: Howl | null = null
const fileSfx = new Map<string, Howl>()

function applyVolumes() {
  if (!ctx) return
  const t = ctx.currentTime
  musicBus?.gain.setTargetAtTime(muted ? 0 : musicVolume * 0.55, t, 0.05)
  sfxBus?.gain.setTargetAtTime(muted ? 0 : sfxVolume * 0.9, t, 0.05)
  Howler.mute(muted)
  fileMusic?.volume(musicVolume)
}

function getContext(): AudioContext | null {
  if (ctx) return ctx
  try {
    ;(Howler as unknown as { autoSuspend: boolean }).autoSuspend = false
    Howler.volume() // بيخلّي Howler ينشئ الـ AudioContext
    const c = Howler.ctx as AudioContext | undefined
    const master = Howler.masterGain as GainNode | undefined
    if (!c || !master) return null

    ctx = c
    // ضاغط خفيف يمنع التشويش لو كذا صوت اشتغلوا مع بعض
    const comp = c.createDynamicsCompressor()
    comp.threshold.value = -14
    comp.ratio.value = 4
    comp.connect(master)
    musicBus = c.createGain()
    sfxBus = c.createGain()
    musicBus.connect(comp)
    sfxBus.connect(comp)
    applyVolumes()

    // لما التبويب يتخبى نوقف الصوت
    document.addEventListener('visibilitychange', () => {
      if (!ctx || !unlocked) return
      if (document.hidden) ctx.suspend().catch(() => {})
      else ctx.resume().catch(() => {})
    })
    return ctx
  } catch (err) {
    console.warn('[audio] Web Audio غير متاح:', err)
    return null
  }
}

export function setVolumes(v: { music: number; sfx: number; muted: boolean }) {
  musicVolume = v.music
  sfxVolume = v.sfx
  muted = v.muted
  applyVolumes()
}

// بتتنادى من زرار "ابدأي" (ضغطة اللاعبة هي اللي بتسمح للمتصفح يشغّل الصوت)
export async function unlockAudio() {
  const c = getContext()
  if (!c) return
  unlocked = true
  try {
    if (c.state !== 'running') await c.resume()
  } catch {
    // تجاهل
  }
  if (currentMood && !track && !fileMusic) startCurrent()
}

function playFile(url: string) {
  let h = fileSfx.get(url)
  if (!h) {
    h = new Howl({ src: [assetUrl(url)], volume: sfxVolume })
    fileSfx.set(url, h)
  }
  h.volume(sfxVolume)
  h.play()
}

export function playSfx(key: SfxKey, variant = 0) {
  if (!unlocked || muted) return
  const file = soundFiles[key]
  if (file) {
    playFile(file)
    return
  }
  if (!ctx || !sfxBus || ctx.state !== 'running') return
  try {
    sfxRecipes[key](ctx, sfxBus, variant)
  } catch (err) {
    console.warn('[audio] sfx failed:', key, err)
  }
}

function startCurrent() {
  if (!currentMood) return
  const file = musicFiles[currentMood]
  if (file) {
    fileMusic = new Howl({ src: [assetUrl(file)], loop: true, volume: 0 })
    fileMusic.play()
    fileMusic.fade(0, musicVolume, 1500)
    return
  }
  if (!ctx || !musicBus) return
  track = new Track(ctx, musicBus, MOODS[currentMood])
  track.start()
}

// موسيقى المكان الحالي (بتتبدّل بتلاشي ناعم)
export function setMusic(id: MoodId | null) {
  if (id === currentMood) return
  currentMood = id

  track?.stop()
  track = null
  if (fileMusic) {
    const old = fileMusic
    old.fade(old.volume(), 0, 1000)
    window.setTimeout(() => old.stop(), 1100)
    fileMusic = null
  }
  if (id && unlocked) startCurrent()
}