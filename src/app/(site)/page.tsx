import { Closeups, Paragraphs, Photo, Slides, Start, Wall } from '@/components/ui'
import { Prices, Steps } from '@/components/commission'
import { cms, getArtworks, photo, visible } from '@/lib/data'
import type { Home } from '@/payload-types'

type Section = NonNullable<Home['sections']>[number]

async function Block({ s }: { s: Section }) {
  switch (s.blockType) {
    case 'closeups': {
      const work = visible(s.artwork)
      if (!work?.details?.length) return null
      return (
        <section className="band">
          <div className="intro" data-reveal>
            <h2>{s.heading}</h2>
            <Paragraphs text={s.text} />
          </div>
          <Closeups work={work} />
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
    case 'steps':
      return (
        <section className="band">
          <div className="intro" data-reveal>
            <h2>{s.heading}</h2>
            <Paragraphs text={s.text} />
          </div>
          <Steps />
        </section>
      )
    case 'prices':
      return (
        <section className="band">
          <div className="intro" data-reveal>
            <h2>{s.heading}</h2>
            <Paragraphs text={s.text} />
          </div>
          <Prices />
          <Start />
        </section>
      )
    case 'gallery': {
      const works = await getArtworks(s.group)
      if (!works.length) return null
      const night = s.group === 'night'
      return (
        <section className={night ? 'band night' : 'band'} data-night={night || undefined}>
          <div className="intro" data-reveal>
            <h2>{s.heading}</h2>
            <Paragraphs text={s.text} />
          </div>
          {night ? <Slides works={works} label={s.heading ?? 'Paintings'} /> : <Wall works={works} />}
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

export default async function HomePage() {
  const home = await (await cms()).findGlobal({ slug: 'home', depth: 2 })
  const work = visible(home.hero?.artwork)
  const image = photo(home.hero?.image) ?? photo(work?.image)
  return (
    <>
      <section className="hero">
        <div className="words">
          <h1>{home.hero?.heading ?? 'Nathan Wakeman'}</h1>
          <Paragraphs text={home.hero?.text} />
          <Start>{home.hero?.button}</Start>
        </div>
        {image && (
          <figure>
            <Photo media={image} sizes="(max-width: 900px) 100vw, 66vw" eager />
            {work && (
              <figcaption>
                <a href={`/work/${work.slug}`}>{work.title}</a>
                {work.year && `, ${work.year}`}
              </figcaption>
            )}
          </figure>
        )}
      </section>
      {home.sections?.map((s) => (
        <Block key={s.id} s={s} />
      ))}
    </>
  )
}
