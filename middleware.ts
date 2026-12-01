import { next } from '@vercel/functions'

// الحماية بتشتغل على كل الطلبات، حتى الصور والملفات
export const config = {
  matcher: ['/(.*)'],
}

function unauthorized() {
  return new Response('الموقع ده محتاج كلمة سر 🔒', {
    status: 401,
    headers: {
      'WWW-Authenticate': 'Basic realm="Mom Birthday", charset="UTF-8"',
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  })
}

export default function middleware(request: Request) {
  const expected = process.env.SITE_PASSWORD

  // لو كلمة السر مش متظبطة في Vercel نقفل الموقع بدل ما نسيبه مفتوح
  if (!expected) return unauthorized()

  const header = request.headers.get('authorization') ?? ''
  if (header.startsWith('Basic ')) {
    try {
      const decoded = atob(header.slice(6))
      // اسم المستخدم مش مهم، بنقارن كلمة السر بس
      const password = decoded.slice(decoded.indexOf(':') + 1)
      if (password === expected) return next()
    } catch {
      // تجاهل
    }
  }
  return unauthorized()
}