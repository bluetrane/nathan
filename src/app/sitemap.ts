import type { MetadataRoute } from 'next'
import { getArtworks, photo } from '@/lib/data'
import { base, isIndexable, photoUrl } from '@/lib/seo'

export const dynamic = 'force-dynamic'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!isIndexable) return []
  const works = await getArtworks()
  return [
    ...['', '/portraits', '/drawings', '/paintings', '/about'].map((path) => ({ url: `${base}${path}` })),
    ...works.map((w) => {
      const image = photo(w.image)
      return { url: `${base}/work/${w.slug}`, lastModified: w.updatedAt, images: image ? [photoUrl(image)] : undefined }
    }),
  ]
}
