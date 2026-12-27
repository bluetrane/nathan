import type { Metadata } from 'next'
import { Prices, Steps } from '@/components/commission'
import { Paragraphs, Photo } from '@/components/ui'
import { cms, photo } from '@/lib/data'

export const metadata: Metadata = { title: 'Commissions' }

type Props = { searchParams: Promise<{ sent?: string }> }

export default async function CommissionsPage({ searchParams }: Props) {
  const c = await (await cms()).findGlobal({ slug: 'commissions', depth: 1 })
  const sent = (await searchParams).sent === '1'
  const image = photo(c.image)
  return (
    <>
      <div className="band story head">
        <div>
          <h1>{c.heading}</h1>
          <Paragraphs text={c.text} />
        </div>
        {image && (
          <figure>
            <Photo media={image} sizes="(max-width: 900px) 100vw, 55vw" eager />
            {c.imageCaption && <figcaption>{c.imageCaption}</figcaption>}
          </figure>
        )}
      </div>
      <section className="band split">
        <h2>How it works</h2>
        <Steps />
      </section>
      <section className="band split" id="prices">
        <h2>Prices</h2>
        <div>
          <Prices />
          {c.deposit && (
            <div className="deposit">
              <h3>Deposit</h3>
              <Paragraphs text={c.deposit} />
            </div>
          )}
        </div>
      </section>
      {!!c.finishing?.options?.length && (
        <section className="band split">
          <div className="intro">
            <h2>{c.finishing.heading}</h2>
            <Paragraphs text={c.finishing.text} />
          </div>
          <div>
            <ul className="prices">
              {c.finishing.options.map((o) => (
                <li key={o.id} data-reveal>
                  <h3>{o.name}</h3>
                  <p>{o.text}</p>
                  <strong>{o.price}</strong>
                </li>
              ))}
            </ul>
            {c.finishing.note && <p className="note">{c.finishing.note}</p>}
          </div>
        </section>
      )}
      <section className="band split inquire" id="inquire">
        <div>
          <h2>Start a portrait</h2>
          <p>Tell Nathan a little about who you have in mind, or just ask a question. He reads every note himself, and sending one commits you to nothing.</p>
        </div>
        {sent ? (
          <p className="sent" role="status">
            {c.thanks}
          </p>
        ) : (
          <form action="/inquire" method="post">
            <label htmlFor="f-name">Your name</label>
            <input id="f-name" name="name" autoComplete="name" required maxLength={120} />
            <label htmlFor="f-email">Email</label>
            <input id="f-email" name="email" type="email" autoComplete="email" required maxLength={200} />
            <label htmlFor="f-phone">Phone (optional)</label>
            <input id="f-phone" name="phone" type="tel" autoComplete="tel" maxLength={40} />
            <label htmlFor="f-subject">Who would the portrait be of?</label>
            <textarea id="f-subject" name="subject" rows={4} required maxLength={3000} />
            <label htmlFor="f-deadline">Is there a date you need it by? (optional)</label>
            <input id="f-deadline" name="deadline" maxLength={120} />
            <p className="trap" aria-hidden="true">
              <label htmlFor="f-website">Leave this empty</label>
              <input id="f-website" name="website" tabIndex={-1} autoComplete="off" />
            </p>
            <button className="start" type="submit">
              Send to Nathan
            </button>
          </form>
        )}
      </section>
    </>
  )
}
