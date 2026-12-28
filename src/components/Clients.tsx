import { type CSSProperties, type FocusEvent, useRef } from 'react'
import { clients } from '../content/clients'
import { clamp, isPaused, useFrame } from '../lib/motion'
import { Link, Split } from './Text'
import { Clip } from './Video'

/** One panel per client. On roomy screens each slides up over the last, which sinks back a little. */
export function Clients() {
  const list = useRef<HTMLUListElement>(null)
  useFrame(() => {
    const ul = list.current
    if (!ul || isPaused()) return
    const box = ul.getBoundingClientRect()
    if (box.top > innerHeight || box.bottom < -100) return
    const pin = document.documentElement.classList.contains('pin')
    const items = [...ul.children] as HTMLElement[], tops = items.map(li => li.getBoundingClientRect().top)
    items.forEach((li, i) => {
      const cover = !pin || i === items.length - 1 ? 0 : 1 - clamp((tops[i + 1] - tops[i]) / li.offsetHeight)
      li.style.setProperty('--back', cover.toFixed(3))
      // A clip hidden under the next panel stops, and carries on when it is uncovered.
      const film = li.querySelector('video'), hidden = cover > .95
      if (film && hidden && !film.paused) { film.pause(); li.dataset.hidden = '' }
      if (film && !hidden && 'hidden' in li.dataset) { delete li.dataset.hidden; film.play().catch(() => {}) }
    })
  })
  // A stuck panel can hold keyboard focus while hidden under the next one, so bring it back to the front.
  const show = (e: FocusEvent<HTMLLIElement>) => {
    const ul = list.current, li = e.currentTarget
    if (!ul || !e.target.matches(':focus-visible') || !document.documentElement.classList.contains('pin')) return
    const i = [...ul.children].indexOf(li), step = li.offsetHeight + parseFloat(getComputedStyle(ul).rowGap)
    scrollTo({ top: ul.getBoundingClientRect().top + scrollY + i * step - parseFloat(getComputedStyle(li).top), behavior: 'instant' })
  }
  return (
    <ul className="stack" ref={list}>
      {clients.map((c, i) => (
        <li key={c.id} onFocus={show} style={{ '--n': i, '--ground': c.ground, '--on': c.ink } as CSSProperties}>
          <Link href={c.live} className="panel">
            <span className="words">
              <Split as="h3" className="client" text={c.name} />
              <span className="what">
                <span>{c.text}</span>
                <span className="when">{c.tool}, {c.years}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19 19 5M8 5h11v11" /></svg></span>
              </span>
            </span>
            <span className="view">
              <img src={`/media/client-${c.id}.webp`} width={1440} height={900} alt={c.alt} loading="lazy" />
              <Clip src={`/media/client-${c.id}`} w={1280} h={800} margin="0px" />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
