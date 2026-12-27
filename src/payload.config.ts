import { sqliteAdapter } from '@payloadcms/db-sqlite'
import { nodemailerAdapter } from '@payloadcms/email-nodemailer'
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
import { About, Commissions, Drawings, Home, Paintings, Site } from './globals'
import { dataDir } from './lib/dataDir'
import { migrations } from './migrations'

const dirname = path.dirname(fileURLToPath(import.meta.url))
const building = process.env.NEXT_PHASE === 'phase-production-build'

if (!building) {
  if (process.env.NODE_ENV === 'production' && !process.env.PAYLOAD_SECRET) throw new Error('Set PAYLOAD_SECRET before starting the site.')
  fs.mkdirSync(dataDir, { recursive: true })
}

export default buildConfig({
  serverURL: process.env.SITE_URL || '',
  admin: {
    user: Users.slug,
    avatar: 'default',
    importMap: { baseDir: dirname },
    meta: { titleSuffix: ' | Nathan Wakeman' },
  },
  collections: [Artworks, Media, Inquiries, Users],
  globals: [Home, Commissions, Drawings, Paintings, About, Site],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || 'development-only',
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  db: sqliteAdapter({
    client: { url: `file:${path.join(dataDir, 'site.db')}` },
    push: false,
    prodMigrations: migrations,
  }),
  email: process.env.SMTP_HOST
    ? nodemailerAdapter({
        defaultFromName: 'Nathan Wakeman',
        defaultFromAddress: process.env.EMAIL_FROM || process.env.SMTP_USER || '',
        transportOptions: {
          host: process.env.SMTP_HOST,
          port: Number(process.env.SMTP_PORT || 587),
          auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
        },
      })
    : undefined,
  graphQL: { disable: true },
  upload: { limits: { fileSize: 40_000_000 } },
  sharp,
})
