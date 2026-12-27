import type { Block, Field, GlobalConfig } from 'payload'
import { signedIn } from '../access'
import { groups } from '../lib/groups'

const access = { read: () => true, update: signedIn }
const heading = { name: 'heading', type: 'text' as const }
const text = { name: 'text', type: 'textarea' as const }

const search: Field = {
  name: 'search',
  label: 'In Google and in shared links',
  type: 'group',
  admin: { description: 'Optional. Leave these empty and the site writes them from the page.' },
  fields: [
    { name: 'title', type: 'text', maxLength: 70, admin: { description: 'About 60 characters. Say what the page offers and where.' } },
    { name: 'description', type: 'textarea', maxLength: 200, admin: { description: 'One or two sentences, about 155 characters.' } },
  ],
}

const blocks: Block[] = [
  { slug: 'closeups', labels: { singular: 'Close-ups', plural: 'Close-ups' }, fields: [heading, text, { name: 'artwork', type: 'relationship', relationTo: 'artworks', required: true, admin: { description: 'Uses the close-ups saved on this piece.' } }] },
  { slug: 'story', labels: { singular: 'Family story', plural: 'Family stories' }, fields: [{ name: 'image', type: 'upload', relationTo: 'media', required: true }, heading, text] },
  { slug: 'steps', labels: { singular: 'How it works', plural: 'How it works' }, fields: [
    heading,
    text,
    { name: 'image', type: 'upload', relationTo: 'media' },
    { name: 'steps', type: 'array', maxRows: 3, admin: { description: 'Up to three moments, one short sentence each. The full list lives on the Portraits page.' }, fields: [{ name: 'title', type: 'text', required: true }, text] },
    { name: 'linkLabel', type: 'text', defaultValue: 'How a commission works' },
  ] },
  { slug: 'prices', labels: { singular: 'Prices', plural: 'Prices' }, fields: [heading, text] },
  { slug: 'gallery', labels: { singular: 'Gallery', plural: 'Galleries' }, fields: [heading, text, { name: 'group', type: 'select', required: true, options: [...groups] }, { name: 'linkLabel', label: 'Link to the Paintings page', type: 'text' }] },
  { slug: 'drawings', labels: { singular: 'Ink and watercolor', plural: 'Ink and watercolor' }, fields: [heading, text, { name: 'image', type: 'upload', relationTo: 'media' }, { name: 'linkLabel', type: 'text', defaultValue: 'See ink and watercolor' }] },
  { slug: 'letter', labels: { singular: 'Quote', plural: 'Quotes' }, fields: [{ name: 'quote', type: 'textarea', required: true }, { name: 'by', type: 'text' }, { name: 'linkLabel', type: 'text', defaultValue: 'Read the letter' }] },
]

export const Home: GlobalConfig = {
  slug: 'home',
  label: 'Homepage',
  access,
  admin: { group: 'Site' },
  fields: [
    {
      name: 'hero',
      type: 'group',
      fields: [
        { name: 'artwork', label: 'Lead piece', type: 'relationship', relationTo: 'artworks', required: true },
        { name: 'image', label: 'Use a different photo (optional)', type: 'upload', relationTo: 'media' },
        { name: 'heading', type: 'text', required: true },
        text,
        { name: 'button', type: 'text', defaultValue: 'Start a portrait' },
      ],
    },
    { name: 'sections', type: 'blocks', blocks, admin: { description: 'Drag to reorder. Delete a section to hide it.' } },
    search,
  ],
}

export const Commissions: GlobalConfig = {
  slug: 'commissions',
  label: 'Portraits and prices',
  access,
  admin: { group: 'Site' },
  fields: [
    heading,
    text,
    { name: 'image', type: 'upload', relationTo: 'media' },
    { name: 'imageCaption', label: 'Caption under the photo', type: 'text' },
    {
      name: 'steps',
      label: 'How Nathan works',
      type: 'array',
      fields: [{ name: 'title', type: 'text', required: true }, text],
    },
    {
      name: 'prices',
      type: 'array',
      fields: [
        { name: 'name', type: 'text', required: true },
        { name: 'detail', type: 'text' },
        { name: 'size', type: 'text' },
        { name: 'price', type: 'text', required: true },
      ],
    },
    { name: 'priceNote', type: 'textarea' },
    { name: 'deposit', label: 'Deposit policy', type: 'textarea' },
    {
      name: 'finishing',
      label: 'Framing and delivery',
      type: 'group',
      fields: [
        heading,
        text,
        { name: 'options', type: 'array', fields: [{ name: 'name', type: 'text', required: true }, text, { name: 'price', type: 'text' }] },
        { name: 'note', type: 'textarea' },
      ],
    },
    search,
  ],
}

