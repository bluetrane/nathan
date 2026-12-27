import type { Metadata, Viewport } from 'next'
import { Jost } from 'next/font/google'
import type { ReactNode } from 'react'
import { Start } from '@/components/ui'
import { cms } from '@/lib/data'
import { ArtistData, base, isIndexable } from '@/lib/seo'
import './site.css'

const sans = Jost({ subsets: ['latin'], variable: '--sans' })

export const dynamic = 'force-dynamic'
export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#ffffff' }

export async function generateMetadata(): Promise<Metadata> {
  const site = await (await cms()).findGlobal({ slug: 'site' })
  return {
    metadataBase: new URL(base),
    title: { default: 'Nathan Wakeman, portrait painter', template: '%s | Nathan Wakeman' },
    description: site.description,
    robots: isIndexable ? { index: true, follow: true, 'max-image-preview': 'large' } : { index: false, follow: false },
  }
}

const links = [
  ['/portraits', 'Portraits'],
  ['/drawings', 'Ink and watercolor'],
  ['/paintings', 'Paintings'],
  ['/about', 'About'],
]

export default async function Layout({ children }: { children: ReactNode }) {
  const site = await (await cms()).findGlobal({ slug: 'site' })
  const nav = links.map(([href, label]) => (
    <a key={href} href={href}>
      {label}
    </a>
  ))
  return (
    // motion.js adds a class to <html> before React runs.
    <html lang="en" className={sans.variable} suppressHydrationWarning>
      <head>
        <script src="/motion.js" defer />
      </head>
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        <header className="top">
          <a className="name" href="/">
            Nathan Wakeman
          </a>
          <nav aria-label="Main">
            {nav}
            <Start />
          </nav>
          <details className="menu">
            <summary>Menu</summary>
            <div>
              {nav}
              <Start />
            </div>
          </details>
        </header>
        <main id="main">{children}</main>
        <footer>
          <a className="name" href="/">
            Nathan Wakeman
          </a>
          <div>{nav}</div>
          <div>
            {site.instagram && <a href={site.instagram}>Instagram</a>}
            {site.area && <small>Portrait painter, {site.area}</small>}
            <small>All work © Nathan Wakeman</small>
          </div>
        </footer>
        <ArtistData />
      </body>
    </html>
  )
}
