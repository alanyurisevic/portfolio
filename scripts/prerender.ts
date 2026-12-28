// Writes every route into dist as finished HTML, using the server build Vite just made.
import { rm } from 'node:fs/promises'
import { join } from 'node:path'

const root = join(import.meta.dir, '..')
const { pages } = await import(join(root, '.ssr/entry-server.js')) as { pages: { path: string; title: string; description: string; html: string }[] }
const template = await Bun.file(join(root, 'dist/index.html')).text()
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

// Share images need a full address. Vercel supplies the production domain at build time.
const domain = process.env.VERCEL_PROJECT_PRODUCTION_URL
const image = domain ? [`<meta property="og:image" content="https://${domain}/og.jpg">`, '<meta name="twitter:card" content="summary_large_image">'] : []

for (const p of pages) {
  const head = [`<title>${esc(p.title)}</title>`, `<meta name="description" content="${esc(p.description)}">`, `<meta property="og:title" content="${esc(p.title)}">`, `<meta property="og:description" content="${esc(p.description)}">`, '<meta property="og:type" content="website">', ...image].join('\n')
  const html = template.replace('<!--head-->', () => head).replace('<!--app-->', () => p.html)
  if (html.includes('<!--app-->') || html.includes('<!--head-->')) throw Error('template markers not filled')
  await Bun.write(join(root, 'dist', p.path === '/404' ? '404.html' : `${p.path}index.html`), html)
}
await rm(join(root, '.ssr'), { recursive: true })
console.log(`${pages.length} pages written`)
if ((await Bun.file(join(root, 'src/content/site.ts')).text()).includes('hello@example.com')) console.warn('NOT READY TO LAUNCH: the email address in src/content/site.ts is still a placeholder')
