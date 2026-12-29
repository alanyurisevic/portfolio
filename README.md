# Portfolio

Alan Yurisevic's portfolio: a home page and one page per project. On the home page a project opens in a modal; its page is the same content at its own address.

React 18, TypeScript and Vite. The build writes every page out as finished HTML, then React takes over in the browser. GSAP and ScrollTrigger run the animations; hovers, simple fades and the modal are CSS.

## Commands

| Command | What it does |
|---|---|
| `bun install` | Installs packages |
| `bun run dev` | Dev server on http://localhost:5190 |
| `bun run check` | Unit tests, type check and full build |
| `bun run preview` | Serves the built site on http://localhost:5191 |

## Where things are

| To change | Edit |
|---|---|
| Email, LinkedIn, intro text, footer note | `src/content/site.ts` |
| Resume download | replace `public/Alan-Yurisevic-Resume.pdf` |
| Projects and their pages | `src/content/projects.ts` |
| Work experience | `src/content/experience.ts` |
| Client work on the home page | `src/content/clients.ts` |
| Colours, type, spacing | top of `src/styles.css` |
| Motion helpers | `src/lib/motion.ts` |

The home page sections are in `src/pages/Home.tsx`: the opening (`Intro`), client work (`Clients`), the scroll flight through the personal projects (`Worlds`, `Phones`) and work experience (`Experience`). Images and films are in `public/media/`.

The default palette is Vermilion; the switch above the pause button changes to the dark palette, Midnight, and the browser remembers it. Both are at the top of `src/styles.css`.

`bun run dev` can show a panel for trying other colors and fonts: add `?look` to the address. It is never part of a build.

Every moving part stops with the pause button, and visitors who ask for reduced motion get a still version.

## Deploying on Vercel

`vercel.json` holds everything Vercel needs: it installs with Bun, runs `bun run build` and serves `dist/`, with security headers and caching. Import the repo once in Vercel; after that every push to `main` deploys. Commits must carry the personal email, or Vercel blocks the deploy.

## Search engines

The site is open to search engines and AI search. The build writes `sitemap.xml` and gives each page its main address, taken from `url` in `src/content/site.ts`; `public/robots.txt` names the same address.

## Credits

Space Grotesk is under the SIL Open Font License (`public/media/space-grotesk-licence.txt`). NASA imagery and city photographs seen in the Globe Journey pictures are credited on that project's page.
