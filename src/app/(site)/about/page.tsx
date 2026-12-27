import type { Metadata } from 'next'
import { Paragraphs, Photo, Placeholder, Start } from '@/components/ui'
import { cms, isDraftSite, photo } from '@/lib/data'
import { inCity, pageMeta } from '@/lib/seo'

export async function generateMetadata(): Promise<Metadata> {
  const a = await (await cms()).findGlobal({ slug: 'about', depth: 1 })
  return pageMeta({ path: '/about', title: `About Nathan Wakeman, portrait painter${await inCity()}`, description: a.text || 'The story behind the painter, with a letter from the cousin he grew up with.', image: photo(a.photo), search: a.search })
}

export default async function AboutPage() {
  const a = await (await cms()).findGlobal({ slug: 'about', depth: 1 })
  const m = photo(a.photo)
  return (
    <>
      <div className="band story head">
        <div>
          <h1>{a.heading}</h1>
          {a.text ? <Paragraphs text={a.text} /> : <Placeholder>A few lines from Nathan about why he paints people.</Placeholder>}
          <Start />
        </div>
        {(m || isDraftSite) && (
          <div className="window">
            {m ? <Photo media={m} sizes="(max-width: 900px) 100vw, 55vw" eager /> : <Placeholder ratio="4 / 5">Nathan at work in the studio</Placeholder>}
          </div>
        )}
      </div>
      {a.letter && (
        <section className="band long-letter">
          <h2>{a.letterHeading}</h2>
          <Paragraphs text={a.letter} />
          <p className="by">{a.letterBy}</p>
        </section>
      )}
    </>
  )
}
