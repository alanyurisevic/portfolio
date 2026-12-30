import { createContext, type ReactNode, useContext, useEffect, useRef } from 'react'
import { gsap, LAND, prefersStill, useSeen } from '../lib/motion'

/** False while a scene keeps its words back, even though they are on screen. */
export const Cue = createContext(true)

/** Plays a GSAP tween once the element has been seen, and back again if its scene ends. */
function useEntrance<T extends HTMLElement>(build: (el: T) => gsap.core.Tween) {
  const [ref, seen] = useSeen<T>(), on = useContext(Cue) && seen, tween = useRef<gsap.core.Tween>()
  useEffect(() => {
    if (prefersStill()) return
    const ctx = gsap.context(() => { tween.current = build(ref.current!) })
    return () => ctx.revert()
  }, [])
  useEffect(() => { if (on) tween.current?.play(); else tween.current?.reverse() }, [on])
  return ref
}

/** A heading whose letters rise out of their own masks, one after another. The real text is there once, whole; the letters are drawn by the styles. */
export function Split({ as: Tag = 'h2', text, className, id }: { as?: 'h1' | 'h2' | 'h3'; text: string; className: string; id?: string }) {
  // y: 0 clears the hidden start the styles give the letters before scripts run.
  const ref = useEntrance<HTMLHeadingElement>(el => gsap.fromTo(el.querySelectorAll('.ch>i'), { y: 0, yPercent: 125 }, { y: 0, yPercent: 0, duration: .95, ease: LAND, stagger: .032, paused: true }))
  return (
    <Tag ref={ref} id={id} className={className}>
      <span className="sr">{text}</span>
      {text.split(' ').flatMap((w, n) => [
        n ? <span key={`s${n}`} aria-hidden="true"> </span> : null,
        <span key={n} className="word" aria-hidden="true">{[...w].map((c, k) => <span key={k} className="ch"><i data-c={c} /></span>)}</span>,
      ])}
    </Tag>
  )
}

export function Reveal({ as: Tag = 'div', className = '', children }: { as?: 'div' | 'li' | 'section'; className?: string; children: ReactNode }) {
  const [ref, seen] = useSeen<any>()
  return <Tag ref={ref} className={`${className} reveal${seen ? ' is-in' : ''}`}>{children}</Tag>
}

/** A figure whose digits roll round once and stop on the number. */
export function Figure({ n, label }: { n: number; label: string }) {
  // One column per digit. Each holds eleven lines and stops on the last.
  const ref = useEntrance<HTMLElement>(el => gsap.fromTo(el.querySelectorAll('.odo>span'), { yPercent: 0 }, { yPercent: -1000 / 11, duration: 1.5, ease: LAND, stagger: .12, paused: true }))
  const column = (d: number) => Array.from({ length: 11 }, (_, k) => (d + k) % 10).join('\n')
  return (
    <div>
      <dt>{label}</dt>
      <dd ref={ref}><span className="sr">{n}</span>{[...String(n)].map((d, i) => <span className="odo" aria-hidden="true" key={i}><span>{column(Number(d))}</span></span>)}</dd>
    </div>
  )
}

/** A plain link. Links to other sites open in a new tab, and screen readers are told so. */
/** `off` keeps the element but takes away the address, so it is no longer a link. */
export function Link({ href, className, download, off, children }: { href: string; className?: string; download?: boolean; off?: boolean; children: ReactNode }) {
  const away = !off && /^https?:/.test(href)
  return <a href={off ? undefined : href} className={className} download={download} {...(away && { target: '_blank', rel: 'noopener' })}>{children}{away && <span className="sr"> (opens in a new tab)</span>}</a>
}

export function Button({ href, label, soft, download }: { href: string; label: string; soft?: boolean; download?: boolean }) {
  return <Link className={soft ? 'btn soft' : 'btn'} href={href} download={download}><span className="roll" data-t={label}>{label}</span></Link>
}
