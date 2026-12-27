import { cms } from '@/lib/data'
import { siteURL } from '@/lib/siteURL'
import type { Inquiry } from '@/payload-types'

const kinds = { portrait: 'portrait', drawing: 'ink and watercolor', painting: 'painting' }
const escape = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const pause = (ms: number) => new Promise((done) => setTimeout(done, ms))

/**
 * Emails an inquiry that is already saved, to the address under Contact details.
 * The result is recorded on the inquiry, so one that never reached the inbox is easy to spot.
 */
export async function emailInquiry(doc: Inquiry) {
  const payload = await cms()
  const { email: to } = await payload.findGlobal({ slug: 'site' })
  const record = (emailed: 'sent' | 'failed') => payload.update({ collection: 'inquiries', id: doc.id, data: { emailed } })

  if (!process.env.RESEND_API_KEY || !to) {
    payload.logger.warn('Inquiry saved but not emailed: set RESEND_API_KEY, and "Send inquiries to" in Contact details')
    return
  }

  const kind = kinds[doc.about ?? 'portrait']
  const text = [
    `${doc.name} wrote to you about ${kind === 'ink and watercolor' ? 'an ink and watercolor drawing' : `a ${kind}`}.`,
    doc.subject,
    doc.deadline && `Needed by: ${doc.deadline}`,
    [`Email: ${doc.email}`, doc.phone && `Phone: ${doc.phone}`].filter(Boolean).join('\n'),
    `Reply to this email to answer ${doc.name}.`,
    siteURL && `Saved at ${siteURL}/admin/collections/inquiries/${doc.id}`,
  ]
    .filter(Boolean)
    .join('\n\n')

  for (const wait of [0, 5_000, 30_000]) {
    await pause(wait)
    try {
      await payload.sendEmail({
        to,
        replyTo: doc.email,
        subject: `New ${kind} inquiry from ${doc.name.replace(/\s+/g, ' ')}`,
        text,
        html: `<div style="font: 16px/1.5 sans-serif; white-space: pre-wrap">${escape(text)}</div>`,
      })
      await record('sent')
      return
    } catch (err) {
      payload.logger.error({ err, msg: `Inquiry ${doc.id} is saved, but the email did not go out` })
    }
  }
  await record('failed')
}

const DAY = 86_400_000

/**
 * Anyone can type in someone else's address, so an address gets one confirmation a day,
 * and a flood of notes cannot use up the day's email allowance that Nathan's own copies need.
 */
export async function receiptIsDue(email: string) {
  const payload = await cms()
  if (!process.env.RESEND_API_KEY || !(await payload.findGlobal({ slug: 'replies' })).receipt) return false
  const { docs } = await payload.find({
    collection: 'inquiries',
    where: { receipt: { equals: 'sent' }, createdAt: { greater_than: new Date(Date.now() - DAY).toISOString() } },
    limit: 30,
    depth: 0,
  })
  return docs.length < 30 && !docs.some((d) => d.email.toLowerCase() === email.toLowerCase())
}

/** Thanks the person who wrote. It repeats nothing they typed except a name, and only if it reads like one. */
export async function emailReceipt(doc: Inquiry) {
  const payload = await cms()
  const words = await payload.findGlobal({ slug: 'replies' })
  const name = /^[\p{L}\p{M}'’. -]{1,40}$/u.test(doc.name) && !/\.\S/.test(doc.name) ? ` ${doc.name}` : ''
  const message = `Hello${name},\n\n${words.emailText.trim()}`
  const small =
    'This confirmation was sent automatically, so a reply to it will not reach Nathan. He will write to you from his own address. If you did not write to him, you can ignore this email.'
  let receipt: 'sent' | 'failed' = 'sent'
  try {
    await payload.sendEmail({
      to: doc.email,
      subject: words.emailSubject,
      text: `${message}\n\n--\n${small}`,
      html: `<div style="font: 16px/1.6 sans-serif; max-width: 34em"><div style="white-space: pre-wrap">${escape(message)}</div><p style="margin-top: 32px; font-size: 13px; color: #6b6968">${small}</p></div>`,
      // Tells out-of-office replies and other robots not to answer.
      headers: { 'Auto-Submitted': 'auto-replied', 'X-Auto-Response-Suppress': 'All' },
    })
  } catch (err) {
    receipt = 'failed'
    payload.logger.error({ err, msg: `The confirmation for inquiry ${doc.id} did not go out` })
  }
  await payload.update({ collection: 'inquiries', id: doc.id, data: { receipt } })
}
