/**
 * Saves the running draft site as one self-contained page for private review.
 *   npm run build && npm start, then: node scripts/preview.mjs
 * Output goes to ./preview, which git ignores because it contains the artwork.
 */
import fs from 'fs'
import path from 'path'

const base = process.env.SITE_URL || 'http://localhost:3000'
const out = path.resolve('preview')
fs.rmSync(out, { recursive: true, force: true })
fs.mkdirSync(path.join(out, 'files'), { recursive: true })

const get = async (u) => {
  const r = await fetch(new URL(u, base))
  if (!r.ok) throw new Error(`${r.status} ${u}`)
  return r
}
const saved = new Map()
async function save(u) {
  if (!saved.has(u)) {
    const name = `${saved.size + 1}${path.extname(u)}`
    saved.set(u, `files/${name}`)
    fs.writeFileSync(path.join(out, 'files', name), Buffer.from(await (await get(u)).arrayBuffer()))
  }
  return saved.get(u)
}

const pages = new Map()
const queue = ['/']
let shell = ''
while (queue.length) {
  const url = queue.shift()
  if (pages.has(url)) continue
  const html = await (await get(url)).text()
  shell ||= html
  pages.set(url, html.match(/<main id="main">([\s\S]*?)<\/main>/)[1])
  for (const [, href] of html.matchAll(/<a [^>]*href="(\/[^"#]*)/g)) if (!pages.has(href)) queue.push(href)
}

const id = (u) => (u === '/' ? 'home' : u.slice(1).replaceAll('/', '-'))
const relink = (h) =>
  h
    .replace(/<script\b[\s\S]*?<\/script>/g, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replaceAll('href="/commissions#inquire"', 'href="#inquire"')
    .replaceAll('href="/commissions#prices"', 'href="#prices"')
    .replace(/href="(\/[^"#]*)"/g, (_, u) => `href="#${id(u)}"`)

let css = ''
for (const [, href] of shell.matchAll(/<link rel="stylesheet" href="([^"]+)"/g)) {
  let text = await (await get(href)).text()
  for (const [whole, u] of text.matchAll(/url\(["']?([^"')]+)["']?\)/g))
    if (!u.startsWith('data:')) {
      // Fonts go inline, because a sandboxed preview frame may refuse to load them as files.
      const font = Buffer.from(await (await get(new URL(u, new URL(href, base)).pathname)).arrayBuffer())
      text = text.replaceAll(whole, `url(data:font/woff2;base64,${font.toString('base64')})`)
    }
  css += text
}

const header = relink(shell.match(/<header[\s\S]*?<\/header>/)[0])
const footer = relink(shell.match(/<footer>[\s\S]*?<\/footer>/)[0])
let body = ''
for (const [url, main] of pages) body += `<div class="view" data-view="${id(url)}"${url === '/' ? '' : ' hidden'}>${relink(main)}</div>\n`
for (const u of new Set(body.match(/\/api\/media\/file\/[^\s",]+/g))) body = body.replaceAll(u, await save(u))

fs.writeFileSync(
  path.join(out, 'index.html'),
  `<!DOCTYPE html>
<html lang="en" class="${shell.match(/<html[^>]*class="([^"]*)"/)[1]}">
<head>
<meta charset="utf-8">
<title>Nathan Wakeman site draft</title>
<meta name="claude:search" content="A design draft of a portrait painter's website, with a homepage, a gallery of paintings, a page for each piece, commission prices and an inquiry form. White gallery walls, thin sans serif headings and black buttons.">
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>${css}
.view[hidden] { display: none }</style>
</head>
<body>
${header}
<main id="main">
${body}</main>
${footer}
<script>${fs.readFileSync('public/motion.js', 'utf8')}</script>
<script>
{
  const views = [...document.querySelectorAll('.view')]
  // Links open a page at the top. Back and forward return to where the reader was.
  const parts = { inquire: 'commissions', prices: 'commissions' }
  const here = () => location.hash.slice(1) || 'home'
  const places = {}
  let now = here()
  let fresh = true
  history.scrollRestoration = 'manual'
  document.addEventListener('click', (e) => {
    if (e.target.closest('a[href^="#"]')) { places[now] = scrollY; fresh = true }
  })
  const show = () => {
    const want = here()
    const name = parts[want] ?? want
    const view = views.find((v) => v.dataset.view === name)
    if (!view) return
    views.forEach((v) => { v.hidden = v !== view })
    document.querySelector('.menu').open = false
    scrollTo(0, fresh ? 0 : (places[want] ?? 0))
    if (fresh && parts[want]) document.getElementById(want).scrollIntoView()
    now = want
    fresh = false
    dispatchEvent(new Event('scroll'))
  }
  addEventListener('hashchange', () => (document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches ? document.startViewTransition(show) : show()))
  show()
  document.querySelector('form').addEventListener('submit', (e) => {
    e.preventDefault()
    e.target.outerHTML = '<p class="sent" role="status">This is a draft, so nothing was sent. On the real site, this note goes straight to Nathan.</p>'
  })
}
</script>
</body>
</html>
`,
)
console.log(`${pages.size} pages, ${saved.size} files`)
