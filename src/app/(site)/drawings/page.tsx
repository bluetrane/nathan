import type { Metadata } from 'next'
import { Inquire } from '@/components/inquire'
import { Paragraphs, Photo, Placeholder, Wall } from '@/components/ui'
import { cms, getArtworks, isDraftSite, photo } from '@/lib/data'
import { pageMeta, ServiceData } from '@/lib/seo'

export async function generateMetadata(): Promise<Metadata> {
  const d = await (await cms()).findGlobal({ slug: 'drawings', depth: 1 })
  return pageMeta({ path: '/drawings', title: 'House portraits in ink and watercolor', description: d.text, image: photo(d.kinds?.find((k) => !k.hidden && k.image)?.image), search: d.search })
}

type Props = { searchParams: Promise<{ sent?: string }> }

export default async function DrawingsPage({ searchParams }: Props) {
  const payload = await cms()
  const d = await payload.findGlobal({ slug: 'drawings', depth: 1 })
  const { thanks } = await payload.findGlobal({ slug: 'commissions' })
  const works = await getArtworks('drawings')
  const kinds = d.kinds?.filter((k) => !k.hidden) ?? []
  const sent = (await searchParams).sent === '1'
  return (
    <>
      <div className="band lede">
        <h1>{d.heading}</h1>
        <div>
          <Paragraphs text={d.text} />
          <a className="start" href="/drawings#ask-drawing">
            Ask about a drawing
          </a>
        </div>
      </div>
      <div className="kinds">
        {kinds.map((k) => {
          const m = photo(k.image)
          return (
            <section key={k.id} className="band story">
              <figure data-reveal>
                {m ? <Photo media={m} sizes={kinds.length === 1 ? '100vw' : '(max-width: 900px) 100vw, 55vw'} eager={kinds.length === 1} /> : <Placeholder ratio="4 / 3">{`An example to come: ${k.title.toLowerCase()}`}</Placeholder>}
              </figure>
              <div data-reveal>
                <h2>{k.title}</h2>
                <Paragraphs text={k.text} />
                {(k.price || isDraftSite) && <p className="price">{k.price || 'Price to come'}</p>}
              </div>
            </section>
          )
        })}
      </div>
      {works.length > 0 && (
        <section className="band">
          <h2>More in watercolor</h2>
          <Wall works={works} />
        </section>
      )}
      <Inquire kind="drawing" heading={d.askHeading ?? 'Ask about a drawing'} text={d.askText ?? ''} sent={sent ? thanks : null} />
      <ServiceData path="/drawings" name="Ink and watercolor drawings" type="Commissioned house portraits in ink and watercolor" />
    </>
  )
}
