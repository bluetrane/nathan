import { inquiries, type Kind } from '@/components/inquire'
import { cms } from '@/lib/data'

const recent = new Map<string, number[]>()
const HOUR = 3_600_000

function tooMany(ip: string) {
  const now = Date.now()
  if (recent.size > 5000) recent.clear()
  const times = (recent.get(ip) ?? []).filter((t) => now - t < HOUR)
  recent.set(ip, [...times, now])
  return times.length >= 6
}

// A relative Location keeps this correct behind Railway's proxy.
const go = (to: string) => new Response(null, { status: 303, headers: { Location: to } })

export async function POST(req: Request) {
  const form = await req.formData()
  const get = (k: string, max: number) => String(form.get(k) ?? '').trim().slice(0, max)

  const asked = get('about', 20)
  const about: Kind = Object.hasOwn(inquiries, asked) ? (asked as Kind) : 'portrait'
  const thanks = `${inquiries[about].page}?sent=1#${inquiries[about].id}`

  if (get('website', 10)) return go(thanks)
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0].trim() ?? 'unknown'
  if (tooMany(ip)) return new Response('Too many messages. Please try again in an hour.', { status: 429 })

  const data = {
    about,
    name: get('name', 120),
    email: get('email', 200),
    phone: get('phone', 40),
    subject: get('subject', 3000),
    deadline: get('deadline', 120),
  }
  if (!data.name || !data.subject || !/^\S+@\S+\.\S+$/.test(data.email))
    return new Response('Please go back and fill in your name, email, and what you have in mind.', { status: 400 })

  await (await cms()).create({ collection: 'inquiries', data })
  return go(thanks)
}
