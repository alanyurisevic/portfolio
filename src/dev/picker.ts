// A private panel for trying color palettes and fonts. Runs on the dev server only, with ?look in the address.
// The choice is kept in this browser. ?look&palette=cobalt&font=syne in the address picks one directly.
type Colors = { paper: string; ink: string; grey: string; soft: string; accent: string; night: string; mist: string; 'mist-2': string; line: string; glow: string }
const pal = (paper: string, ink: string, grey: string, soft: string, green: string, night: string, mist: string, mist2: string, line: string, lime: string): Colors => ({ paper, ink, grey, soft, accent: green, night, mist, 'mist-2': mist2, line, glow: lime })

const PALETTES: Record<string, { name: string; c: Colors; dark?: boolean }> = {
  evergreen: { name: 'Evergreen', c: pal('#eef1ef', '#0c1411', '#47524d', '#dce2de', '#0b5a3e', '#0a100e', '#e9eeeb', '#97a39d', '#26302c', '#7fe0b0') },
  cobalt: { name: 'Cobalt', c: pal('#eef0f6', '#0b1020', '#474d60', '#dbe0ee', '#1d3fd1', '#080b18', '#e8ebf5', '#969db3', '#242a3e', '#9db4ff') },
  vermilion: { name: 'Vermilion (now)', c: pal('#f2f1f0', '#17110f', '#544c49', '#e2dfdd', '#c2330f', '#120c0a', '#f0ebe9', '#a89e9a', '#332a27', '#ff9d7a') },
  berry: { name: 'Berry', c: pal('#f4eff2', '#1a0b13', '#58474f', '#e6dbe1', '#a3154e', '#13080d', '#f3e9ed', '#ab9aa2', '#35262d', '#ff9fc0') },
  graphite: { name: 'Graphite', c: pal('#f2f2f2', '#0d0d0d', '#4d4d4d', '#dedede', '#151515', '#0a0a0a', '#ededed', '#9c9c9c', '#2b2b2b', '#ffffff') },
  sky: { name: 'Sky', c: pal('#d3e5f5', '#07162a', '#34475d', '#bad3ea', '#0a3a78', '#06101f', '#e4eef8', '#93a5b8', '#1f2e42', '#8fc4ff') },
  marigold: { name: 'Marigold', c: pal('#ffd23f', '#17130a', '#4d3f0f', '#f2bf1f', '#17130a', '#14100a', '#f6efdc', '#aba087', '#352e1f', '#ffd23f') },
  midnight: { name: 'Midnight (dark)', dark: true, c: pal('#0f1513', '#e9eeeb', '#a5b0aa', '#222c28', '#7fe0b0', '#060a08', '#e9eeeb', '#97a39d', '#26302c', '#7fe0b0') },
}

const FONTS: Record<string, { name: string; head: string; body: string; load?: string; css?: string }> = {
  onest: { name: 'Onest', head: 'Onest', body: 'Onest', load: 'family=Onest:wght@100..900' },
  geist: { name: 'Geist', head: 'Geist', body: 'Geist', load: 'family=Geist:wght@100..900' },
  bricolage: { name: 'Bricolage Grotesque', head: 'Bricolage Grotesque', body: 'Bricolage Grotesque', load: 'family=Bricolage+Grotesque:opsz,wght@12..96,200..800' },
  schibsted: { name: 'Schibsted Grotesk', head: 'Schibsted Grotesk', body: 'Schibsted Grotesk', load: 'family=Schibsted+Grotesk:wght@400..900' },
  space: { name: 'Space Grotesk (now)', head: 'Space Grotesk', body: 'Space Grotesk', load: 'family=Space+Grotesk:wght@300..700' },
  syne: { name: 'Syne + Onest', head: 'Syne', body: 'Onest', load: 'family=Syne:wght@400..800' },
  archivo: { name: 'Archivo, wide', head: 'Archivo', body: 'Archivo', load: 'family=Archivo:wdth,wght@62..125,100..900', css: 'font-stretch:118%' },
  unbounded: { name: 'Unbounded + Onest', head: 'Unbounded', body: 'Onest', load: 'family=Unbounded:wght@200..900' },
  instrument: { name: 'Instrument Serif + Sans', head: 'Instrument Serif', body: 'Instrument Sans', load: 'family=Instrument+Serif&family=Instrument+Sans:wght@400..700', css: 'font-weight:400;letter-spacing:-.03em' },
  newsreader: { name: 'Newsreader + Geist', head: 'Newsreader', body: 'Geist', load: 'family=Newsreader:opsz,wght@6..72,200..800&family=Geist:wght@100..900', css: 'font-weight:500;letter-spacing:-.04em' },
  mono: { name: 'Geist Mono + Geist', head: 'Geist Mono', body: 'Geist', load: 'family=Geist+Mono:wght@100..900&family=Geist:wght@100..900' },
}
const PARTS = [['paper', 'Background'], ['accent', 'Accent'], ['ink', 'Text'], ['night', 'Dark section'], ['glow', 'Accent on dark']] as const

type State = { palette: string; font: string; own: Partial<Colors>; open: boolean }
const KEY = 'look-picker-2', url = new URLSearchParams(location.search)
const state: State = { palette: 'vermilion', font: 'space', own: {}, open: innerWidth > 800 }
try { Object.assign(state, JSON.parse(localStorage.getItem(KEY) ?? '{}')) } catch { /* start fresh */ }
if (PALETTES[url.get('palette') ?? '']) { state.palette = url.get('palette')!; state.own = {} }
if (FONTS[url.get('font') ?? '']) state.font = url.get('font')!
if (url.has('closed')) state.open = false

