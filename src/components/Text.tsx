import type { CSSProperties, ReactNode } from 'react'
import { useSeen } from '../lib/motion'

/** A heading whose letters rise out of their own masks, one after another. The real text is there once, whole; the letters are drawn by the styles. */
export function Split({ as: Tag = 'h2', text, className, id }: { as?: 'h1' | 'h2' | 'h3'; text: string; className: string; id?: string }) {
  const [ref, seen] = useSeen<HTMLHeadingElement>()
  let i = 0
  return (
    <Tag ref={ref} id={id} className={`${className}${seen ? ' is-in' : ''}`}>
      <span className="sr">{text}</span>
      {text.split(' ').flatMap((w, n) => [
        n ? <span key={`s${n}`} aria-hidden="true"> </span> : null,
        <span key={n} className="word" aria-hidden="true">{[...w].map((c, k) => <span key={k} className="ch" style={{ '--i': i++ } as CSSProperties}><i data-c={c} /></span>)}</span>,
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
  const [ref, seen] = useSeen<HTMLElement>()
  const column = Array.from({ length: 11 }, (_, k) => (n + k) % 10).join('\n')
  return (
    <div>
      <dt>{label}</dt>
      <dd ref={ref} className={seen ? 'is-in' : ''}><span className="sr">{n}</span><span className="odo" aria-hidden="true"><span>{column}</span></span></dd>
    </div>
  )
}

/** A plain link. Links to other sites open in a new tab, and screen readers are told so. */
export function Link({ href, className, download, children }: { href: string; className?: string; download?: boolean; children: ReactNode }) {
  const away = /^https?:/.test(href)
  return <a href={href} className={className} download={download} {...(away && { target: '_blank', rel: 'noopener' })}>{children}{away && <span className="sr"> (opens in a new tab)</span>}</a>
}

export function Button({ href, label, soft, download }: { href: string; label: string; soft?: boolean; download?: boolean }) {
  return <Link className={soft ? 'btn soft' : 'btn'} href={href} download={download}><span className="roll" data-t={label}>{label}</span></Link>
}
