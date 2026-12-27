import { createHash, timingSafeEqual } from 'crypto'
import { NextResponse, type NextRequest } from 'next/server'

const digest = (s: string) => createHash('sha256').update(s).digest()

/**
 * The admin accepts a save only from the one address in SITE_URL. The site can also be open at its Railway
 * address, so a request from a page to its own host goes on without its Origin, and Payload checks the
 * browser's Sec-Fetch-Site instead. Requests from any other site keep their Origin and are still refused.
 */
function pass(req: NextRequest) {
  const origin = req.headers.get('origin')
  if (!origin || !URL.canParse(origin) || new URL(origin).host !== req.headers.get('host')) return NextResponse.next()
  const headers = new Headers(req.headers)
  headers.delete('origin')
  return NextResponse.next({ request: { headers } })
}

/** Keeps a draft site behind one shared password. A public site passes straight through. */
export function proxy(req: NextRequest) {
  if (process.env.DRAFT_SITE !== '1') return pass(req)
  const password = process.env.DRAFT_PASSWORD
  if (!password) {
    if (!process.env.RAILWAY_ENVIRONMENT_NAME) return pass(req)
    return new NextResponse('This draft is closed until DRAFT_PASSWORD is set.', { status: 503 })
  }
  const [scheme, value = ''] = (req.headers.get('authorization') ?? '').split(' ')
  const given = scheme === 'Basic' ? Buffer.from(value, 'base64').toString().split(':').slice(1).join(':') : ''
  if (timingSafeEqual(digest(given), digest(password))) return pass(req)
  return new NextResponse('This draft needs a password.', {
    status: 401,
    headers: { 'WWW-Authenticate': 'Basic realm="Draft site", charset="UTF-8"', 'X-Robots-Tag': 'noindex' },
  })
}

// Railway's health check has no password.
export const config = { matcher: '/((?!health$).*)' }
