import { sqliteAdapter } from '@payloadcms/db-sqlite'
import { resendAdapter } from '@payloadcms/email-resend'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import fs from 'fs'
import path from 'path'
import { buildConfig } from 'payload'
import sharp from 'sharp'
import { fileURLToPath } from 'url'

import { Artworks } from './collections/Artworks'
import { Inquiries } from './collections/Inquiries'
import { Media } from './collections/Media'
import { Users } from './collections/Users'
import { About, Commissions, Drawings, Home, Paintings, Replies, Site } from './globals'
import { dataDir, dataWouldBeLost } from './lib/dataDir'
import { sender } from './lib/sender'
import { siteURL } from './lib/siteURL'
import { migrations } from './migrations'

const dirname = path.dirname(fileURLToPath(import.meta.url))
const building = process.env.NEXT_PHASE === 'phase-production-build'

if (!building) {
  if (process.env.NODE_ENV === 'production' && !process.env.PAYLOAD_SECRET) throw new Error('Set PAYLOAD_SECRET before starting the site.')
  if (dataWouldBeLost) throw new Error('Attach a volume to this service, mounted at /data. Without one, every deploy would erase the site.')
  fs.mkdirSync(dataDir, { recursive: true })
}

const from = sender(process.env.EMAIL_FROM)

export default buildConfig({
  serverURL: siteURL,
  admin: {
    user: Users.slug,
    avatar: 'default',
    importMap: { baseDir: dirname },
    meta: { titleSuffix: ' | Nathan Wakeman' },
  },
  collections: [Artworks, Media, Inquiries, Users],
  globals: [Home, Commissions, Drawings, Paintings, About, Replies, Site],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || 'development-only',
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  db: sqliteAdapter({
    client: { url: `file:${path.join(dataDir, 'site.db')}` },
    push: false,
    prodMigrations: migrations,
  }),
  email: process.env.RESEND_API_KEY
    ? resendAdapter({
        apiKey: process.env.RESEND_API_KEY,
        defaultFromName: from.name,
        defaultFromAddress: from.address,
      })
    : undefined,
  graphQL: { disable: true },
  upload: { limits: { fileSize: 40_000_000 } },
  sharp,
})
