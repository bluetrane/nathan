import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Closeups, Paragraphs, Photo, Placeholder, Start, Wall } from '@/components/ui'
import { getArtwork, getArtworks, isDraftSite, photo } from '@/lib/data'
import { PieceData, pageMeta, pieceDescription, pieceTitle } from '@/lib/seo'

type Props = { params: Promise<{ slug: string }> }

const saleWords: Record<string, string> = { commission: 'Commissioned portrait', available: 'Available', hold: 'On hold', sold: 'Sold' }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const work = await getArtwork((await params).slug)
  if (!work) return {}
  return pageMeta({ path: `/work/${work.slug}`, title: pieceTitle(work), description: pieceDescription(work), image: photo(work.image) })
}

const sectionOf = (group: string) =>
  group === 'portraits' ? { name: 'Portraits', path: '/portraits' } : group === 'drawings' ? { name: 'Ink and watercolor', path: '/drawings' } : { name: 'Paintings', path: '/paintings' }

const day = (d: string) => new Date(d).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' })

export default async function PiecePage({ params }: Props) {
  const work = await getArtwork((await params).slug)
  const image = photo(work?.image)
  if (!work || !image) notFound()

  const portrait = work.group === 'portraits'
  const label = [work.year, work.medium, work.size].filter(Boolean).join(', ')
  const process = (work.process ?? []).filter((p) => photo(p.image) || isDraftSite)
  const home = photo(work.atHome?.image)
  const more = (await getArtworks(work.group)).filter((w) => w.id !== work.id).slice(0, 4)

  return (
    <article>
      <figure className="piece">
        <Photo media={image} sizes="100vw" eager />
      </figure>
      <div className="band about-piece">
        <header>
          <h1>{work.title}</h1>
          <p>{label}</p>
          {work.status && work.status !== 'none' && (
            <p>
              {saleWords[work.status]}
              {work.status === 'available' && work.price ? `, ${work.price}` : ''}
            </p>
          )}
          {portrait ? (
            <Start />
          ) : (
            work.status === 'available' && <a className="start" href="/paintings#ask-painting">Ask about this piece</a>
          )}
        </header>
        <div data-reveal>
          {work.artistNote ? (
            <>
              <h2>Artist’s note</h2>
              <Paragraphs text={work.artistNote} className="note-text" />
            </>
          ) : (
            portrait && isDraftSite && (
              <>
                <h2>Artist’s note</h2>
                <Placeholder>Nathan’s words go here: who this is, what he saw in the moment, and what was hard to get right.</Placeholder>
              </>
            )
          )}
        </div>
      </div>

      {process.length > 0 && (
        <section className="band">
          <h2>Behind the scenes</h2>
          <ol className="process">
            {process.map((p) => {
              const m = photo(p.image)
              return (
                <li key={p.id} data-reveal>
                  {m ? <Photo media={m} sizes="(max-width: 700px) 90vw, 560px" /> : <Placeholder ratio="4 / 3">Photo to come</Placeholder>}
                  <div>
                    <h3>{p.title}</h3>
                    {p.date && <time dateTime={p.date}>{day(p.date)}</time>}
                    <Paragraphs text={p.note} />
                  </div>
                </li>
              )
            })}
          </ol>
        </section>
      )}

      {!!work.details?.length && (
        <section className="band">
          <Closeups work={work}>
            <h2>Up close</h2>
          </Closeups>
        </section>
      )}

      {(home || (portrait && isDraftSite)) && (
        <section className="band">
          <h2>At home</h2>
          {home ? (
            <figure>
              <Photo media={home} sizes="100vw" />
              <figcaption>{work.atHome?.caption}</figcaption>
            </figure>
          ) : (
            <Placeholder ratio="21 / 9">The portrait on the family’s wall</Placeholder>
          )}
        </section>
      )}

      {portrait && (
        <section className="band ask">
          <h2>Have someone in mind?</h2>
          <a href="/portraits#prices">See prices</a>
          <Start />
        </section>
      )}

      {more.length > 0 && (
        <section className="band">
          <h2>{portrait ? 'More portraits' : 'More like this'}</h2>
          <Wall works={more} />
        </section>
      )}
      <PieceData work={work} section={sectionOf(work.group)} />
    </article>
  )
}
