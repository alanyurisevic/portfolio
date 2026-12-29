import { type PointerEvent, useEffect, useRef } from 'react'
import { clamp, gsap, prefersStill, soft, useLoop } from '../lib/motion'
import { Reveal } from './Text'
import { GlobeVideo } from './Video'

/** Grows to full width as it scrolls up into view. */
export function Film() {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current!
    if (prefersStill()) return
    const ctx = gsap.context(() => {
      gsap.fromTo(el, { '--s': .72 }, { '--s': 1, ease: soft, scrollTrigger: { trigger: el, scroller: el.closest('.sheet') ?? window, start: 'top bottom', end: 'top 25%', scrub: true } })
    })
    return () => ctx.revert()
  }, [])
  return <div className="film" ref={ref}><GlobeVideo label="Scrolling through Globe Journey, from sunrise over the Earth to one idea spreading between cities" /></div>
}

/** Two worlds, one divider. It sweeps by itself until the visitor takes it. */
export function Wipe() {
  const ref = useRef<HTMLDivElement>(null), range = useRef<HTMLInputElement>(null)
  const sweep = useLoop(ref, el => [gsap.timeline()
    .fromTo(el, { '--x': '50%' }, { '--x': '78%', duration: 2.35, ease: 'sine.out' })
    .to(el, { '--x': '22%', duration: 4.7, ease: 'sine.inOut', repeat: -1, yoyo: true })])
  const take = (v: number) => {
    sweep.current.splice(0).forEach(a => a.kill())
    ref.current?.style.setProperty('--x', v.toFixed(2) + '%')
  }
  const hover = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return
    const b = e.currentTarget.getBoundingClientRect(), v = clamp((e.clientX - b.left) / b.width) * 100
    if (range.current) range.current.value = String(v)
    take(v)
  }
  return (
    <Reveal className="wipe-row">
      <div className="wipe" ref={ref} onPointerMove={hover}>
        <img src="/media/quest.webp" width={1440} height={900} loading="lazy" alt="The quest world: a hero outside a cottage at the start of a forest trail" />
        <img className="top" src="/media/space.webp" width={1440} height={900} loading="lazy" alt="The space world: a small ship approaching a blue and green planet" />
        <span className="handle" aria-hidden="true" />
        <input ref={range} type="range" min={0} max={100} defaultValue={50} onChange={e => take(+e.target.value)} aria-label="Slide between the space world and the quest world" />
      </div>
    </Reveal>
  )
}
