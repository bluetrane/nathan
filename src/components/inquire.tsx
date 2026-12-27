export const inquiries = {
  portrait: { page: '/portraits', id: 'inquire', question: 'Who would the portrait be of?', deadline: true },
  drawing: { page: '/drawings', id: 'ask-drawing', question: 'What would you like drawn?', deadline: true },
  painting: { page: '/paintings', id: 'ask-painting', question: 'Which painting caught your eye?', deadline: false },
} as const
export type Kind = keyof typeof inquiries

/** Each kind of work has its own form, so a visitor stays on the page they were sent to. */
export function Inquire({ kind, heading, text, sent }: { kind: Kind; heading: string; text: string; sent?: string | null }) {
  const { id, question, deadline } = inquiries[kind]
  const f = (name: string) => `${id}-${name}`
  return (
    <section className="band split inquire" id={id}>
      <div>
        <h2>{heading}</h2>
        <p>{text}</p>
      </div>
      {sent ? (
        <p className="sent" role="status">
          {sent}
        </p>
      ) : (
        <form action="/inquire" method="post">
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
          <button className="start" type="submit">
            Send to Nathan
          </button>
        </form>
      )}
    </section>
  )
}
