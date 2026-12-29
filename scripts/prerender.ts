// Writes every route into dist as finished HTML, using the server build Vite just made.
import { rm } from 'node:fs/promises'
import { join } from 'node:path'

const root = join(import.meta.dir, '..')
const { pages } = await import(join(root, '.ssr/entry-server.js')) as { pages: { path: string; title: string; description: string; html: string }[] }
const template = await Bun.file(join(root, 'dist/index.html')).text()
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

// Share images need a full address. Vercel supplies the production domain at build time.
const domain = process.env.VERCEL_PROJECT_PRODUCTION_URL
const { site } = await import(join(root, 'src/content/site.ts')) as typeof import('../src/content/site')
const { jobs } = await import(join(root, 'src/content/experience.ts')) as typeof import('../src/content/experience')
// Who the site is about, in the form search engines read. Only facts already on the page.
const person = { '@context': 'https://schema.org', '@type': 'Person', name: site.name, url: `${site.url}/`, jobTitle: site.role, homeLocation: { '@type': 'Place', name: site.area }, sameAs: [site.github, site.linkedin], worksFor: { '@type': 'Organization', name: jobs[0].company } }
const image = domain ? [`<meta property="og:image" content="https://${domain}/og.jpg">`, '<meta name="twitter:card" content="summary_large_image">'] : []

for (const p of pages) {
  const head = [`<title>${esc(p.title)}</title>`, `<meta name="description" content="${esc(p.description)}">`, `<meta property="og:title" content="${esc(p.title)}">`, `<meta property="og:description" content="${esc(p.description)}">`, '<meta property="og:type" content="website">', ...image, ...(p.path === '/404' ? ['<meta name="robots" content="noindex">'] : [`<link rel="canonical" href="${site.url}${p.path}">`, `<meta property="og:url" content="${site.url}${p.path}">`]), ...(p.path === '/' ? [`<script type="application/ld+json">${JSON.stringify(person).replace(/</g, '\\u003c')}</script>`] : [])].join('\n')
  const html = template.replace('<!--head-->', () => head).replace('<!--app-->', () => p.html)
  if (html.includes('<!--app-->') || html.includes('<!--head-->')) throw Error('template markers not filled')
  await Bun.write(join(root, 'dist', p.path === '/404' ? '404.html' : `${p.path}index.html`), html)
}
const urls = pages.filter(p => p.path !== '/404').map(p => `  <url><loc>${site.url}${p.path}</loc></url>`).join('\n')
await Bun.write(join(root, 'dist/sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`)
await rm(join(root, '.ssr'), { recursive: true })
console.log(`${pages.length} pages written`)
if ((await Bun.file(join(root, 'src/content/site.ts')).text()).includes('hello@example.com')) console.warn('NOT READY TO LAUNCH: the email address in src/content/site.ts is still a placeholder')
