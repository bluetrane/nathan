import type { Metadata, Viewport } from 'next'
import { Hanken_Grotesk, Ibarra_Real_Nova } from 'next/font/google'
import type { ReactNode } from 'react'
import { Start } from '@/components/ui'
import { cms, isDraftSite } from '@/lib/data'
import './site.css'

const display = Ibarra_Real_Nova({ subsets: ['latin'], style: ['normal', 'italic'], variable: '--display' })
const body = Hanken_Grotesk({ subsets: ['latin'], variable: '--body' })

export const dynamic = 'force-dynamic'
export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#f6f6f4' }

export async function generateMetadata(): Promise<Metadata> {
  const site = await (await cms()).findGlobal({ slug: 'site' })
  return {
    metadataBase: process.env.SITE_URL ? new URL(process.env.SITE_URL) : undefined,
    title: { default: 'Nathan Wakeman, portrait painter', template: '%s | Nathan Wakeman' },
    description: site.description,
    robots: isDraftSite ? { index: false, follow: false } : undefined,
  }
}

const links = [
  ['/work', 'Work'],
  ['/commissions', 'Commissions'],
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
    <html lang="en" className={`${display.variable} ${body.variable}`} suppressHydrationWarning>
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
            <small>All paintings © Nathan Wakeman</small>
          </div>
        </footer>
      </body>
    </html>
  )
}
