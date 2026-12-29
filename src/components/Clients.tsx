import { type CSSProperties, type FocusEvent, Fragment, useEffect, useRef, useState } from 'react'
import { clients } from '../content/clients'
import { gsap, usePaused, useRoot } from '../lib/motion'
import { Link, Split } from './Text'
import { Clip } from './Video'

/** True on phones, either way up. Matches the .no-phone rule in styles.css. */
function usePhone() {
  const [phone, setPhone] = useState(false)
  useEffect(() => {
    const q = matchMedia('(max-width:899.9px),(max-height:500px)'), look = () => setPhone(q.matches)
    look()
    q.addEventListener('change', look)
    return () => q.removeEventListener('change', look)
  }, [])
  return phone
}

/** One panel per client. On roomy screens each slides up over the last, which sinks back a little. */
export function Clients() {
  const list = useRef<HTMLUListElement>(null), pin = useRoot('pin'), paused = usePaused(), phone = usePhone()
  useEffect(() => {
    if (!pin || paused) return
    const ul = list.current!, items = [...ul.children] as HTMLElement[]
    // The panels are sticky, so positions come from where each would sit in the plain list.
    const stop = (i: number) => parseFloat(getComputedStyle(items[i]).top), tall = () => items[0].offsetHeight
    const place = (i: number) => ul.getBoundingClientRect().top + scrollY + i * (tall() + parseFloat(getComputedStyle(ul).rowGap))
    const ctx = gsap.context(() => items.slice(0, -1).forEach((li, i) => {
      const film = li.querySelector('video')
      gsap.fromTo(li, { '--back': 0 }, {
        '--back': () => 1 - (stop(i + 1) - stop(i)) / tall(), ease: 'none',
        scrollTrigger: {
          start: () => place(i + 1) - stop(i) - tall(), end: () => place(i + 1) - stop(i + 1), scrub: true, invalidateOnRefresh: true,
          // A clip hidden under the next panel stops, and carries on when it is uncovered.
          onUpdate: self => {
            const hidden = self.progress > .95
            if (film && hidden && !film.paused) { film.pause(); li.dataset.hidden = '' }
            if (film && !hidden && 'hidden' in li.dataset) { delete li.dataset.hidden; film.play().catch(() => {}) }
          },
        },
      })
    }))
    // Pausing leaves the panels as they are.
    return () => document.documentElement.classList.contains('pin') ? ctx.kill() : ctx.revert()
  }, [pin, paused])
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
          <Link href={c.live} className={c.noPhoneLink ? 'panel no-phone' : 'panel'} off={c.noPhoneLink && phone}>
            <span className="words">
              <Split as="h3" className="client" text={c.name} />
              <span className="what">
                <span>{c.text}</span>
                <span className="when"><span className="tags" role="list" aria-label="Tools">{c.tools.map(t => <Fragment key={t}><span role="listitem">{t}</span>{' '}</Fragment>)}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19 19 5M8 5h11v11" /></svg></span>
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
