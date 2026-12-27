import { createHash, timingSafeEqual } from 'crypto'
import { NextResponse, type NextRequest } from 'next/server'

const digest = (s: string) => createHash('sha256').update(s).digest()

/** Keeps a draft site behind one shared password. A public site passes straight through. */
export function proxy(req: NextRequest) {
  if (process.env.DRAFT_SITE !== '1') return NextResponse.next()
  const password = process.env.DRAFT_PASSWORD
  if (!password) {
    if (!process.env.RAILWAY_ENVIRONMENT_NAME) return NextResponse.next()
    return new NextResponse('This draft is closed until DRAFT_PASSWORD is set.', { status: 503 })
  }
  const [scheme, value = ''] = (req.headers.get('authorization') ?? '').split(' ')
  const given = scheme === 'Basic' ? Buffer.from(value, 'base64').toString().split(':').slice(1).join(':') : ''
  if (timingSafeEqual(digest(given), digest(password))) return NextResponse.next()
  return new NextResponse('This draft needs a password.', {
    status: 401,
    headers: { 'WWW-Authenticate': 'Basic realm="Draft site", charset="UTF-8"', 'X-Robots-Tag': 'noindex' },
  })
}

// Railway's health check has no password.
export const config = { matcher: '/((?!health$).*)' }