const sheet = document.head.appendChild(document.createElement('style'))
const panel = document.body.appendChild(document.createElement('div'))
panel.className = 'look'
const colors = () => ({ ...PALETTES[state.palette].c, ...state.own })

function paint() {
  const c = colors(), f = FONTS[state.font], dark = PALETTES[state.palette].dark
  if (f.load && !document.querySelector(`link[data-f="${state.font}"]`)) {
    const l = document.createElement('link')
    l.rel = 'stylesheet'; l.dataset.f = state.font; l.href = `https://fonts.googleapis.com/css2?${f.load}&display=swap`
    l.onload = () => document.fonts.load(`600 40px "${f.head}"`).then(() => dispatchEvent(new Event('resize')))
    document.head.append(l)
  }
  const own = state.palette !== 'vermilion' || Object.keys(state.own).length > 0
  sheet.textContent = `
:root{${Object.entries(c).map(([k, v]) => `--${k}:${v}`).join(';')}}
${own ? `.jobs ol::before{background:color-mix(in srgb,var(--ink) 20%,var(--paper))}
@media(prefers-reduced-motion:no-preference){.js .jobs ol>li:not([data-past])::after{border-color:color-mix(in srgb,var(--ink) 35%,var(--paper))}}` : ''}
${dark ? `.jobs ol>li::before,.cue,.pause{background-color:#1a2320}.btn:not(.soft) .roll::before,.btn:not(.soft) .roll::after,.jobs li[data-now] .tags li{color:#0c1411}` : ''}
body{font-family:"${f.body}",system-ui,sans-serif}
h1,h2,h3,.year,.odo,.next strong{font-family:"${f.head}",system-ui,sans-serif}
${f.css ? `:is(h1,h2,h3,.year,.odo,.next strong),h3 b{${f.css.replace(/;|$/g, '!important;')}}` : ''}
.look{position:fixed;z-index:99;right:14px;top:70px;width:236px;max-height:calc(100dvh - 150px);overflow:auto;padding:12px;border-radius:14px;background:#fff;color:#111;font:500 13px/1.3 system-ui,sans-serif;box-shadow:0 10px 40px rgb(0 0 0/.28)}
.look.mini{width:auto;padding:0;border-radius:99px;overflow:visible}
.look *{font-family:inherit}
.look p{margin:12px 0 6px;font-weight:650}.look p:first-child{margin-top:0}
.look button{display:flex;align-items:center;gap:8px;width:100%;padding:6px 8px;border:0;border-radius:8px;background:none;color:inherit;font:inherit;text-align:left;cursor:pointer}
.look button:hover{background:#f0f0f0}.look button[aria-pressed=true]{background:#111;color:#fff}
.look i{display:flex;border-radius:5px;overflow:hidden;box-shadow:0 0 0 1px rgb(128 128 128/.4)}.look i b{width:13px;height:18px}
.look label{display:flex;justify-content:space-between;align-items:center;padding:3px 8px}.look input{width:44px;height:24px;padding:0;border:0;background:none;cursor:pointer}
.look .foot{display:flex;gap:6px;margin-top:10px}.look .foot button{justify-content:center;background:#ececec}
.look.mini button{padding:10px 16px;border-radius:99px;white-space:nowrap}`
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', c.paper)
  localStorage.setItem(KEY, JSON.stringify(state))
  dispatchEvent(new Event('resize'))
}

function button(label: string, act: () => void, on?: boolean, chips?: string[]) {
  const b = document.createElement('button')
  b.type = 'button'
  if (on !== undefined) b.setAttribute('aria-pressed', String(on))
  if (chips) { const i = b.appendChild(document.createElement('i')); chips.forEach(c => { i.appendChild(document.createElement('b')).style.background = c }) }
  b.append(label)
  b.onclick = () => { act(); paint(); draw() }
  return b
}
const title = (t: string) => { const p = document.createElement('p'); p.textContent = t; return p }

function draw() {
  const at = panel.scrollTop
  panel.classList.toggle('mini', !state.open)
  if (!state.open) { panel.replaceChildren(button('Colors and fonts', () => { state.open = true })); return }
  const c = colors(), foot = document.createElement('div')
  foot.className = 'foot'
  foot.append(button('Reset', () => { state.palette = 'vermilion'; state.font = 'space'; state.own = {} }), button('Hide', () => { state.open = false }))
  panel.replaceChildren(
    title('Palette'),
    ...Object.entries(PALETTES).map(([k, p]) => button(p.name, () => { state.palette = k; state.own = {} }, state.palette === k, [p.c.paper, p.c.accent, p.c.ink, p.c.glow])),
    title('Adjust a color'),
    ...PARTS.map(([k, name]) => {
      const l = document.createElement('label'), i = document.createElement('input')
      i.type = 'color'; i.value = c[k]; l.append(name, i)
      i.oninput = () => { state.own[k] = i.value; paint() }
      return l
    }),
    title('Font'),
    ...Object.entries(FONTS).map(([k, f]) => button(f.name, () => { state.font = k }, state.font === k)),
    foot,
  )
  panel.scrollTop = at
}
paint()
draw()

export {}
