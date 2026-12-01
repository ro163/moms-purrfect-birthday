import type { MoodId } from './moods'
import type { SfxKey } from './sfx'

// لو عايزة تستخدمي ملفات صوت حقيقية بدل الصوت المؤلَّف بالكود:
// حطي الملف في public/sounds/ واكتبي مساره هنا. وأي حاجة مش مكتوبة هنا بتفضل بالصوت المؤلَّف.
// (اتأكدي من ترخيص أي ملف قبل ما تستخدميه)

export const soundFiles: Partial<Record<SfxKey, string>> = {
  // مثال: collect: 'sounds/collect.mp3',
}

export const musicFiles: Partial<Record<MoodId, string>> = {
  // مثال: village: 'sounds/village.mp3',
}