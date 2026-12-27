import { after } from 'next/server'
import { inquiries, type Kind } from '@/components/inquire'
import { cms } from '@/lib/data'
import { emailInquiry, emailReceipt, receiptIsDue } from '@/lib/notify'

const recent = new Map<string, number[]>()
const HOUR = 3_600_000

function tooMany(ip: string) {
  const now = Date.now()
  if (recent.size > 5000) recent.clear()
  const times = (recent.get(ip) ?? []).filter((t) => now - t < HOUR)
  recent.set(ip, [...times, now])
  return times.length >= 6
}

export async function POST(req: Request) {
  const form = await req.formData()
  const get = (k: string, max: number) => String(form.get(k) ?? '').trim().slice(0, max)

  // The page's own script asks for JSON and stays where it is. A plain form post is sent back to the page.
  const script = req.headers.get('accept') === 'application/json'
  const refuse = (problem: string, status: number) => (script ? Response.json({ problem }, { status }) : new Response(problem, { status }))

  const asked = get('about', 20)
  const about: Kind = Object.hasOwn(inquiries, asked) ? (asked as Kind) : 'portrait'
  const thank = (mailed: boolean) =>
    script
      ? Response.json({ mailed })
      : // A relative Location keeps this correct behind Railway's proxy.
        new Response(null, { status: 303, headers: { Location: `${inquiries[about].page}?sent=${mailed ? 'mail' : 1}#${inquiries[about].id}` } })

  if (get('website', 10)) return thank(false)
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0].trim() ?? 'unknown'
  if (tooMany(ip)) return refuse('Too many messages. Please try again in an hour.', 429)

  const data = {
    about,
    name: get('name', 120),
    email: get('email', 200),
    phone: get('phone', 40),
    subject: get('subject', 3000),
    deadline: get('deadline', 120),
  }
  if (!data.name || !data.subject || !/^[^\s@,;<>"]+@[^\s@,;<>"]+\.[^\s@,;<>"]+$/.test(data.email))
    return refuse('Please fill in your name, a working email address, and what you have in mind.', 400)

  // Saved first. The emails follow once the visitor has their answer, so a mail problem never loses a note.
  const mailed = await receiptIsDue(data.email).catch(() => false)
  const saved = await (await cms()).create({ collection: 'inquiries', data })
  after(async () => {
    await emailInquiry(saved).catch((err) => console.error(err))
    if (mailed) await emailReceipt(saved)
  })
  return thank(mailed)
}
