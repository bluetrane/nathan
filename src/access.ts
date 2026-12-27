import type { Access } from 'payload'

export const signedIn: Access = ({ req }) => Boolean(req.user)

/** Visitors see published items only. Signed-in users also see drafts. */
export const publishedOrSignedIn: Access = ({ req }) =>
  req.user ? true : { _status: { equals: 'published' } }
