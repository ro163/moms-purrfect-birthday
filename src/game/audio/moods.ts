export type MoodId = 'village' | 'love-garden' | 'memory-house' | 'wish-island' | 'birthday-castle'

export interface Mood {
  bpm: number
  steps: number // عدد أنصاف الدقات في الميزان (8 = 4/4، 6 = فالس 3/4)
  chords: number[][] // كوردات الخلفية (midi)
  bass: number[]
  scale: number[] // سلّم اللحن
  melodyChance: number
  padGain: number
  bellGain: number
  bassGain: number
  seed: number
  shimmer: boolean // لمعان عالي (جزيرة الأمنيات)
  pluck: boolean // نقر الفالس (القلعة)
}

export const MOODS: Record<MoodId, Mood> = {
  // قرية القطط: دو ماجور، مرحة
  village: {
    bpm: 96,
    steps: 8,
    chords: [
      [60, 64, 67],
      [57, 60, 64],
      [57, 60, 65],
      [55, 59, 62],
    ],
    bass: [48, 45, 41, 43],
    scale: [72, 74, 76, 79, 81, 84, 86, 88, 91],
    melodyChance: 0.45,
    padGain: 0.05,
    bellGain: 0.13,
    bassGain: 0.14,
    seed: 11,
    shimmer: false,
    pluck: false,
  },
  // حديقة الحب: فا، ناعمة وبطيئة
  'love-garden': {
    bpm: 84,
    steps: 8,
    chords: [
      [60, 65, 69],
      [57, 62, 65],
      [58, 62, 65, 69],
      [60, 64, 67],
    ],
    bass: [41, 38, 46, 36],
    scale: [77, 79, 81, 84, 86, 89, 91, 93],
    melodyChance: 0.4,
    padGain: 0.05,
    bellGain: 0.12,
    bassGain: 0.13,
    seed: 23,
    shimmer: false,
    pluck: false,
  },
  // بيت الذكريات: لا ماينور، علبة موسيقى دافية وهادية
  'memory-house': {
    bpm: 72,
    steps: 8,
    chords: [
      [57, 60, 64],
      [57, 60, 65],
      [60, 64, 67],
      [59, 62, 67],
    ],
    bass: [45, 41, 48, 43],
    scale: [69, 72, 74, 76, 79, 81, 84, 86],
    melodyChance: 0.35,
    padGain: 0.045,
    bellGain: 0.12,
    bassGain: 0.12,
    seed: 37,
    shimmer: false,
    pluck: false,
  },
  // جزيرة الأمنيات: ري ماجور حالم مع لمعان
  'wish-island': {
    bpm: 66,
    steps: 8,
    chords: [
      [62, 66, 69, 73],
      [59, 62, 66, 69],
      [55, 59, 62, 66],
      [57, 61, 64, 69],
    ],
    bass: [38, 35, 43, 45],
    scale: [74, 76, 78, 81, 83, 86, 88, 90, 93],
    melodyChance: 0.3,
    padGain: 0.045,
    bellGain: 0.11,
    bassGain: 0.11,
    seed: 53,
    shimmer: true,
    pluck: false,
  },
  // قلعة عيد الميلاد: صول ماجور، فالس احتفالي
  'birthday-castle': {
    bpm: 112,
    steps: 6,
    chords: [
      [55, 59, 62],
      [57, 62, 66],
      [55, 59, 64],
      [55, 60, 64],
    ],
    bass: [43, 38, 40, 36],
    scale: [79, 81, 83, 86, 88, 91, 93, 95],
    melodyChance: 0.55,
    padGain: 0.04,
    bellGain: 0.13,
    bassGain: 0.14,
    seed: 71,
    shimmer: false,
    pluck: true,
  },
}