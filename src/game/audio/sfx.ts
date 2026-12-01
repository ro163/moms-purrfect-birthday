import { bell, mtof, noise, tone } from './synth'

export type SfxKey =
  | 'click'
  | 'blip'
  | 'meow'
  | 'collect'
  | 'firefly'
  | 'heart'
  | 'star'
  | 'lantern'
  | 'candle'
  | 'blow'
  | 'flip'
  | 'wrong'
  | 'match'
  | 'chest'
  | 'box'
  | 'reward'
  | 'portal'
  | 'success'
  | 'confetti'
  | 'finale'
  | 'pad'
  | 'step'

type Recipe = (ctx: AudioContext, dest: AudioNode, variant: number) => void

// سلّم خماسي (بينسجم مع أي حاجة)
const PENT = [72, 74, 76, 79, 81, 84, 86, 88, 91, 93, 96]

export const sfxRecipes: Record<SfxKey, Recipe> = {
  click: (c, d) => {
    tone(c, d, { freq: mtof(91), at: c.currentTime, dur: 0.08, type: 'triangle', gain: 0.1 })
  },

  // نبضة صغيرة مع كتابة الحوار
  blip: (c, d) => {
    const n = PENT[2 + Math.floor(Math.random() * 4)]
    tone(c, d, { freq: mtof(n), at: c.currentTime, dur: 0.045, type: 'triangle', gain: 0.045 })
  },

  // مواء رونا: موجة منشارية بتعدّي من فلتر بيتحرك (شكل الحروف المتحركة)
  meow: (c, d) => {
    const t = c.currentTime
    const k = 1 + (Math.random() - 0.5) * 0.2
    const osc = c.createOscillator()
    osc.type = 'sawtooth'
    osc.frequency.setValueAtTime(420 * k, t)
    osc.frequency.linearRampToValueAtTime(680 * k, t + 0.12)
    osc.frequency.linearRampToValueAtTime(480 * k, t + 0.45)
    const bp = c.createBiquadFilter()
    bp.type = 'bandpass'
    bp.Q.value = 3
    bp.frequency.setValueAtTime(800, t)
    bp.frequency.linearRampToValueAtTime(1700, t + 0.15)
    bp.frequency.linearRampToValueAtTime(1000, t + 0.45)
    const g = c.createGain()
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(0.35, t + 0.04)
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5)
    osc.connect(bp)
    bp.connect(g)
    g.connect(d)
    osc.start(t)
    osc.stop(t + 0.55)
    osc.onended = () => {
      osc.disconnect()
      bp.disconnect()
      g.disconnect()
    }
  },

  collect: (c, d) => {
    const t = c.currentTime
    ;[84, 88, 91].forEach((n, i) => bell(c, d, mtof(n), t + i * 0.06, 0.35, 0.16))
  },

  // variant = رقم الشرارة (النغمة بتعلى كل ما تجمعي أكتر)
  firefly: (c, d, v) => {
    const n = PENT[Math.min(Math.max(v, 0), PENT.length - 1)] + 12
    bell(c, d, mtof(n), c.currentTime, 0.4, 0.12)
  },

  heart: (c, d) => {
    const t = c.currentTime
    bell(c, d, mtof(79), t, 0.5, 0.18)
    bell(c, d, mtof(86), t + 0.1, 0.7, 0.16)
    tone(c, d, { freq: mtof(98), at: t + 0.1, dur: 0.5, gain: 0.05 })
  },

  star: (c, d) => {
    const t = c.currentTime
    ;[76, 79, 83, 88, 91, 95].forEach((n, i) => bell(c, d, mtof(n), t + i * 0.06, 0.5, 0.13))
  },

  lantern: (c, d, v) => {
    const t = c.currentTime
    tone(c, d, { freq: 330, at: t, dur: 0.4, slideTo: 495, gain: 0.1 })
    bell(c, d, mtof(72 + v * 2), t + 0.1, 0.8, 0.16)
  },

  candle: (c, d, v) => {
    const t = c.currentTime
    noise(c, d, { at: t, dur: 0.12, gain: 0.08, filter: 'highpass', freq: 3000 })
    bell(c, d, mtof(84 + v), t + 0.05, 0.6, 0.12)
  },

  blow: (c, d) => {
    noise(c, d, { at: c.currentTime, dur: 0.6, gain: 0.3, filter: 'lowpass', freq: 2500, freqTo: 300 })
  },

  flip: (c, d) => {
    const t = c.currentTime
    noise(c, d, { at: t, dur: 0.05, gain: 0.12, filter: 'bandpass', freq: 2800, q: 2 })
    tone(c, d, { freq: 220, at: t, dur: 0.06, slideTo: 160, type: 'triangle', gain: 0.08 })
  },

  wrong: (c, d) => {
    const t = c.currentTime
    tone(c, d, { freq: mtof(62), at: t, dur: 0.18, type: 'triangle', gain: 0.12 })
    tone(c, d, { freq: mtof(58), at: t + 0.16, dur: 0.25, type: 'triangle', gain: 0.12 })
  },

  match: (c, d) => {
    const t = c.currentTime
    ;[72, 76, 79, 84].forEach((n, i) => bell(c, d, mtof(n), t + i * 0.07, 0.5, 0.15))
  },

  chest: (c, d) => {
    const t = c.currentTime
    tone(c, d, { freq: 220, at: t, dur: 0.55, slideTo: 880, gain: 0.1 })
    ;[79, 84, 88, 91, 96].forEach((n, i) => bell(c, d, mtof(n), t + 0.3 + i * 0.07, 0.6, 0.13))
  },

  box: (c, d) => {
    const t = c.currentTime
    tone(c, d, { freq: 180, at: t, dur: 0.7, slideTo: 900, gain: 0.12 })
    ;[79, 84, 88, 91, 96, 100].forEach((n, i) => bell(c, d, mtof(n), t + 0.35 + i * 0.07, 0.7, 0.12))
    ;[72, 76, 79, 84].forEach((n) => bell(c, d, mtof(n), t + 0.95, 1.4, 0.12))
  },

  reward: (c, d) => {
    const t = c.currentTime
    ;[72, 76, 79, 84, 88, 91, 96].forEach((n, i) => {
      tone(c, d, { freq: mtof(n), at: t + i * 0.09, dur: 0.3, type: 'triangle', gain: 0.1 })
      bell(c, d, mtof(n), t + i * 0.09, 0.5, 0.1)
    })
    ;[72, 79, 84, 88].forEach((n) => bell(c, d, mtof(n), t + 0.8, 1.6, 0.13))
  },

  portal: (c, d) => {
    const t = c.currentTime
    noise(c, d, { at: t, dur: 0.8, gain: 0.22, filter: 'bandpass', freq: 300, freqTo: 2600, q: 2 })
    tone(c, d, { freq: 180, at: t, dur: 0.8, slideTo: 700, gain: 0.08 })
  },

  success: (c, d) => {
    const t = c.currentTime
    ;[72, 79, 84, 88].forEach((n, i) => {
      tone(c, d, { freq: mtof(n), at: t + i * 0.1, dur: 0.5, type: 'triangle', gain: 0.14 })
      bell(c, d, mtof(n + 12), t + i * 0.1, 0.6, 0.08)
    })
  },

  confetti: (c, d) => {
    const t = c.currentTime
    noise(c, d, { at: t, dur: 0.25, gain: 0.2, filter: 'lowpass', freq: 1800, freqTo: 400 })
    tone(c, d, { freq: 900, at: t, dur: 0.15, slideTo: 180, gain: 0.12 })
    for (let i = 0; i < 3; i++) {
      const n = PENT[Math.floor(Math.random() * PENT.length)] + 12
      bell(c, d, mtof(n), t + 0.05 + Math.random() * 0.35, 0.5, 0.08)
    }
  },

  finale: (c, d) => {
    const t = c.currentTime
    PENT.slice(0, 9).forEach((n, i) => bell(c, d, mtof(n + 12), t + i * 0.08, 0.8, 0.1))
  },

  // نغمات لغز النجوم: كل دايرة ليها نغمتها
  pad: (c, d, v) => {
    const n = [72, 76, 79, 84][((v % 4) + 4) % 4]
    const t = c.currentTime
    bell(c, d, mtof(n), t, 0.7, 0.22)
    tone(c, d, { freq: mtof(n), at: t, dur: 0.4, type: 'triangle', gain: 0.1 })
  },

  // خطوة رونا. variant: 0 عشب، 1 خشب، 2 رخام
  step: (c, d, v) => {
    const t = c.currentTime
    const j = 0.88 + Math.random() * 0.24 // تنويع بسيط عشان كل خطوة تفرق
    if (v === 1) {
      tone(c, d, { freq: 190 * j, at: t, dur: 0.07, slideTo: 110 * j, type: 'triangle', gain: 0.07 })
      noise(c, d, { at: t, dur: 0.05, gain: 0.05, filter: 'bandpass', freq: 900 * j, q: 1.2 })
    } else if (v === 2) {
      tone(c, d, { freq: 520 * j, at: t, dur: 0.04, slideTo: 330 * j, type: 'triangle', gain: 0.045 })
      noise(c, d, { at: t, dur: 0.035, gain: 0.07, filter: 'bandpass', freq: 2600 * j, q: 2 })
    } else {
      noise(c, d, { at: t, dur: 0.09, gain: 0.07, filter: 'lowpass', freq: 1400 * j, freqTo: 500, q: 0.7 })
      tone(c, d, { freq: 120 * j, at: t, dur: 0.05, slideTo: 80, gain: 0.03 })
    }
  },


}