import { headers } from 'next/headers'
import { cms } from '@/lib/data'
import { loadContent } from '@/lib/loadContent'

export const dynamic = 'force-dynamic'

const page = (body: string, status = 200) =>
  new Response(
    `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="robots" content="noindex"><title>Load the site</title>
<style>body{font:17px/1.6 system-ui,sans-serif;max-width:34em;margin:12vh auto;padding:0 24px}button{font:inherit;color:#fff;background:#000;border:0;padding:10px 20px;margin-top:20px}button:disabled{opacity:.5}input{font:inherit;display:block;margin-top:20px}</style>${body}</html>`,
    { status, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } },
  )

async function signedIn() {
  const payload = await cms()
  const { user } = await payload.auth({ headers: await headers() })
  return user ? payload : null
}

/** Fills a brand new site from one file: { content, files: { name: base64 } }. It never touches a site that has artwork. */
export async function GET() {
  const payload = await signedIn()
  if (!payload) return page('<h1>Sign in first</h1><p><a href="/admin">Go to the admin</a>, sign in, then come back to this page.</p>', 401)
  if ((await payload.count({ collection: 'artworks' })).totalDocs) return page('<h1>This site is already loaded</h1><p><a href="/">See the site</a></p>')
  return page(`<h1>Load the site</h1><p>Choose the content file. Loading takes a minute or two, so keep this page open.</p>
<form method="post" enctype="multipart/form-data" onsubmit="const b=this.querySelector('button');b.disabled=true;b.textContent='Loading…'"><input type="file" name="file" accept=".json" required aria-label="Content file"><button>Load</button></form>`)
}

export async function POST(req: Request) {
  const payload = await signedIn()
  if (!payload) return page('<h1>Sign in first</h1><p><a href="/admin">Go to the admin</a></p>', 401)
  try {
    const file = (await req.formData()).get('file')
    if (!(file instanceof File)) throw new Error('No file was chosen.')
    const { content, files } = JSON.parse(await file.text())
    const missing = JSON.stringify(content).match(/"file":"[^"]+"/g)?.filter((m) => !files[JSON.parse(`{${m}}`).file])
    if (missing?.length) throw new Error('The file is missing some photos.')
    const result = await loadContent(payload, content, (name) => Buffer.from(files[name], 'base64'))
    return page(`<h1>Done</h1><p>${result}</p><p><a href="/">See the site</a></p>`)
  } catch (err) {
    payload.logger.error({ err, msg: 'The content file could not be loaded' })
    return page('<h1>That did not work</h1><p>The file could not be read, or loading stopped partway. The details are in the site’s logs on Railway.</p>', 400)
  }
}
