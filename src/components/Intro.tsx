import { useEffect, useRef, useState } from 'react'
import { site } from '../content/site'
import { clamp, isPaused, land, mix, soft, span, useFrame } from '../lib/motion'
import { Button, Link, Split } from './Text'
import { GlobeVideo } from './Video'

// Each piece moves from its place on the first screen to its place beside the intro text.
// x, y and width are hundredths of the design box; r is degrees; depth sets how far it lifts and follows the pointer.
type Spot = { x: number; y: number; w: number; r: number }
const spot = (x: number, y: number, w: number, r: number): Spot => ({ x, y, w, r })
const PIECES = [
  { id: 'screen', from: spot(42, 24, 36, 0), to: spot(3, 6, 38, -2), depth: .5, ratio: .67 },
  { id: 'vedp', from: spot(66, 38, 30, 4), to: spot(22, 29, 34, 3), depth: .9, ratio: .67 },
  { id: 'phone', from: spot(36, 28, 13, -6), to: spot(6, 26, 14, -5), depth: 1.3, ratio: 2.1 },
]

function Clock() {
  const [now, setNow] = useState('')
  useEffect(() => {
    const f = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour: 'numeric', minute: '2-digit' })
    const tick = () => setNow(f.format(new Date()))
    tick()
    const id = setInterval(tick, 10_000)
    return () => clearInterval(id)
  }, [])
  return <p>Eastern Time <time>{now}</time></p>
}

export function Intro() {
  const intro = useRef<HTMLDivElement>(null), box = useRef<HTMLDivElement>(null), top = useRef<HTMLElement>(null)
  const lede = useRef<HTMLDivElement>(null), name = useRef<HTMLDivElement>(null), about = useRef<HTMLElement>(null)
  const els = useRef<Record<string, HTMLDivElement | null>>({})
  const s = useRef({ pinned: false, unit: 0, run: 1, start: 0, p: -1, born: 0, px: 0, py: 0, tx: 0, ty: 0, ratio: {} as Record<string, number> })

  useEffect(() => {
    const st = s.current, root = document.documentElement
    const measure = () => {
      const pinned = root.classList.contains('pin')
      const all = [top.current, lede.current, name.current, about.current, ...Object.values(els.current)]
      if (st.pinned && !pinned) { all.forEach(e => e?.removeAttribute('style')); box.current?.classList.remove('ready') }
      st.pinned = pinned
      if (!pinned || !box.current || !intro.current) return
      st.unit = box.current.offsetWidth / 100
      st.start = intro.current.offsetTop
      st.run = intro.current.offsetHeight - innerHeight
      for (const q of PIECES) {
        const el = els.current[q.id]
        if (!el) continue
        el.style.width = Math.max(q.from.w, q.to.w) * st.unit + 'px'
        st.ratio[q.id] = el.offsetHeight / el.offsetWidth || q.ratio
      }
    }
    const move = (e: PointerEvent) => { if (e.pointerType === 'mouse') { st.tx = e.clientX / innerWidth - .5; st.ty = e.clientY / innerHeight - .5 } }
    measure()
    const mo = new MutationObserver(measure)
    mo.observe(root, { attributeFilter: ['class'] })
    addEventListener('resize', measure)
    addEventListener('pointermove', move, { passive: true })
    return () => { mo.disconnect(); removeEventListener('resize', measure); removeEventListener('pointermove', move) }
  }, [])

  useFrame((t, dt) => {
    const st = s.current
    if (!st.pinned || !top.current || !lede.current || !name.current || !about.current || !box.current) return
    st.born ||= t
    if (st.p >= 0 && scrollY > st.start + st.run + innerHeight) return
    const target = clamp((scrollY - st.start) / st.run)
    st.p = st.p < 0 ? target : st.p + (target - st.p) * (1 - Math.exp(-dt / 70))
    const follow = 1 - Math.exp(-dt / 160), still = isPaused()
    st.px += ((still ? 0 : st.tx) - st.px) * follow
    st.py += ((still ? 0 : st.ty) - st.py) * follow
    const { p, unit: u } = st

    const up = soft(span(p, 0, .34)), gone = p > .2 ? 'hidden' : ''
    name.current.style.transform = `translateY(${-up * 26 * u}px)`
    name.current.style.opacity = String(1 - span(p, .1, .3))
    for (const e of [top.current, lede.current]) { e.style.opacity = String(1 - span(p, .02, .18)); e.style.visibility = gone }
    lede.current.style.transform = `translateY(${-up * 8 * u}px)`

    PIECES.forEach(({ id, from, to, depth }, i) => {
      const el = els.current[id]
      if (!el) return
      const k = span(p, .08 + i * .035, .6 + i * .035), across = soft(k), down = land(k)
      const arrive = land(span(t - st.born, 350 + i * 110, 1250 + i * 110))
      const w = mix(from.w, to.w, across), h = w * st.ratio[id]
      const x = mix(from.x, to.x, across) + st.px * depth * 1.1
      const y = mix(from.y, to.y, down) - Math.sin(k * Math.PI) * 5 * depth + st.py * depth * .8 + (1 - arrive) * 45
      const r = mix(from.r, to.r, down) + (1 - arrive) * (i % 2 ? 14 : -10)
      el.style.transform = `translate3d(${(x + w / 2) * u}px,${(y + h / 2) * u}px,0) translate(-50%,-50%) rotate(${r}deg) scale(${w / Math.max(from.w, to.w)})`
    })
    box.current.classList.add('ready')

    const a = soft(span(p, .38, .6))
    about.current.style.opacity = String(a)
    about.current.style.visibility = a ? 'visible' : 'hidden'
    about.current.style.transform = `translateY(${(1 - a) * 4 * u}px)`
  })

  const piece = (id: string) => ({ className: `piece ${id}`, ref: (e: HTMLDivElement | null) => { els.current[id] = e } })
  return (
    <div className="intro" ref={intro}>
      <div className="stage"><div className="box" ref={box}>
        <section className="hero" aria-label="Introduction">
          <header className="bar" ref={top}>
            <Clock />
            <nav aria-label="Main"><a href="#work">Work</a><a href="#experience">Experience</a><Link href={site.github}>GitHub</Link></nav>
          </header>
          <div className="name" ref={name}><Split as="h1" className="name-text" text={site.name} /></div>
          <div className="lede" ref={lede}>
            <p>{site.lede}</p>
            <div className="btns"><Button href={`mailto:${site.email}`} label="Email me" /><Button href="#work" label="See the work" soft /></div>
          </div>
        </section>
        <div className="pieces" aria-hidden="true">
          <div {...piece('screen')}><i className="chrome"><b /><b /><b /></i><GlobeVideo /></div>
          <div {...piece('vedp')}><i className="chrome"><b /><b /><b /></i><img src="/media/client-vedp.webp" width={1440} height={900} alt="" /></div>
          <div {...piece('phone')}><img src="/media/phone.webp" width={780} height={1688} alt="" /></div>
        </div>
        <section className="about" ref={about} aria-labelledby="about-h">
          <h2 id="about-h">Most days I build client sites in <b>Drupal</b>, <b>WordPress</b> and <b>Webflow</b>.</h2>
          <p>{site.about}</p>
        </section>
      </div></div>
    </div>
  )
}
