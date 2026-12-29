import { useEffect, useRef, useState } from 'react'
import { site } from '../content/site'
import { gsap, isPaused, LAND, ScrollTrigger, soft, useFrame, useRoot } from '../lib/motion'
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
  const pin = useRoot('pin'), draw = useRef<(() => void) | null>(null)

  useEffect(() => {
    if (!pin) return
    const stage = box.current!, u = () => stage.offsetWidth / 100
    // Each piece is a pose. The scroll, the first arrival and the pointer each change their own part of it.
    const pieces = PIECES.map(q => ({ ...q, el: els.current[q.id]!, pose: { ...q.from, lift: 0, drop: 45, spin: 0 }, full: Math.max(q.from.w, q.to.w), ratio: q.ratio }))
    const size = () => pieces.forEach(q => { q.el.style.width = q.full * u() + 'px'; q.ratio = q.el.offsetHeight / q.el.offsetWidth || q.ratio })
    const lean = { x: 0, y: 0 }, tl = gsap.timeline({ paused: true })
    const ctx = gsap.context(() => {
      // Times are parts of the whole scroll, from 0 to 1.
      tl.to(name.current, { y: () => -26 * u(), duration: .34, ease: soft }, 0)
        .to(lede.current, { y: () => -8 * u(), duration: .34, ease: soft }, 0)
        .to([top.current, lede.current], { autoAlpha: 0, duration: .16, ease: 'none' }, .02)
        .to(name.current, { opacity: 0, duration: .2, ease: 'none' }, .1)
        .fromTo(about.current, { autoAlpha: 0, y: () => 4 * u() }, { autoAlpha: 1, y: 0, duration: .22, ease: soft }, .38)
        .set({}, {}, 1)
      pieces.forEach(({ pose, to, depth }, i) => {
        const at = .08 + i * .035
        tl.to(pose, { x: to.x, w: to.w, duration: .52, ease: soft }, at)
          .to(pose, { y: to.y, r: to.r, duration: .52, ease: LAND }, at)
          .to(pose, { lift: 5 * depth, duration: .26, ease: 'sine.out' }, at)
          .to(pose, { lift: 0, duration: .26, ease: 'sine.in' }, at + .26)
        gsap.fromTo(pose, { drop: 45, spin: i % 2 ? 14 : -10 }, { drop: 0, spin: 0, delay: .35 + i * .11, duration: .9, ease: LAND })
      })
      ScrollTrigger.create({ trigger: intro.current, start: 'top top', end: 'bottom bottom', animation: tl, scrub: .28, invalidateOnRefresh: true, onRefresh: size })
    })
    size()
    const x = gsap.quickTo(lean, 'x', { duration: .6, ease: 'power3' }), y = gsap.quickTo(lean, 'y', { duration: .6, ease: 'power3' })
    const move = (e: PointerEvent) => { if (e.pointerType === 'mouse' && !isPaused()) { x(e.clientX / innerWidth - .5); y(e.clientY / innerHeight - .5) } }
    addEventListener('pointermove', move, { passive: true })
    draw.current = () => {
      if (scrollY > intro.current!.offsetTop + intro.current!.offsetHeight) return
      const k = u()
      for (const { el, pose: q, depth, full, ratio } of pieces) {
        const cx = q.x + lean.x * depth * 1.1 + q.w / 2, cy = q.y - q.lift + lean.y * depth * .8 + q.drop + q.w * ratio / 2
        el.style.transform = `translate3d(${cx * k}px,${cy * k}px,0) translate(-50%,-50%) rotate(${q.r + q.spin}deg) scale(${q.w / full})`
      }
      stage.classList.add('ready')
    }
    return () => {
      draw.current = null
      removeEventListener('pointermove', move)
      gsap.killTweensOf(lean)
      ctx.revert()
      pieces.forEach(q => q.el.removeAttribute('style'))
      stage.classList.remove('ready')
    }
  }, [pin])
  useFrame(() => draw.current?.())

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
            <div className="btns"><Button href={`mailto:${site.email}`} label="Email me" /><Button href="#work" label="See the work" soft />{site.resume && <Button href={site.resume} label="Resume" soft download />}</div>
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
