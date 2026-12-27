import type { MetadataRoute } from 'next'
import { base, isIndexable } from '@/lib/seo'

// The address is known where the site runs, not where it is built.
export const dynamic = 'force-dynamic'

export default function robots(): MetadataRoute.Robots {
  return {
    // Photos are served from under /api, so they need their own line.
    // Draft pages stay readable here so that crawlers can see their "noindex".
    rules: { userAgent: '*', allow: ['/', '/api/media/file/'], disallow: ['/admin', '/api/'] },
    sitemap: isIndexable ? `${base}/sitemap.xml` : undefined,
  }
}
