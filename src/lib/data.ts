import config from '@payload-config'
import { getPayload } from 'payload'
import type { Artwork, Media } from '@/payload-types'

export const isDraftSite = process.env.DRAFT_SITE === '1'

export const cms = () => getPayload({ config })

/** Resolves a relation to a piece, or null if it is missing or not published. */
export const visible = (a: number | Artwork | null | undefined): Artwork | null =>
  a && typeof a === 'object' && (isDraftSite || a._status === 'published') ? a : null

export const photo = (m: number | Media | null | undefined): Media | null =>
  m && typeof m === 'object' ? m : null

export async function getArtworks(group?: Artwork['group']) {
  const payload = await cms()
  const { docs } = await payload.find({
    collection: 'artworks',
    draft: isDraftSite,
    depth: 1,
    limit: 200,
    sort: 'order',
    where: {
      ...(isDraftSite ? {} : { _status: { equals: 'published' } }),
      ...(group ? { group: { equals: group } } : {}),
    },
  })
  return docs
}

export async function getArtwork(slug: string) {
  const payload = await cms()
  const { docs } = await payload.find({
    collection: 'artworks',
    draft: isDraftSite,
    depth: 1,
    limit: 1,
    where: { slug: { equals: slug }, ...(isDraftSite ? {} : { _status: { equals: 'published' } }) },
  })
  return docs[0] ?? null
}
