import type { Metadata } from 'next'
import { Inquire } from '@/components/inquire'
import { Paragraphs, Slides, Wall } from '@/components/ui'
import { cms, getArtworks } from '@/lib/data'
import { groups } from '@/lib/groups'

export const metadata: Metadata = { title: 'Paintings' }

type Props = { searchParams: Promise<{ sent?: string }> }

export default async function PaintingsPage({ searchParams }: Props) {
  const payload = await cms()
  const p = await payload.findGlobal({ slug: 'paintings' })
  const { thanks } = await payload.findGlobal({ slug: 'commissions' })
  const works = await getArtworks()
  const of = (group: string) => works.filter((w) => w.group === group)
  const night = of('night')
  const sent = (await searchParams).sent === '1'
  return (
    <>
      <div className="band lede">
        <h1>{p.heading}</h1>
        <Paragraphs text={p.text} />
      </div>
      {night.length > 0 && (
        <section className="band night">
          <div className="intro">
            <h2>{p.seriesHeading}</h2>
            <Paragraphs text={p.seriesText} />
          </div>
          <Slides works={night} label={p.seriesHeading ?? 'Paintings'} />
        </section>
      )}
      {groups
        .filter((g) => g.value === 'places' || g.value === 'still-life')
        .map((g) => {
          const set = of(g.value)
          if (!set.length) return null
          return (
            <section key={g.value} className="band">
              <h2>{g.label}</h2>
              <Wall works={set} />
            </section>
          )
        })}
      <Inquire kind="painting" heading={p.askHeading ?? 'Ask about a painting'} text={p.askText ?? ''} sent={sent ? thanks : null} />
    </>
  )
}
