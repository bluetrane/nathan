import type { Metadata } from 'next'
import type { CSSProperties } from 'react'
import { Closeups, Paragraphs, Photo, Placeholder, Slides, Start, Wall } from '@/components/ui'
import { Prices } from '@/components/commission'
import { cms, getArtworks, photo, visible } from '@/lib/data'
import { inCity, pageMeta } from '@/lib/seo'
import type { Home } from '@/payload-types'

type Section = NonNullable<Home['sections']>[number]

async function Block({ s }: { s: Section }) {
  switch (s.blockType) {
    case 'closeups': {
      const work = visible(s.artwork)
      if (!work?.details?.length) return null
      return (
        <section className="band">
          <Closeups work={work}>
            <h2>{s.heading}</h2>
            <Paragraphs text={s.text} />
          </Closeups>
        </section>
      )
    }
    case 'story': {
      const m = photo(s.image)
      if (!m) return null
      return (
        <section className="band story">
          <div className="window" data-reveal>
            <Photo media={m} sizes="(max-width: 900px) 100vw, 55vw" />
          </div>
          <div data-reveal>
            <h2>{s.heading}</h2>
            <Paragraphs text={s.text} />
          </div>
        </section>
      )
    }
    case 'steps': {
      const m = photo(s.image)
      return (
        <section className="band meeting">
          <div className="intro">
            <h2>{s.heading}</h2>
            <Paragraphs text={s.text} />
          </div>
          {m && (
            <figure data-reveal>
              <Photo media={m} sizes="(max-width: 900px) 100vw, 58vw" />
            </figure>
          )}
          <ol>
            {s.steps?.map((step) => (
              <li key={step.id} data-reveal>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>
          {s.linkLabel && <a href="/portraits">{s.linkLabel}</a>}
        </section>
      )
    }
    case 'prices':
      return (
        <section className="band split">
          <div className="intro">
            <h2>{s.heading}</h2>
            <Paragraphs text={s.text} />
          </div>
          <div>
            <Prices />
            <Start />
          </div>
        </section>
      )
    case 'gallery': {
      const works = await getArtworks(s.group)
      if (!works.length) return null
      const night = s.group === 'night'
      return (
        <section className={night ? 'band night' : 'band'}>
          <div className="intro">
            <h2>{s.heading}</h2>
            <Paragraphs text={s.text} />
          </div>
          {night ? <Slides works={works} label={s.heading ?? 'Paintings'} /> : <Wall works={works} />}
          {s.linkLabel && (
            <a className="onward" href="/paintings">
              {s.linkLabel}
            </a>
          )}
        </section>
      )
    }
    case 'drawings': {
      const m = photo(s.image)
      return (
        <section className="band story">
          <figure data-reveal>
            {m ? <Photo media={m} sizes="(max-width: 900px) 100vw, 55vw" /> : <Placeholder ratio="4 / 3">A drawing in ink and watercolor</Placeholder>}
          </figure>
          <div data-reveal>
            <h2>{s.heading}</h2>
            <Paragraphs text={s.text} />
            {s.linkLabel && (
              <a className="onward" href="/drawings">
                {s.linkLabel}
              </a>
            )}
          </div>
        </section>
      )
    }
    case 'letter':
      return (
        <section className="band letter" data-reveal>
          <blockquote>
            <p>{s.quote}</p>
          </blockquote>
          <p>{s.by}</p>
          {s.linkLabel && <a href="/about">{s.linkLabel}</a>}
        </section>
      )
  }
}

export async function generateMetadata(): Promise<Metadata> {
  const payload = await cms()
  const home = await payload.findGlobal({ slug: 'home', depth: 2 })
  const site = await payload.findGlobal({ slug: 'site' })
  return pageMeta({
    path: '/',
    title: `Nathan Wakeman, family portrait painter${await inCity()}`,
    description: site.description,
    image: photo(home.hero?.image) ?? photo(visible(home.hero?.artwork)?.image),
    search: home.search,
  })
}

export default async function HomePage() {
  const home = await (await cms()).findGlobal({ slug: 'home', depth: 2 })
  const work = visible(home.hero?.artwork)
  const image = photo(home.hero?.image) ?? photo(work?.image)
  return (
    <>
      <section className="hero">
        {image && (
          <figure style={{ '--r': (image.width ?? 4) / (image.height ?? 3) } as CSSProperties}>
            <Photo media={image} sizes="100vw" eager />
            {work && (
              <figcaption>
                <a href={`/work/${work.slug}`}>{work.title}</a>
                <span>{[work.medium, work.size, work.year].filter(Boolean).join(', ')}</span>
              </figcaption>
            )}
          </figure>
        )}
        <div className="words" data-reveal>
          <h1>{home.hero?.heading ?? 'Nathan Wakeman'}</h1>
          <Paragraphs text={home.hero?.text} />
          <Start>{home.hero?.button}</Start>
        </div>
      </section>
      {home.sections?.map((s) => (
        <Block key={s.id} s={s} />
      ))}
    </>
  )
}
