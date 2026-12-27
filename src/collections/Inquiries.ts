import type { CollectionConfig } from 'payload'
import { signedIn } from '../access'

export const Inquiries: CollectionConfig = {
  slug: 'inquiries',
  labels: { singular: 'Inquiry', plural: 'Inquiries' },
  admin: { useAsTitle: 'name', group: 'Inbox', defaultColumns: ['name', 'about', 'subject', 'stage', 'createdAt'] },
  // The public form saves through the server, so nothing here is open to visitors.
  access: { read: signedIn, create: signedIn, update: signedIn, delete: signedIn },
  hooks: {
    afterChange: [
      async ({ doc, operation, req }) => {
        if (operation !== 'create' || !process.env.SMTP_HOST) return
        const site = await req.payload.findGlobal({ slug: 'site', req })
        if (!site.email) return
        try {
          await req.payload.sendEmail({
            to: site.email,
            replyTo: doc.email,
            subject: `New ${doc.about || 'portrait'} inquiry from ${doc.name}`,
            text: [doc.subject, doc.deadline && `Deadline: ${doc.deadline}`, doc.message, `Reply to: ${doc.email} ${doc.phone || ''}`]
              .filter(Boolean)
              .join('\n\n'),
          })
        } catch (err) {
          req.payload.logger.error({ err, msg: 'Inquiry was saved but the email could not be sent' })
        }
      },
    ],
  },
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
