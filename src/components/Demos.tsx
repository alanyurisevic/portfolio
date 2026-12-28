import { type PointerEvent, useRef } from 'react'
import { clamp, isPaused, mix, soft, span, useFrame, useOnScreen } from '../lib/motion'
import { Reveal } from './Text'
import { GlobeVideo } from './Video'

/** Grows to full width as it scrolls up into view. */
export function Film() {
  const ref = useRef<HTMLDivElement>(null)
  useFrame(() => {
    const el = ref.current
    if (!el) return
    const { top, bottom } = el.getBoundingClientRect()
    if (top < innerHeight * 1.5 && bottom > -100) el.style.setProperty('--s', mix(.72, 1, soft(span(innerHeight - top, 0, innerHeight * .75))).toFixed(4))
  })
  return <div className="film" ref={ref}><GlobeVideo label="Scrolling through Globe Journey, from sunrise over the Earth to one idea spreading between cities" /></div>
}

/** Two worlds, one divider. It sweeps by itself until the visitor takes it. */
export function Wipe() {
  const [ref, on] = useOnScreen<HTMLDivElement>(), range = useRef<HTMLInputElement>(null)
  const s = useRef({ taken: false, t: 0 })
  const set = (v: number) => ref.current?.style.setProperty('--x', v.toFixed(2) + '%')
  useFrame((_, dt) => { if (on.current && !s.current.taken && !isPaused()) { s.current.t += dt; set(50 + Math.sin(s.current.t / 1500) * 28) } })
  const take = (v: number) => { s.current.taken = true; set(v) }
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
