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
