import type { Metadata } from 'next'
import { Wall } from '@/components/ui'
import { getArtworks } from '@/lib/data'
import { groups } from '@/lib/groups'

export const metadata: Metadata = { title: 'Work' }

export default async function WorkPage() {
  const works = await getArtworks()
  return (
    <>
      <div className="band head">
        <h1>Work</h1>
      </div>
      {groups.map((g) => {
        const set = works.filter((w) => w.group === g.value)
        if (!set.length) return null
        return (
          <section key={g.value} id={g.value} className="band tight">
            <h2>{g.label}</h2>
            <Wall works={set} />
          </section>
        )
      })}
    </>
  )
}
