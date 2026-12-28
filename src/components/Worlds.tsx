import { type FocusEvent, type MouseEvent, type ReactNode, useEffect, useRef, useState } from 'react'
import { pathOf, type Project, projects } from '../content/projects'
import { clamp, isPaused, mix, soft, span, useFrame } from '../lib/motion'
import { Wipe } from './Demos'
import { Phones } from './Phones'
import { Figure, Split } from './Text'
import { Clip } from './Video'

// One flight through all three projects. Times are in screens scrolled since the stage was pinned.
const END = 6.4
const T = {
  zoom: [.12, 1.2], earth: [1.15, 1.4, 2.3, 2.45], blocks: [2.35, 3.05],
  pixel: [2.98, 3.2, 4.45, 4.6], lens: [2.95, 3.35], grow: [3.85, 4.45],
  shrink: [4.55, 5.25], screenOn: [5.2, 5.4], fan: [5.2, 5.75], vote: [5.25, 5.5, 99, 100],
} as const
// The hole in the letter o, in parts of the type size.
const O = { rx: .136, ry: .158 }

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

function World({ p, onOpen, children }: { p: Project; onOpen: (e: MouseEvent, p: Project) => void; children: ReactNode }) {
  return (
    <article className={`world ${p.demo}-world`} aria-labelledby={p.slug}>
      {children}
      <div className="copy">
        <Split as="h3" className="title" id={p.slug} text={p.title} />
        {p.nums && <dl className="nums">{p.nums.map(f => <Figure key={f.label} {...f} />)}</dl>}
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
  const [rest, setRest] = useState(false)
  const s = useRef({
    fly: false, w: 0, h: 0, top: 0, p: -1, ox: 0, oy: 0, rx: 0, ry: 0, big: 1,
    phone: { x: 0, y: 0, w: 0, h: 0 }, t: 0, lx: 0, ly: 0, mouse: null as null | { x: number; y: number }, drawn: 0,
    el: {} as Record<string, HTMLElement>,
  })

  useEffect(() => {
    const st = s.current, root = document.documentElement, box = stage.current!
    const find = (k: string, q: string) => { st.el[k] = box.querySelector<HTMLElement>(q)! }
    find('head', '.own-title'); find('film', '.earth'); find('sky', '.sky'); find('rim', '.rim'); find('land', '.land')
    find('room', '.poll-world .phones-room'); find('mid', '.phones .mid'); find('hand', '.phones .hand'); find('phones', '.phones')
    find('film-copy', '.film-world'); find('wipe-copy', '.wipe-world'); find('poll-copy', '.poll-world')
    const measure = () => {
      const fly = root.classList.contains('fly'), { el } = st
      if (st.fly && !fly) for (const e of [...Object.values(el), ...box.querySelectorAll<HTMLElement>('.earth video,.land img,.copy')]) { e.removeAttribute('style'); e.classList.remove('on') }
      st.fly = fly
      if (!fly) return
      st.w = box.offsetWidth; st.h = box.offsetHeight
      st.top = run.current!.getBoundingClientRect().top + scrollY
      el.head.style.transform = 'none'
      const o = el.head.querySelectorAll('.word')[1].querySelector('.ch')!.getBoundingClientRect(), b = box.getBoundingClientRect()
      const fs = parseFloat(getComputedStyle(el.head).fontSize)
      // The letter's box has a little padding round it; the rest places the middle of the o inside a one-line box.
      st.ox = o.left - b.left + (.035 + .2975) * fs
      st.oy = o.top - b.top + (.06 + .8325 - .2656) * fs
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
      st.p = -1
    }
    const mo = new MutationObserver(measure), ro = new ResizeObserver(measure)
    mo.observe(root, { attributeFilter: ['class'] })
    ro.observe(box); ro.observe(document.body)
    document.fonts.ready.then(measure)
    return () => { mo.disconnect(); ro.disconnect() }
  }, [])

  useFrame((_, dt) => {
    const st = s.current, { el, w, h } = st
    if (!st.fly || !w) return
    const now = (scrollY - st.top) / h
    if (now < -1.2 || now > END + 1.2) { st.p = -1; return }
    const goal = clamp(now, 0, END)
    st.p = st.p < 0 || Math.abs(goal - st.p) > 2 ? goal : st.p + (goal - st.p) * (1 - Math.exp(-dt / 75))
    const p = st.p, at = ([a, b]: readonly [number, number]) => span(p, a, b)
    const show = (e: HTMLElement, on: boolean) => { e.style.visibility = on ? 'visible' : 'hidden' }

    // Into the o: the heading grows round it while the Earth fills the hole.
    const z = at(T.zoom), size = Math.exp(Math.log(st.big) * soft(z) * .35 + Math.log(st.big) * z * .65), home = soft(clamp(z * 1.6))
    const cx = mix(st.ox, w / 2, home), cy = mix(st.oy, h / 2, home)
    el.head.style.transformOrigin = `${st.ox - el.head.offsetLeft}px ${st.oy - el.head.offsetTop}px`
    el.head.style.transform = `translate(${cx - st.ox}px,${cy - st.oy}px) scale(${size})`
    el.head.style.opacity = String(1 - span(z, .55, .8))
    show(el.head, z < .8)
    const mosaic = at(T.blocks), swap = mosaic >= .5
    show(el.film, !swap)
    el.film.style.clipPath = z < 1 ? `ellipse(${st.rx * size}px ${st.ry * size}px at ${cx}px ${cy}px)` : 'none'
    const inner = mix(.42, 1, z * z), film = el.film.firstElementChild as HTMLElement
    film.style.transform = `translate(${cx - w / 2}px,${cy - h / 2}px) scale(${inner})`
    if (rest !== p > T.blocks[1]) setRest(p > T.blocks[1])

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
    const lens = soft(at(T.lens)), grow = at(T.grow), low = Math.min(w, h), tall = h > w
    const want = st.mouse ?? { x: w * (tall ? .5 : .7) + Math.sin(st.t / 1700) * w * (tall ? .2 : .13), y: h * (tall ? .24 : .42) + Math.cos(st.t / 1300) * h * (tall ? .06 : .14) }
    const k = isPaused() ? 0 : 1 - Math.exp(-dt / 130)
    st.lx = st.lx ? st.lx + (want.x - st.lx) * k : want.x
    st.ly = st.ly ? st.ly + (want.y - st.ly) * k : want.y
    const r = low * .21 * lens + Math.hypot(w, h) * 1.05 * grow ** 2.2, b = Math.max(low / 75, r / 16), snap = (v: number) => Math.round(v / b) * b
    const full = grow >= 1, shrink = soft(at(T.shrink)), away = at(T.screenOn)
    show(el.sky, swap && !full)
    show(el.rim, lens > 0 && !full)
    show(el.land, lens > 0 && away < 1)
    if (lens > 0 && !full) {
      el.land.style.clipPath = blockCircle(snap(st.lx), snap(st.ly), r, b)
      el.rim.style.clipPath = blockCircle(snap(st.lx), snap(st.ly), r + b, b)
    }

    // That world shrinks until it is the screen of a phone.
    show(el.room, full)
    const land = el.land.firstElementChild as HTMLElement
    if (full) {
      const f = st.phone, e = f.w * .035, box = { l: (f.x + e) * shrink, t: (f.y + e) * shrink, r: (w - f.x - f.w + e) * shrink, b: (h - f.y - f.h + e) * shrink }
      el.land.style.clipPath = `inset(${box.t}px ${box.r}px ${box.b}px ${box.l}px round ${f.w * .115 * shrink}px)`
      const small = mix(1, Math.max(f.w / w, f.h / h) * 1.02, shrink)
      land.style.transform = `translate(${mix(0, f.x + f.w / 2 - w / 2, shrink)}px,${mix(0, f.y + f.h / 2 - h / 2, shrink)}px) scale(${small})`
      el.land.style.opacity = String(1 - away)
    } else { land.style.transform = 'none'; el.land.style.opacity = '1' }
    el.room.style.setProperty('--fan', soft(at(T.fan)).toFixed(4))

    for (const [key, time] of [['film', T.earth], ['wipe', T.pixel], ['poll', T.vote]] as const) {
      const a = span(p, time[0], time[1]) * (1 - span(p, time[2], time[3])), art = el[key + '-copy'], copy = art.lastElementChild as HTMLElement
      copy.style.opacity = String(a)
      copy.style.transform = `translateY(${(1 - span(p, time[0], time[1])) * 30 - span(p, time[2], time[3]) * 30}px)`
      copy.style.pointerEvents = a > .5 ? 'auto' : 'none'
      art.classList.toggle('on', a > .15)
    }
  })

  // Tabbing to a project that is not on stage scrolls to it.
  const reach = (e: FocusEvent) => {
    const st = s.current, i = [...stage.current!.querySelectorAll('.world')].findIndex(a => a.contains(e.target))
    if (!st.fly || i < 0) return
    const [a, b] = [[1.4, 2.3], [3.2, 4.45], [5.7, END]][i], p = (scrollY - st.top) / st.h
    if (p < a || p > b) scrollTo({ top: st.top + (i === 1 ? 3.5 : a + .1) * st.h, behavior: 'instant' })
  }

  const [globe, pixel, vote] = projects
  return (
    <section className="dark own" id="projects" aria-labelledby="own-h">
      <div className="flight" ref={run}>
        <div className="flight-stage" ref={stage} onFocus={reach}
          onPointerMove={e => { if (e.pointerType === 'mouse') { const b = e.currentTarget.getBoundingClientRect(); s.current.mouse = { x: e.clientX - b.left, y: e.clientY - b.top } } }}
          onPointerLeave={() => { s.current.mouse = null }}>
          <Split className="title own-title" id="own-h" text="My own projects" />
          <World p={globe} onOpen={onOpen}>
            <div className="earth"><Clip src="/media/earth" w={1600} h={1000} poster="/media/earth.webp" rest={rest} label="The Earth turning from city to city, until lines spread out from London" /></div>
          </World>
          <World p={pixel} onOpen={onOpen}>
            <div className="still"><Wipe /></div>
            <img className="sky" src="/media/space.webp" width={1440} height={900} loading="lazy" alt="" />
            <div className="rim" />
            <div className="land"><img src="/media/quest.webp" width={1440} height={900} loading="lazy" alt="" /></div>
          </World>
          <World p={vote} onOpen={onOpen}><div className="phones-room"><Phones /></div></World>
          <canvas className="blocks" ref={blocks} width={1} height={1} aria-hidden="true" />
        </div>
      </div>
    </section>
  )
}
