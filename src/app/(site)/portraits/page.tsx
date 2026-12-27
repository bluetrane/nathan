import type { Metadata } from 'next'
import { Prices, Steps } from '@/components/commission'
import { Inquire } from '@/components/inquire'
import { Paragraphs, Photo, Wall } from '@/components/ui'
import { cms, getArtworks, photo } from '@/lib/data'
import { inCity, pageMeta, ServiceData } from '@/lib/seo'

export async function generateMetadata(): Promise<Metadata> {
  const c = await (await cms()).findGlobal({ slug: 'commissions', depth: 1 })
  return pageMeta({ path: '/portraits', title: `Family portrait paintings${await inCity()}`, description: c.text, image: photo(c.image), search: c.search })
}

type Props = { searchParams: Promise<{ sent?: string }> }

export default async function PortraitsPage({ searchParams }: Props) {
  const c = await (await cms()).findGlobal({ slug: 'commissions', depth: 1 })
  const sent = (await searchParams).sent === '1'
  const image = photo(c.image)
  const [lead, ...others] = await getArtworks('portraits')
  const leadImage = photo(lead?.image)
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
      {lead && leadImage && (
        <section className="band story">
          <figure data-reveal>
            <a href={`/work/${lead.slug}`}>
              <Photo media={leadImage} sizes="(max-width: 900px) 100vw, 55vw" />
            </a>
          </figure>
          <div data-reveal>
            <h2>{lead.title}</h2>
            <p>{[lead.medium, lead.size, lead.year].filter(Boolean).join(', ')}</p>
            <p>
              <a href={`/work/${lead.slug}`}>See how it was made</a>
            </p>
          </div>
        </section>
      )}
      {others.length > 0 && (
        <section className="band">
          <h2>More portraits</h2>
          <Wall works={others} />
        </section>
      )}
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
              <h3>Deposit and refunds</h3>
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
      <Inquire
        kind="portrait"
        heading="Start a portrait"
        text="Tell Nathan a little about who you have in mind, or just ask a question. He reads every note himself, and sending one commits you to nothing."
        sent={sent ? c.thanks : null}
      />
      <ServiceData path="/portraits" name="Painted portraits" type="Commissioned portrait painting" />
    </>
  )
}
