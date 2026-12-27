import type { CollectionConfig } from 'payload'
import path from 'path'
import { signedIn } from '../access'
import { dataDir } from '../lib/dataDir'

export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'Photo', plural: 'Photos' },
  admin: { group: 'Site', description: 'Every photo on the site. Hidden location data is removed on upload.' },
  // Visitors can load a photo a page shows them, but cannot list the photo library.
  access: { read: ({ req, isReadingStaticFile }) => Boolean(req.user) || Boolean(isReadingStaticFile), create: signedIn, update: signedIn, delete: signedIn },
  upload: {
    staticDir: path.join(dataDir, 'media'),
    // iPhones convert HEIC to JPEG by themselves when only these types are accepted.
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
    // Re-encoding the original strips its metadata, including GPS location.
    resizeOptions: { width: 3000, height: 3000, fit: 'inside', withoutEnlargement: true },
    formatOptions: { format: 'jpeg', options: { quality: 88 } },
    // Photos are large and rarely change, so returning visitors keep them for a day.
    modifyResponseHeaders: ({ headers }) => {
      headers.set('Cache-Control', 'private, max-age=86400')
      return headers
    },
    adminThumbnail: 'small',
    focalPoint: true,
    imageSizes: [
      { name: 'small', width: 720, withoutEnlargement: true, formatOptions: { format: 'webp', options: { quality: 78 } } },
      { name: 'large', width: 1800, withoutEnlargement: true, formatOptions: { format: 'webp', options: { quality: 80 } } },
      { name: 'wall', width: 2880, withoutEnlargement: true, formatOptions: { format: 'webp', options: { quality: 76 } } },
      // For link previews in messages and social apps, which want a light JPEG.
      { name: 'share', width: 1200, withoutEnlargement: true, formatOptions: { format: 'jpeg', options: { quality: 80 } } },
    ],
  },
  fields: [
    {
      name: 'alt',
      label: 'Describe the photo',
      type: 'text',
      required: true,
      admin: { description: 'One sentence, for people who cannot see it and for search engines.' },
    },
  ],
}
