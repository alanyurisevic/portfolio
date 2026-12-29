# Portfolio

- React 18 + Vite + TypeScript, chosen by Alan. Bun for packages and scripts. GSAP with ScrollTrigger for animation, also his choice; the block canvas, lens shape, hovers and simple fades stay custom or CSS.
- All copy and links live in `src/content/`. Don't invent facts, clients or results.
- `public/boot.js` stays a file: the security policy in `vercel.json` blocks inline scripts.
- Pages are rendered at build time, so nothing outside effects may touch `window`, dates or random values.
- Every moving part must obey the pause button (`isPaused`) and reduced motion.
- Only one layer moves at a time: the page behind an open modal holds still (`useCovered`).
- Before handing over: `bun run check`, then `cd ~/code/page-checks && bun check.ts portfolio` with `bun run preview` running.
- Plan: `PLANS/portfolio.md` (not in git). It predates the approved mockup, so its look and motion section and its choice of Astro no longer apply.
