import type { CSSProperties, ReactNode } from 'react'
import { isDraftSite, photo } from '@/lib/data'
import type { Artwork, Media } from '@/payload-types'

export const file = (name?: string | null) => (name ? `/api/media/file/${encodeURIComponent(name)}` : '')

export function Photo({ media, sizes, eager, className }: { media: Media; sizes: string; eager?: boolean; className?: string }) {
  const versions = [media.sizes?.small, media.sizes?.large, eager ? media.sizes?.wall : null].filter((s) => s?.filename && s.width)
  const largest = versions.at(-1)
  return (
    <img
      className={className}
      src={file(largest?.filename ?? media.filename)}
      srcSet={versions.map((s) => `${file(s!.filename)} ${s!.width}w`).join(', ') || undefined}
      sizes={sizes}
      width={media.width ?? undefined}
      height={media.height ?? undefined}
      alt={media.alt}
      loading={eager ? 'eager' : 'lazy'}
      fetchPriority={eager ? 'high' : undefined}
      decoding="async"
    />
  )
}

/** A labelled gap, shown on the draft site only. */
export function Placeholder({ children, ratio }: { children: ReactNode; ratio?: string }) {
  if (!isDraftSite) return null
  return (
    <div className="placeholder" style={{ aspectRatio: ratio } as CSSProperties}>
      <span>{children}</span>
    </div>
  )
}

export function Paragraphs({ text, className }: { text?: string | null; className?: string }) {
  if (!text) return null
  return (
    <div className={className}>
      {text.split(/\n\s*\n/).map((p, i) => (
        <p key={i}>{p}</p>
      ))}
    </div>
  )
}

function Caption({ work }: { work: Artwork }) {
  const label = [work.medium, work.size].filter(Boolean).join(', ')
  return (
    <span>
      {work.title}
      {label && <small>{label}</small>}
    </span>
  )
}

/** Paintings in rows of equal height. Every piece is shown whole. */
export function Wall({ works }: { works: Artwork[] }) {
  return (
    <ul className="wall">
      {works.map((w) => {
        const m = photo(w.image)
        if (!m?.width || !m.height) return null
        return (
          <li key={w.id} style={{ '--r': m.width / m.height } as CSSProperties} data-reveal>
            <a href={`/work/${w.slug}`}>
              <Photo media={m} sizes="(max-width: 700px) 60vw, 40vw" />
              <Caption work={w} />
            </a>
          </li>
        )
      })}
    </ul>
  )
}

export function Slides({ works, label }: { works: Artwork[]; label: string }) {
  return (
    <div className="slides">
      <ul tabIndex={0} aria-label={label} data-slides>
        {works.map((w) => {
          const m = photo(w.image)
          if (!m) return null
          return (
            <li key={w.id}>
              <a href={`/work/${w.slug}`}>
                <Photo media={m} sizes="(max-width: 700px) 86vw, 900px" />
                <Caption work={w} />
              </a>
            </li>
          )
        })}
      </ul>
      <div className="arrows">
        <button type="button" data-go="-1" aria-label="Previous painting">Previous</button>
        <button type="button" data-go="1" aria-label="Next painting">Next</button>
      </div>
    </div>
  )
}

export function Closeups({ work, children }: { work: Artwork; children?: ReactNode }) {
  const items = (work.details ?? []).flatMap((d) => {
    const m = photo(d.image)
    return m ? [{ m, caption: d.caption, id: d.id }] : []
  })
  if (!items.length) return null
  return (
    <div className="closeups">
      <div className="intro">{children}</div>
      {items.map(({ m, caption, id }) => (
        <figure key={id} data-reveal>
          <div className="window">
            <Photo media={m} sizes="(max-width: 700px) 100vw, 50vw" className="drift" />
          </div>
          {caption && <figcaption>{caption}</figcaption>}
        </figure>
      ))}
    </div>
  )
}

export function Start({ children = 'Start a portrait' }: { children?: ReactNode }) {
  return (
    <a className="start" href="/portraits#inquire">
      {children}
    </a>
  )
}
