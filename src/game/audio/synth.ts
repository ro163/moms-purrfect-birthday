// أدوات بناء الصوت: نغمة، جرس (علبة موسيقى)، وضوضاء مفلترة

export const mtof = (midi: number) => 440 * Math.pow(2, (midi - 69) / 12)

export interface ToneOpts {
  freq: number
  at: number // وقت البداية (بوقت الـ AudioContext)
  dur: number
  type?: OscillatorType
  gain?: number
  attack?: number
  slideTo?: number
  detune?: number
}

export function tone(ctx: AudioContext, dest: AudioNode, o: ToneOpts) {
  const osc = ctx.createOscillator()
  const g = ctx.createGain()
  osc.type = o.type ?? 'sine'
  osc.frequency.setValueAtTime(o.freq, o.at)
  if (o.slideTo) osc.frequency.exponentialRampToValueAtTime(o.slideTo, o.at + o.dur)
  if (o.detune) osc.detune.value = o.detune

  const peak = Math.max(0.0002, o.gain ?? 0.2)
  const attack = Math.min(o.attack ?? 0.008, o.dur * 0.5)
  g.gain.setValueAtTime(0.0001, o.at)
  g.gain.exponentialRampToValueAtTime(peak, o.at + attack)
  g.gain.exponentialRampToValueAtTime(0.0001, o.at + o.dur)

  osc.connect(g)
  g.connect(dest)
  osc.start(o.at)
  osc.stop(o.at + o.dur + 0.05)
  osc.onended = () => {
    osc.disconnect()
    g.disconnect()
  }
}

// جرس ناعم: النغمة الأساسية + طبقتين أعلى بيخفتوا أسرع
export function bell(ctx: AudioContext, dest: AudioNode, freq: number, at: number, dur: number, gain: number) {
  tone(ctx, dest, { freq, at, dur, gain, attack: 0.004 })
  tone(ctx, dest, { freq: freq * 2, at, dur: dur * 0.6, gain: gain * 0.35, attack: 0.004 })
  tone(ctx, dest, { freq: freq * 3.01, at, dur: dur * 0.3, gain: gain * 0.12, attack: 0.003 })
}

let noiseBuffer: AudioBuffer | null = null
function getNoise(ctx: AudioContext) {
  if (!noiseBuffer || noiseBuffer.sampleRate !== ctx.sampleRate) {
    const buf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
    const data = buf.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
    noiseBuffer = buf
  }
  return noiseBuffer
}

export interface NoiseOpts {
  at: number
  dur: number
  gain?: number
  filter?: BiquadFilterType
  freq?: number
  freqTo?: number
  q?: number
}

export function noise(ctx: AudioContext, dest: AudioNode, o: NoiseOpts) {
  const src = ctx.createBufferSource()
  src.buffer = getNoise(ctx)
  src.loop = true

  const f = ctx.createBiquadFilter()
  f.type = o.filter ?? 'bandpass'
  f.frequency.setValueAtTime(o.freq ?? 1000, o.at)
  if (o.freqTo) f.frequency.exponentialRampToValueAtTime(o.freqTo, o.at + o.dur)
  f.Q.value = o.q ?? 1

  const g = ctx.createGain()
  const peak = Math.max(0.0002, o.gain ?? 0.15)
  g.gain.setValueAtTime(0.0001, o.at)
  g.gain.exponentialRampToValueAtTime(peak, o.at + Math.min(0.02, o.dur / 2))
  g.gain.exponentialRampToValueAtTime(0.0001, o.at + o.dur)

  src.connect(f)
  f.connect(g)
  g.connect(dest)
  src.start(o.at)
  src.stop(o.at + o.dur + 0.05)
  src.onended = () => {
    src.disconnect()
    f.disconnect()
    g.disconnect()
  }
}