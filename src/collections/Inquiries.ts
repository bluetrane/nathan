import type { CollectionConfig } from 'payload'
import { signedIn } from '../access'

export const Inquiries: CollectionConfig = {
  slug: 'inquiries',
  labels: { singular: 'Inquiry', plural: 'Inquiries' },
  admin: { useAsTitle: 'name', group: 'Inbox', defaultColumns: ['name', 'about', 'subject', 'stage', 'emailed', 'createdAt'] },
  // The public form saves through the server, so nothing here is open to visitors.
  access: { read: signedIn, create: signedIn, update: signedIn, delete: signedIn },
  fields: [
    {
      name: 'stage',
      type: 'select',
      defaultValue: 'new',
      options: ['new', 'replied', 'booked', 'painting', 'delivered', 'closed'].map((v) => ({
        label: v[0].toUpperCase() + v.slice(1),
        value: v,
      })),
      admin: { position: 'sidebar' },
    },
    {
      name: 'emailed',
      label: 'Email to you',
      type: 'select',
      options: [
        { label: 'Sent', value: 'sent' },
        { label: 'Could not be sent', value: 'failed' },
      ],
      admin: { position: 'sidebar', readOnly: true, description: 'Empty means no email has gone out. The inquiry is saved here either way.' },
    },
    {
      name: 'receipt',
      label: 'Confirmation to them',
      type: 'select',
      options: [
        { label: 'Sent', value: 'sent' },
        { label: 'Could not be sent', value: 'failed' },
      ],
      admin: { position: 'sidebar', readOnly: true, description: 'Empty means none was sent, for example because they had one in the last day.' },
    },
    {
      name: 'about',
      type: 'select',
      defaultValue: 'portrait',
      options: [
        { label: 'A portrait', value: 'portrait' },
        { label: 'Ink and watercolor', value: 'drawing' },
        { label: 'A painting', value: 'painting' },
      ],
    },
    { name: 'name', type: 'text', required: true },
    { name: 'email', type: 'email', required: true },
    { name: 'phone', type: 'text' },
    { name: 'subject', label: 'What they would like', type: 'text' },
    { name: 'deadline', type: 'text' },
    { name: 'message', type: 'textarea' },
    { name: 'notes', label: 'Your private notes', type: 'textarea' },
  ],
}
