import { APIError, type CollectionConfig } from 'payload'
import { publishedOrSignedIn, signedIn } from '../access'
import { groups } from '../lib/groups'

const slugify = (s: string) =>
  s.toLowerCase().normalize('NFKD').replace(/[^\w\s-]/g, '').trim().replace(/[\s_]+/g, '-')

export const Artworks: CollectionConfig = {
  slug: 'artworks',
  labels: { singular: 'Piece', plural: 'Portraits and paintings' },
  defaultSort: 'order',
  orderable: false,
  admin: {
    useAsTitle: 'title',
    group: 'Site',
    defaultColumns: ['title', 'group', 'status', '_status'],
  },
  access: { read: publishedOrSignedIn, create: signedIn, update: signedIn, delete: signedIn },
  versions: { drafts: true, maxPerDoc: 20 },
  hooks: {
    beforeValidate: [
      ({ data }) => {
        if (data && !data.slug && data.title) data.slug = slugify(data.title)
        return data
      },
    ],
    beforeChange: [
      ({ data, originalDoc }) => {
        const doc = { ...originalDoc, ...data }
        if (data._status === 'published' && doc.showsPeople && !doc.permission)
          throw new APIError('Tick "The family has given permission" before you publish this piece.', 400, null, true)
        return data
      },
    ],
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'The piece',
          fields: [
            { name: 'title', type: 'text', required: true },
            { name: 'image', label: 'Finished photo', type: 'upload', relationTo: 'media', required: true },
            { name: 'group', type: 'select', required: true, defaultValue: 'portraits', options: [...groups] },
            {
              type: 'row',
              fields: [
                { name: 'year', type: 'text' },
                { name: 'medium', type: 'text', admin: { placeholder: 'Oil on canvas' } },
                { name: 'size', type: 'text', admin: { placeholder: '30 x 40 in' } },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'status',
                  label: 'For sale?',
                  type: 'select',
                  defaultValue: 'none',
                  options: [
                    { label: 'Do not say', value: 'none' },
                    { label: 'Commission', value: 'commission' },
                    { label: 'Available', value: 'available' },
                    { label: 'On hold', value: 'hold' },
                    { label: 'Sold', value: 'sold' },
                  ],
                },
                { name: 'price', type: 'text', admin: { condition: (d) => d.status === 'available' } },
              ],
            },
          ],
        },
        {
          label: 'Story',
          fields: [
            {
              name: 'artistNote',
              label: "Artist's note",
              type: 'textarea',
              admin: { rows: 8, description: 'Who you painted and what you hoped to catch. Dictating it is fine.' },
            },
            {
              name: 'process',
              label: 'Behind the scenes',
              type: 'array',
              labels: { singular: 'Step', plural: 'Steps' },
              admin: { description: 'Sketches, early layers, details. Drag to reorder.' },
              fields: [
                { name: 'image', type: 'upload', relationTo: 'media' },
                { name: 'title', type: 'text' },
                { name: 'date', type: 'date' },
                { name: 'note', type: 'textarea' },
              ],
            },
            {
              name: 'details',
              label: 'Close-ups',
              type: 'array',
              labels: { singular: 'Close-up', plural: 'Close-ups' },
              fields: [
                { name: 'image', type: 'upload', relationTo: 'media', required: true },
                { name: 'caption', type: 'text' },
              ],
            },
            {
              name: 'atHome',
              label: 'At home with the family',
              type: 'group',
              fields: [
                { name: 'image', type: 'upload', relationTo: 'media' },
                { name: 'caption', type: 'text' },
              ],
            },
          ],
        },
      ],
    },
    { name: 'slug', label: 'Web address', type: 'text', unique: true, index: true, admin: { position: 'sidebar' } },
    { name: 'order', type: 'number', defaultValue: 100, admin: { position: 'sidebar', description: 'Lower numbers come first.' } },
    { name: 'showsPeople', label: 'Shows a real person', type: 'checkbox', defaultValue: true, admin: { position: 'sidebar' } },
    {
      name: 'permission',
      label: 'The family has given permission',
      type: 'checkbox',
      admin: {
        position: 'sidebar',
        condition: (d) => Boolean(d.showsPeople),
        description: 'Published portraits can also turn up in Google image search, so make sure the family is happy with that.',
      },
    },
  ],
}
