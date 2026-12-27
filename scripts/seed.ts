/**
 * Fills an empty site from a folder that is kept OUTSIDE this public repository.
 *   SEED_DIR=/path/to/seed npm run seed
 * The folder holds content.json plus the photos it names.
 */
import config from '@payload-config'
import fs from 'fs'
import path from 'path'
import { getPayload } from 'payload'

const dir = process.env.SEED_DIR
if (!dir) throw new Error('Set SEED_DIR to the folder that holds content.json')

const c = JSON.parse(fs.readFileSync(path.join(dir, 'content.json'), 'utf8'))
const payload = await getPayload({ config })

if ((await payload.count({ collection: 'artworks' })).totalDocs) {
  payload.logger.info('This site already has artwork, so nothing was changed.')
  process.exit(0)
}

const media = new Map<string, number>()
async function photo(p?: { file: string; alt: string }) {
  if (!p) return undefined
  const known = media.get(p.file)
  if (known) return known
  const doc = await payload.create({ collection: 'media', data: { alt: p.alt }, filePath: path.join(dir!, p.file) })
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

const { hero, sections } = c.home
await payload.updateGlobal({
  slug: 'home',
  data: {
    hero: { ...hero, artwork: works.get(hero.artwork) },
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
payload.logger.info(`Added ${works.size} pieces and ${media.size} photos.`)
process.exit(0)
