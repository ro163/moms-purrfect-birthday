// بيحوّل مسار ملف جوه public لرابط صح (حتى لو الموقع في فولدر فرعي)
export const assetUrl = (path: string) => `${import.meta.env.BASE_URL}${path.replace(/^\//, '')}`