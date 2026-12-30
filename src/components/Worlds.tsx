import { type FocusEvent, type MouseEvent, type ReactNode, useEffect, useRef, useState } from 'react'
import { pathOf, type Project, projects } from '../content/projects'
import { clamp, gsap, isPaused, mix, ScrollTrigger, soft, span, useFrame, useRoot } from '../lib/motion'
import { Wipe } from './Demos'
import { Phones } from './Phones'
import { Cue, Figure, Split } from './Text'
import { Clip } from './Video'

// One flight through all four projects. Times are in screens scrolled since the stage was pinned.
const END = 8.3
const T = {
  zoom: [.12, 1.2], earth: [1.15, 1.4, 2.3, 2.45], blocks: [2.35, 3.05],
  pixel: [2.98, 3.2, 4.45, 4.6], lens: [2.95, 3.35], grow: [3.85, 4.45],
  shrink: [4.55, 5.25], screenOn: [5.2, 5.4], fan: [5.2, 5.75], vote: [5.25, 5.5, 6.3, 6.45],
  turn: [6.4, 7.35], art: [7.25, 7.5, END, END],
} as const
const SCENES = [['film', T.earth], ['wipe', T.pixel], ['poll', T.vote], ['art', T.art]] as const
// The hole in Space Grotesk's letter o, in parts of the type size. Another font needs its own numbers, here and in measure().
const O = { rx: .1395, ry: .157 }

// Screens that get the upright film of the journal. The same shapes as the flight's narrow layout in styles.css.
const UPRIGHT = '(max-width:800px),(max-aspect-ratio:11/10)'

/** A circle made of square steps, as a clip-path. */
function blockCircle(x: number, y: number, r: number, b: number) {
  const n = Math.floor(r / b), right: string[] = [], left: string[] = []
  for (let i = -n; i < n; i++) {
    const w = Math.round(Math.sqrt(Math.max(0, r * r - ((i + .5) * b) ** 2)) / b) * b, a = y + i * b
    right.push(`${x + w}px ${a}px,${x + w}px ${a + b}px`)
    left.unshift(`${x - w}px ${a + b}px,${x - w}px ${a}px`)
  }
  return `polygon(${[...right, ...left].join()})`
}

/** Draws a picture or film to fill the canvas, cropped the way object-fit: cover does it. */
function cover(c: CanvasRenderingContext2D, el: HTMLImageElement | HTMLVideoElement, w: number, h: number) {
  const sw = el instanceof HTMLVideoElement ? el.videoWidth : el.naturalWidth, sh = el instanceof HTMLVideoElement ? el.videoHeight : el.naturalHeight
  if (!sw || !sh) return false
  const k = Math.max(w / sw, h / sh), cw = w / k, ch = h / k
  c.drawImage(el, (sw - cw) / 2, (sh - ch) / 2, cw, ch, 0, 0, w, h)
  return true
}

function World({ p, on, onOpen, children }: { p: Project; on: boolean; onOpen: (e: MouseEvent, p: Project) => void; children: ReactNode }) {
  return (
    <article className={`world ${p.demo}-world`} aria-labelledby={p.slug}>
      {children}
      <div className="copy">
        <Cue.Provider value={on}>
          <Split as="h3" className="title" id={p.slug} text={p.title} />
          {p.nums && <dl className="nums">{p.nums.map(f => <Figure key={f.label} {...f} />)}</dl>}
        </Cue.Provider>
        <div className="side">
          <p className="big">{p.big}</p>
          <p>{p.blurb}</p>
          <p className="made">{p.tools.join(', ')}</p>
          <a className="more" href={pathOf(p)} onClick={e => onOpen(e, p)}>How {p.title} works</a>
        </div>
      </div>
    </article>
  )
}

