import { Paragraphs } from '@/components/ui'
import { cms } from '@/lib/data'

export const inquiries = {
  portrait: { page: '/portraits', id: 'inquire', question: 'Who would the portrait be of?', deadline: true },
  drawing: { page: '/drawings', id: 'ask-drawing', question: 'What would you like drawn?', deadline: true },
  painting: { page: '/paintings', id: 'ask-painting', question: 'Which painting caught your eye?', deadline: false },
} as const
export type Kind = keyof typeof inquiries

/** What `?sent=` says in the address when a form is sent without JavaScript. */
export type Sent = { sent?: string }

/** The thank-you window. motion.js opens it over the page; without JavaScript it shows in place, above the form. */
async function Thanks({ sent }: Sent) {
  const words = await (await cms()).findGlobal({ slug: 'replies' })
  return (
    <dialog className="thanks" aria-labelledby="thanks-heading" open={sent === '1' || sent === 'mail'}>
      <form method="dialog">
        <h2 id="thanks-heading">{words.windowHeading}</h2>
        <Paragraphs text={words.windowText} />
        <p className="mailed" hidden={sent === '1'}>
          A short confirmation is on its way to your email too. If you don’t see it, have a look in your spam folder.
        </p>
        <button className="start">Close</button>
      </form>
    </dialog>
  )
}

/** Each kind of work has its own form, so a visitor stays on the page they were sent to. */
export function Inquire({ kind, heading, text, sent }: { kind: Kind; heading: string; text: string } & Sent) {
  const { id, question, deadline } = inquiries[kind]
  const f = (name: string) => `${id}-${name}`
  return (
    <section className="band split inquire" id={id}>
      <div>
        <h2>{heading}</h2>
        <p>{text}</p>
      </div>
      <div>
        <Thanks sent={sent} />
        <form action="/inquire" method="post" data-inquire>
          <input type="hidden" name="about" value={kind} />
          <label htmlFor={f('name')}>Your name</label>
          <input id={f('name')} name="name" autoComplete="name" required maxLength={120} />
          <label htmlFor={f('email')}>Email</label>
          <input id={f('email')} name="email" type="email" autoComplete="email" required maxLength={200} />
          <label htmlFor={f('phone')}>Phone (optional)</label>
          <input id={f('phone')} name="phone" type="tel" autoComplete="tel" maxLength={40} />
          <label htmlFor={f('subject')}>{question}</label>
          <textarea id={f('subject')} name="subject" rows={4} required maxLength={3000} />
          {deadline && (
            <>
              <label htmlFor={f('deadline')}>Is there a date you need it by? (optional)</label>
              <input id={f('deadline')} name="deadline" maxLength={120} />
            </>
          )}
          <p className="trap" aria-hidden="true">
            <label htmlFor={f('website')}>Leave this empty</label>
            <input id={f('website')} name="website" tabIndex={-1} autoComplete="off" />
          </p>
          <p className="problem" role="alert" />
          <button className="start" type="submit">
            Send to Nathan
          </button>
        </form>
      </div>
    </section>
  )
}
