import type { Metadata } from 'next'
import { file } from '@/components/ui'
import type { Artwork, Media } from '@/payload-types'
import { cms, isDraftSite, photo } from './data'
import { siteURL } from './siteURL'

/** Every address search engines see starts here. */
export const base = siteURL || 'http://localhost:3000'

/** Search engines are welcome only on the finished site at its own address, never on a draft or a temporary host. */
export const isIndexable = !isDraftSite && !/^(localhost|127\.0\.0\.1|.*\.railway\.app)$/.test(new URL(base).hostname)

const absolute = (path: string) => `${base}${path === '/' ? '' : path}`

/** The same photo address the page itself shows, so search engines see one copy. */
export const photoUrl = (m: Media) => absolute(file(m.sizes?.large?.filename ?? m.filename))

/** Cuts at a word, at about the length a search result shows. */
export function excerpt(text?: string | null, max = 158) {
  const flat = text?.replace(/\s+/g, ' ').trim()
  if (!flat || flat.length <= max) return flat || undefined
  return `${flat.slice(0, max).replace(/[\s,.;:]+\S*$/, '')}…`
}

/** " in Atlanta", from "Where Nathan works" in the admin. */
export async function inCity() {
  const { area } = await (await cms()).findGlobal({ slug: 'site' })
  return area ? ` in ${area.split(',')[0]}` : ''
}

type Page = {
  path: string
  title: string
  description?: string | null
  image?: Media | null
  search?: { title?: string | null; description?: string | null } | null
}

/** Title, description, canonical address and link preview for one page. Words set in the admin win. */
export function pageMeta({ path, title, description, image, search }: Page): Metadata {
  const words = search?.title || title
  const about = search?.description || excerpt(description)
  const full = words.includes('Nathan Wakeman') ? words : `${words} | Nathan Wakeman`
  const share = image?.sizes?.share?.filename ? image.sizes.share : image
  return {
    title: { absolute: full },
    description: about,
    alternates: { canonical: absolute(path) },
    openGraph: {
      type: 'website',
      siteName: 'Nathan Wakeman',
      locale: 'en_US',
      url: absolute(path),
      title: full,
      description: about,
      images: share?.filename
        ? [{ url: absolute(file(share.filename)), width: share.width ?? undefined, height: share.height ?? undefined, alt: image?.alt }]
        : undefined,
    },
    twitter: { card: 'summary_large_image' },
  }
}

/** "Night path, painting in pastel" */
export function pieceTitle({ title, group, medium }: Artwork) {
  const m = medium?.toLowerCase()
  if (group === 'drawings') return `${title}, ${m || 'ink and watercolor'}`
  const noun = group === 'portraits' ? 'portrait' : 'painting'
  return `${title}, ${m ? `${noun} in ${m}` : noun}`
}

export function pieceDescription(work: Artwork) {
  if (work.artistNote) return work.artistNote
  const facts = [work.medium, work.size, work.year].filter(Boolean).join(', ')
  return [photo(work.image)?.alt, facts, 'By Nathan Wakeman'].filter(Boolean).map((s) => `${s}.`).join(' ')
}

function JsonLd({ data }: { data: object }) {
  const json = JSON.stringify({ '@context': 'https://schema.org', ...data }).replace(/</g, '\\u003c')
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />
}

const nathan = { '@id': `${base}/#nathan` }

/** Who the site is about. Goes on every page. */
export async function ArtistData() {
  const site = await (await cms()).findGlobal({ slug: 'site' })
  return (
    <JsonLd
      data={{
        '@graph': [
          {
            '@type': 'Person',
            ...nathan,
            name: 'Nathan Wakeman',
            jobTitle: 'Portrait painter',
            description: site.description || undefined,
            url: base,
            sameAs: site.instagram ? [site.instagram] : undefined,
          },
          { '@type': 'WebSite', '@id': `${base}/#website`, name: 'Nathan Wakeman', url: base, publisher: nathan },
        ],
      }}
    />
  )
}

/** A kind of commission. Prices stay on the page, so there is one place to change them. */
export async function ServiceData({ path, name, type }: { path: string; name: string; type: string }) {
  const { area } = await (await cms()).findGlobal({ slug: 'site' })
  return <JsonLd data={{ '@type': 'Service', name, serviceType: type, url: absolute(path), provider: nathan, areaServed: area || undefined }} />
}

export function PieceData({ work, section }: { work: Artwork; section: { name: string; path: string } }) {
  const url = absolute(`/work/${work.slug}`)
  const image = photo(work.image)
  return (
    <JsonLd
      data={{
        '@graph': [
          {
            '@type': 'VisualArtwork',
            name: work.title,
            url,
            description: excerpt(pieceDescription(work)),
            creator: nathan,
            artMedium: work.medium || undefined,
            size: work.size || undefined,
            dateCreated: work.year || undefined,
            image: image && {
              '@type': 'ImageObject',
              contentUrl: photoUrl(image),
              caption: image.alt,
              creator: nathan,
              creditText: 'Nathan Wakeman',
              copyrightNotice: '© Nathan Wakeman',
            },
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: section.name, item: absolute(section.path) },
              { '@type': 'ListItem', position: 2, name: work.title, item: url },
            ],
          },
        ],
      }}
    />
  )
}
