import type { Payload } from 'payload'

/** Fills an empty site. The words and photos come from outside this public repository. */
export async function loadContent(payload: Payload, c: any, read: (file: string) => Buffer | Promise<Buffer>) {
  if ((await payload.count({ collection: 'artworks' })).totalDocs) return 'This site already has artwork, so nothing was changed.'

  const media = new Map<string, number>()
  async function photo(p?: { file: string; alt: string }) {
    if (!p) return undefined
    const known = media.get(p.file)
    if (known) return known
    const data = await read(p.file)
    const doc = await payload.create({ collection: 'media', data: { alt: p.alt }, file: { name: p.file, data, size: data.length, mimetype: 'image/jpeg' } })
    media.set(p.file, doc.id)
    return doc.id
  }

  const works = new Map<string, number>()
  for (const [i, a] of c.artworks.entries()) {
    const { image, details = [], process: steps = [], atHome, ...rest } = a
    const doc = await payload.create({
      collection: 'artworks',
      draft: Boolean(rest.showsPeople),
      data: {
        ...rest,
        order: (i + 1) * 10,
        image: await photo(image),
        details: await Promise.all(details.map(async (d: any) => ({ caption: d.caption, image: await photo(d) }))),
        process: await Promise.all(steps.map(async (s: any) => ({ title: s.title, note: s.note, image: await photo(s.image) }))),
        atHome: atHome && { image: await photo(atHome.image), caption: atHome.caption },
        // Pieces that show people stay drafts until someone ticks the permission box.
        _status: rest.showsPeople ? 'draft' : 'published',
      },
    })
    works.set(doc.slug!, doc.id)
  }

  const { hero, sections, search } = c.home
  await payload.updateGlobal({
    slug: 'home',
    data: {
      hero: { ...hero, artwork: works.get(hero.artwork) },
      search,
      sections: await Promise.all(
        sections.map(async (s: any) => ({ ...s, artwork: s.artwork && works.get(s.artwork), image: await photo(s.image) })),
      ),
    } as any,
  })
  await payload.updateGlobal({ slug: 'commissions', data: { ...c.commissions, image: await photo(c.commissions.image) } })
  await payload.updateGlobal({
    slug: 'drawings',
    data: { ...c.drawings, kinds: await Promise.all(c.drawings.kinds.map(async (k: any) => ({ ...k, image: await photo(k.image) }))) },
  })
  await payload.updateGlobal({ slug: 'paintings', data: c.paintings })
  await payload.updateGlobal({ slug: 'about', data: { ...c.about, photo: await photo(c.about.photo) } })
  await payload.updateGlobal({ slug: 'site', data: c.site })
  return `Added ${works.size} pieces and ${media.size} photos.`
}
