export type QualityLevel = 'low' | 'medium' | 'high'

const KEY = 'purrfect-birthday-quality-v1'

export interface QualitySettings {
  dpr: number | [number, number] // دقة البكسل (الأعلى أوضح وأتقل)
  shadows: boolean
  shadowMap: number // حجم خريطة الظل
  antialias: boolean // تنعيم الحواف
}

export const QUALITY: Record<QualityLevel, QualitySettings> = {
  high: { dpr: [1, 2], shadows: true, shadowMap: 2048, antialias: true },
  medium: { dpr: [1, 1.5], shadows: true, shadowMap: 1024, antialias: true },
  low: { dpr: 1, shadows: false, shadowMap: 512, antialias: false },
}

function detect(): QualityLevel {
  try {
    const v = window.localStorage.getItem(KEY)
    if (v === 'low' || v === 'medium' || v === 'high') return v
  } catch {
    // تجاهل
  }
  // الموبايل (اللمس) متوسطة، والكمبيوتر عالية
  return window.matchMedia('(pointer: coarse)').matches ? 'medium' : 'high'
}

// بتتحدد مرة واحدة وقت فتح الصفحة (تغييرها بيحتاج إعادة تحميل)
export const qualityLevel: QualityLevel = detect()
export const qualitySettings: QualitySettings = QUALITY[qualityLevel]

export function setQualityAndReload(level: QualityLevel) {
  try {
    window.localStorage.setItem(KEY, level)
  } catch {
    // تجاهل
  }
  window.location.reload()
}