export function Worlds({ onOpen }: { onOpen: (e: MouseEvent, p: Project) => void }) {
  const run = useRef<HTMLDivElement>(null), stage = useRef<HTMLDivElement>(null), blocks = useRef<HTMLCanvasElement>(null)
  const [rest, setRest] = useState(false), [open, setOpen] = useState(false), [on, setOn] = useState(''), fly = useRoot('fly')
  const s = useRef({
    w: 0, h: 0, ox: 0, oy: 0, rx: 0, ry: 0, big: 1,
    phone: { x: 0, y: 0, w: 0, h: 0 }, t: 0, lx: 0, ly: 0, mouse: null as null | { x: number; y: number }, drawn: 0,
    el: {} as Record<string, HTMLElement>, trigger: null as null | ScrollTrigger,
    // How far each part of the flight has got. The timeline moves these; the frame below draws them.
    v: { zoom: 0, mosaic: 0, lens: 0, grow: 0, shrink: 0, away: 0, turn: 0 },
  })

  useEffect(() => {
    if (!fly) return
    const st = s.current, box = stage.current!
    const find = (k: string, q: string) => { st.el[k] = box.querySelector<HTMLElement>(q)! }
    find('head', '.own-title'); find('film', '.earth'); find('sky', '.sky'); find('rim', '.rim'); find('land', '.land')
    find('room', '.poll-world .phones-room'); find('mid', '.phones .mid'); find('hand', '.phones .hand'); find('phones', '.phones'); find('table', '.table')
    find('film-copy', '.film-world'); find('wipe-copy', '.wipe-world'); find('poll-copy', '.poll-world'); find('art-copy', '.art-world')
    const measure = () => {
      const { el } = st
      st.w = box.offsetWidth; st.h = box.offsetHeight
      el.head.style.transform = 'none'
      const o = el.head.querySelectorAll('.word')[1].querySelector('.ch')!.getBoundingClientRect(), b = box.getBoundingClientRect()
      const fs = parseFloat(getComputedStyle(el.head).fontSize)
      // The letter's box has a little padding round it; the rest places the middle of the o inside a one-line box.
      st.ox = o.left - b.left + (.035 + .3065) * fs
      st.oy = o.top - b.top + (.06 + .846 - .2475) * fs
      st.rx = O.rx * fs; st.ry = O.ry * fs
      st.big = Math.hypot(st.w, st.h) / 2 * 1.12 / st.rx
      // Phones above the words: they get the room left over the title, and no more.
      const words = el['poll-copy'].lastElementChild as HTMLElement, title = words.firstElementChild as HTMLElement
      if (words.offsetWidth > st.w * .9) {
        const room = words.offsetTop + title.offsetTop - parseFloat(getComputedStyle(el.phones).paddingTop) - 22
        el.phones.style.setProperty('--w', Math.max(90, Math.min(st.w * .44, st.h * .235, room / 2.34)).toFixed(1) + 'px')
      } else el.phones.style.removeProperty('--w')
      let x = 0, y = 0, e: HTMLElement | null = el.mid
      while (e && e !== box) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent as HTMLElement | null }
      st.phone = { x, y, w: el.mid.offsetWidth, h: el.mid.offsetHeight }
    }
    const ro = new ResizeObserver(measure)
    ro.observe(box); ro.observe(document.body)
    document.fonts.ready.then(measure)

    const { v } = st, tl = gsap.timeline({ paused: true })
    const ctx = gsap.context(() => {
      const play = (key: keyof typeof v, [a, b]: readonly [number, number], ease: gsap.EaseFunction | string = 'none') => tl.fromTo(v, { [key]: 0 }, { [key]: 1, duration: b - a, ease }, a)
      play('zoom', T.zoom); play('mosaic', T.blocks); play('lens', T.lens, soft); play('grow', T.grow); play('shrink', T.shrink, soft); play('away', T.screenOn); play('turn', T.turn, 'sine.inOut')
      tl.fromTo(st.el.room, { '--fan': 0 }, { '--fan': 1, duration: T.fan[1] - T.fan[0], ease: soft }, T.fan[0])
      for (const [key, [a, b, c, d]] of SCENES) {
        const copy = st.el[key + '-copy'].lastElementChild
        tl.fromTo(copy, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: b - a, ease: 'none' }, a)
        if (c < END) tl.to(copy, { opacity: 0, y: -30, duration: d - c, ease: 'none' }, c)
      }
      tl.set({}, {}, END)
      st.trigger = ScrollTrigger.create({
        trigger: run.current, start: 'top top', end: () => '+=' + END * box.offsetHeight, animation: tl, scrub: .3,
        // A jump, such as a link further down the page, goes straight there instead of racing through the scenes.
        onUpdate: self => { if (Math.abs(self.progress - tl.progress()) * END > 2) self.getTween()?.progress(1) },
      })
    })
    return () => {
      ro.disconnect(); ctx.revert(); st.trigger = null
      for (const e of [...Object.values(st.el), ...box.querySelectorAll<HTMLElement>('.earth video,.land img,.copy')]) e.removeAttribute('style')
      setOn(''); setRest(false); setOpen(false)
    }
  }, [fly])

  useFrame(dt => {
    const st = s.current, { el, w, h, v } = st
    if (!st.trigger || !w) return
    const now = (scrollY - st.trigger.start) / h
    if (now < -1.2 || now > END + 1.2) return
    const show = (e: HTMLElement, on: boolean) => { e.style.visibility = on ? 'visible' : 'hidden' }

    // Into the o: the heading grows round it while the Earth fills the hole.
    const z = v.zoom, size = Math.exp(Math.log(st.big) * soft(z) * .35 + Math.log(st.big) * z * .65), home = soft(clamp(z * 1.6))
    const cx = mix(st.ox, w / 2, home), cy = mix(st.oy, h / 2, home)
    el.head.style.transformOrigin = `${st.ox - el.head.offsetLeft}px ${st.oy - el.head.offsetTop}px`
    el.head.style.transform = `translate(${cx - st.ox}px,${cy - st.oy}px) scale(${size})`
    el.head.style.opacity = String(1 - span(z, .55, .8))
    show(el.head, z < .8)
    const mosaic = v.mosaic, swap = mosaic >= .5
    show(el.film, !swap)
    el.film.style.clipPath = z < 1 ? `ellipse(${st.rx * size}px ${st.ry * size}px at ${cx}px ${cy}px)` : 'none'
    const inner = mix(.42, 1, z * z), film = el.film.firstElementChild as HTMLElement
    film.style.transform = `translate(${cx - w / 2}px,${cy - h / 2}px) scale(${inner})`
    if (rest !== mosaic >= 1) setRest(mosaic >= 1)

    // The Earth breaks into blocks, and the blocks settle as the pixel world.
    const c = blocks.current!, busy = mosaic > 0 && mosaic < 1
    show(c, busy)
    if (busy) {
      const side = Math.max(4, Math.round(mix(4, Math.max(54, w / 14), Math.sin(mosaic * Math.PI) ** 1.5))), cols = Math.ceil(w / side), rows = Math.ceil(h / side)
      if (c.width !== cols || c.height !== rows) { c.width = cols; c.height = rows; c.style.width = cols * side + 'px'; c.style.height = rows * side + 'px' }
      const g = c.getContext('2d')!, sky = el.sky as HTMLImageElement, over = span(mosaic, .32, .68)
      if (over < 1) cover(g, film as HTMLVideoElement, cols, rows)
      if (over > 0) {
        g.save()
        if (over < 1) { g.beginPath(); for (let i = 0; i < cols * rows; i++) if (((i * 7919 + 13) * 104729 % 997) / 997 < over) g.rect(i % cols, Math.floor(i / cols), 1, 1); g.clip() }
        cover(g, sky, cols, rows)
        g.restore()
      }
    }

    // A window onto the other world follows the pointer, then opens until it is all there is.
    if (!isPaused()) st.t += dt
    const { lens, grow } = v, low = Math.min(w, h), tall = h > w
    const want = st.mouse ?? { x: w * (tall ? .5 : .7) + Math.sin(st.t / 1700) * w * (tall ? .2 : .13), y: h * (tall ? .24 : .42) + Math.cos(st.t / 1300) * h * (tall ? .06 : .14) }
    const k = isPaused() ? 0 : 1 - Math.exp(-dt / 130)
    st.lx = st.lx ? st.lx + (want.x - st.lx) * k : want.x
    st.ly = st.ly ? st.ly + (want.y - st.ly) * k : want.y
    const r = low * .21 * lens + Math.hypot(w, h) * 1.05 * grow ** 2.2, b = Math.max(low / 75, r / 16), snap = (v: number) => Math.round(v / b) * b
    const full = grow >= 1, { shrink, away } = v
    show(el.sky, swap && !full)
    show(el.rim, lens > 0 && !full)
    show(el.land, lens > 0 && away < 1)
    if (lens > 0 && !full) {
      el.land.style.clipPath = blockCircle(snap(st.lx), snap(st.ly), r, b)
      el.rim.style.clipPath = blockCircle(snap(st.lx), snap(st.ly), r + b, b)
    }

    // That world shrinks until it is the screen of a phone.
    const { turn } = v
    show(el.room, full && turn < 1)
    const land = el.land.firstElementChild as HTMLElement
    if (full) {
      const f = st.phone, e = f.w * .035, box = { l: (f.x + e) * shrink, t: (f.y + e) * shrink, r: (w - f.x - f.w + e) * shrink, b: (h - f.y - f.h + e) * shrink }
      el.land.style.clipPath = `inset(${box.t}px ${box.r}px ${box.b}px ${box.l}px round ${f.w * .115 * shrink}px)`
      const small = mix(1, Math.max(f.w / w, f.h / h) * 1.02, shrink)
      land.style.transform = `translate(${mix(0, f.x + f.w / 2 - w / 2, shrink)}px,${mix(0, f.y + f.h / 2 - h / 2, shrink)}px) scale(${small})`
      el.land.style.opacity = String(1 - away)
    } else { land.style.transform = 'none'; el.land.style.opacity = '1' }

    // The vote turns over like a page. Its spine is the left edge, and the painting table lies underneath.
    show(el.table, turn > 0)
    el.room.style.transform = turn > 0 ? `perspective(${w * 2.4}px) rotateY(${-92 * turn}deg)` : 'none'
    el.room.style.setProperty('--turn', turn.toFixed(3))
    el.table.style.setProperty('--turn', turn.toFixed(3))
    if (open !== turn > .8) setOpen(turn > .8)

    let lit = ''
    for (const [key] of SCENES) {
      const copy = el[key + '-copy'].lastElementChild as HTMLElement, a = Number(copy.style.opacity)
      copy.style.pointerEvents = a > .5 ? 'auto' : 'none'
      if (a > .15) lit = key
    }
    if (on !== lit) setOn(lit)
  })

  // Tabbing to a project that is not on stage scrolls to it.
  const reach = (e: FocusEvent) => {
    const st = s.current.trigger, i = [...stage.current!.querySelectorAll('.world')].findIndex(a => a.contains(e.target))
    if (!st || i < 0) return
    const [a, b] = [[1.4, 2.3], [3.2, 4.45], [5.7, 6.3], [7.6, END]][i], h = s.current.h, p = (scrollY - st.start) / h
    if (p < a || p > b) { scrollTo({ top: st.start + (i === 1 ? 3.5 : a + .1) * h, behavior: 'instant' }); st.update(); st.getTween()?.progress(1) }
  }

  const [globe, pixel, vote, art] = projects
  return (
    <section className="dark own" id="projects" aria-labelledby="own-h">
      <div className="flight" ref={run}>
        <div className="flight-stage" ref={stage} onFocus={reach}
          onPointerMove={e => { if (e.pointerType === 'mouse') { const b = e.currentTarget.getBoundingClientRect(); s.current.mouse = { x: e.clientX - b.left, y: e.clientY - b.top } } }}
          onPointerLeave={() => { s.current.mouse = null }}>
          <Split className="title own-title" id="own-h" text="My own projects" />
          <World p={globe} on={!fly || on === 'film'} onOpen={onOpen}>
            <div className="earth"><Clip src="/media/earth" w={1600} h={1000} poster="/media/earth.webp" rest={rest} label="The Earth turning from city to city, until lines spread out from London" /></div>
          </World>
          <World p={pixel} on={!fly || on === 'wipe'} onOpen={onOpen}>
            <div className="still"><Wipe /></div>
            <img className="sky" src="/media/space.webp" width={1440} height={900} loading="lazy" alt="" />
            <div className="rim" />
            <div className="land"><img src="/media/quest.webp" width={1440} height={900} loading="lazy" alt="" /></div>
          </World>
          <World p={vote} on={!fly || on === 'poll'} onOpen={onOpen}><div className="phones-room"><Phones /></div></World>
          <World p={art} on={!fly || on === 'art'} onOpen={onOpen}>
            <div className="table">
              <picture><source srcSet="/media/table-tall.webp" media={UPRIGHT} width={720} height={1280} /><img src="/media/table.webp" width={1600} height={1000} loading="lazy" alt="A watercolour journal lying open on a painting table" /></picture>
              <Clip src="/media/table" tall={UPRIGHT} w={1600} h={1000} rest={fly && !open} />
            </div>
          </World>
          <canvas className="blocks" ref={blocks} width={1} height={1} aria-hidden="true" />
        </div>
      </div>
    </section>
  )
}
