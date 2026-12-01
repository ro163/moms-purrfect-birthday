import { mulberry32 } from '@/game/engine/random'
import type { Mood } from './moods'
import { bell, mtof, tone } from './synth'

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))

// مسار موسيقى واحد بيتولّد لايف: كوردات هادية + باص + لحن بالأجراس + صدى
export class Track {
  private gain: GainNode
  private bellBus: GainNode
  private echoIn: GainNode
  private delay: DelayNode
  private feedback: GainNode
  private lowpass: BiquadFilterNode
  private timer: number | undefined
  private step = 0
  private bar = 0
  private nextTime: number
  private melody: (number | null)[] = []
  private melIdx = 0
  private stopped = false
  private readonly stepDur: number

  constructor(
    private ctx: AudioContext,
    bus: AudioNode,
    private mood: Mood,
  ) {
    this.stepDur = 60 / mood.bpm / 2

    // المستوى العام للمسار (بيطلع بنعومة)
    this.gain = ctx.createGain()
    this.gain.gain.setValueAtTime(0.0001, ctx.currentTime)
    this.gain.gain.exponentialRampToValueAtTime(1, ctx.currentTime + 2)
    this.gain.connect(bus)

    // الصدى
    this.delay = ctx.createDelay(1.5)
    this.delay.delayTime.value = this.stepDur * 3
    this.feedback = ctx.createGain()
    this.feedback.gain.value = 0.38
    this.echoIn = ctx.createGain()
    this.echoIn.gain.value = 0.35
    this.lowpass = ctx.createBiquadFilter()
    this.lowpass.type = 'lowpass'
    this.lowpass.frequency.value = 3200
    this.echoIn.connect(this.delay)
    this.delay.connect(this.lowpass)
    this.lowpass.connect(this.feedback)
    this.feedback.connect(this.delay)
    this.lowpass.connect(this.gain)

    // الأجراس بتروح للمسار مباشرة وللصدى
    this.bellBus = ctx.createGain()
    this.bellBus.connect(this.gain)
    this.bellBus.connect(this.echoIn)

    this.nextTime = ctx.currentTime + 0.15
  }

  start() {
    this.tick()
    this.timer = window.setInterval(() => this.tick(), 120)
  }

  stop() {
    if (this.stopped) return
    this.stopped = true
    window.clearInterval(this.timer)
    const t = this.ctx.currentTime
    this.gain.gain.cancelScheduledValues(t)
    this.gain.gain.setValueAtTime(Math.max(this.gain.gain.value, 0.0001), t)
    this.gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.4)
    window.setTimeout(() => {
      this.gain.disconnect()
      this.bellBus.disconnect()
      this.echoIn.disconnect()
      this.delay.disconnect()
      this.lowpass.disconnect()
      this.feedback.disconnect()
    }, 1800)
  }

  // بنجدول النوتات قدّام شوية عشان التوقيت يبقى ثابت
  private tick() {
    if (this.stopped) return
    const ctx = this.ctx
    if (this.nextTime < ctx.currentTime - 0.3) this.nextTime = ctx.currentTime + 0.05
    while (this.nextTime < ctx.currentTime + 0.5) {
      this.scheduleStep(this.nextTime)
      this.nextTime += this.stepDur
      this.step++
      if (this.step >= this.mood.steps) {
        this.step = 0
        this.bar++
      }
    }
  }

  // لحن الميزان: بيتكرر كل 8 موازين (بنفس البذرة) فيبقى ليه شكل مألوف
  private planMelody() {
    const m = this.mood
    if (this.bar % 8 === 0) this.melIdx = Math.floor(m.scale.length / 2)
    const rng = mulberry32(m.seed + (this.bar % 8) * 977)
    const moves = [-2, -1, -1, 0, 1, 1, 2]
    this.melody = []
    for (let s = 0; s < m.steps; s++) {
      const p = m.melodyChance * (s % 2 === 0 ? 1.4 : 0.6)
      if (rng() < p) {
        this.melIdx = clamp(this.melIdx + moves[Math.floor(rng() * moves.length)], 0, m.scale.length - 1)
        this.melody.push(m.scale[this.melIdx])
      } else {
        rng()
        this.melody.push(null)
      }
    }
  }

  private scheduleStep(t: number) {
    const m = this.mood
    const ctx = this.ctx
    const chord = m.chords[this.bar % m.chords.length]
    const barDur = this.stepDur * m.steps

    if (this.step === 0) {
      this.planMelody()
      // خلفية ناعمة بتدخل ببطء
      chord.forEach((n, i) =>
        tone(ctx, this.gain, {
          freq: mtof(n),
          at: t,
          dur: barDur * 1.05,
          type: 'triangle',
          gain: m.padGain,
          attack: barDur * 0.35,
          detune: (i - 1) * 4,
        }),
      )
    }

    // باص
    if (this.step === 0 || (m.steps === 8 && this.step === 4)) {
      tone(ctx, this.gain, {
        freq: mtof(m.bass[this.bar % m.bass.length]),
        at: t,
        dur: this.stepDur * (this.step === 0 ? 3.5 : 2.2),
        gain: m.bassGain * (this.step === 0 ? 1 : 0.6),
        attack: 0.02,
      })
    }

    // نقر الفالس
    if (m.pluck && (this.step === 2 || this.step === 4)) {
      chord.forEach((n) =>
        tone(ctx, this.gain, {
          freq: mtof(n + 12),
          at: t,
          dur: this.stepDur * 1.3,
          type: 'triangle',
          gain: m.padGain * 0.55,
          attack: 0.01,
        }),
      )
    }

    // اللحن
    const note = this.melody[this.step]
    if (note != null) bell(ctx, this.bellBus, mtof(note), t, this.stepDur * 3.2, m.bellGain)

    // لمعان عالي
    if (m.shimmer && this.step % 2 === 1 && (this.bar * 3 + this.step) % 5 === 0) {
      bell(ctx, this.bellBus, mtof(chord[(this.bar + this.step) % chord.length] + 24), t, this.stepDur * 4, m.bellGain * 0.5)
    }
  }
}