const ask = [
  { name: 'askHeading', label: 'Heading beside the form', type: 'text' as const },
  { name: 'askText', label: 'Text beside the form', type: 'textarea' as const },
]

export const Drawings: GlobalConfig = {
  slug: 'drawings',
  label: 'Ink and watercolor',
  access,
  admin: { group: 'Site' },
  fields: [
    heading,
    text,
    {
      name: 'kinds',
      label: 'What Nathan draws',
      labels: { singular: 'Kind of drawing', plural: 'Kinds of drawing' },
      type: 'array',
      fields: [
        { name: 'title', type: 'text', required: true },
        text,
        { name: 'price', type: 'text', admin: { description: 'Leave empty to say nothing about price.' } },
        { name: 'image', label: 'Example', type: 'upload', relationTo: 'media' },
        { name: 'hidden', label: 'Hide this for now', type: 'checkbox', defaultValue: false, admin: { description: 'Keeps the words here but takes them off the site. Untick it when there is a picture to show.' } },
      ],
    },
    ...ask,
    search,
  ],
}

export const Paintings: GlobalConfig = {
  slug: 'paintings',
  label: 'Paintings',
  access,
  admin: { group: 'Site' },
  fields: [heading, text, { name: 'seriesHeading', label: 'Night scenes heading', type: 'text' }, { name: 'seriesText', label: 'Night scenes text', type: 'textarea' }, ...ask, search],
}

export const About: GlobalConfig = {
  slug: 'about',
  label: 'About Nathan',
  access,
  admin: { group: 'Site' },
  fields: [heading, text, { name: 'photo', type: 'upload', relationTo: 'media' }, { name: 'letterHeading', type: 'text' }, { name: 'letter', type: 'textarea', admin: { rows: 20 } }, { name: 'letterBy', type: 'text' }, search],
}

export const Site: GlobalConfig = {
  slug: 'site',
  label: 'Contact details',
  access,
  admin: { group: 'Settings' },
  fields: [
    { name: 'description', label: 'Description for search engines', type: 'textarea' },
    { name: 'email', label: 'Send inquiries to', type: 'email', access: { read: ({ req }) => Boolean(req.user) } },
    { name: 'instagram', type: 'text', admin: { description: 'The full address, starting with https://' } },
    { name: 'area', label: 'Where Nathan works', type: 'text', defaultValue: 'Atlanta, Georgia', admin: { description: 'Shown at the foot of every page, and told to search engines.' } },
  ],
}

export const Replies: GlobalConfig = {
  slug: 'replies',
  label: 'Thank-you messages',
  access: { read: signedIn, update: signedIn },
  admin: { group: 'Inbox', description: 'What people see and receive as soon as they send you a note.' },
  fields: [
    { name: 'windowHeading', label: 'Heading on the site', type: 'text', required: true, defaultValue: () => 'Thank you. I’m so glad you wrote.' },
    {
      name: 'windowText',
      label: 'Message on the site',
      type: 'textarea',
      required: true,
      defaultValue: () => `It means a lot to me when someone stops to look at my work and wants to know more, and I don’t take it lightly.

I’ll read your note myself and write back to you within 48 hours. I’m looking forward to hearing more about what you have in mind.

Nathan`,
      admin: { rows: 7, description: 'Opens in a window over the page. A line about the confirmation email is added when one is sent.' },
    },
    { name: 'receipt', label: 'Send a confirmation email', type: 'checkbox', defaultValue: true, admin: { description: 'At most one a day to the same address.' } },
    { name: 'emailSubject', label: 'Email subject', type: 'text', required: true, defaultValue: () => 'Your note reached me, thank you' },
    {
      name: 'emailText',
      label: 'Email message',
      type: 'textarea',
      required: true,
      defaultValue: () => `Your note has reached me, and I’m grateful you took the time to write it.

If you don’t have it all worked out yet, that’s fine. A rough idea is plenty to start with, and we can talk it through together.

I’ll read what you wrote and write back to you myself within 48 hours. I’m looking forward to it.

Warmly,
Nathan`,
      admin: { rows: 10, description: 'Begins with "Hello" and their name. A line at the end says it was sent automatically and that replies to it do not reach you.' },
    },
  ],
}
