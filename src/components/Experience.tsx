import { type CSSProperties, useRef } from 'react'
import { jobs } from '../content/experience'
import { site } from '../content/site'
import { clamp, isPaused, span, useFrame } from '../lib/motion'
import { Button, Reveal, Split } from './Text'

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0].join('\n')
const PLACES = [1000, 100, 10, 1]
const yearOf = (d: string) => Number(d.slice(-4)) || new Date().getFullYear() // "Present" is this year

/** Jobs, newest first. As you scroll, the line fills in, the job you have reached lights up and the big year rolls back to it. */
export function Experience() {
  const list = useRef<HTMLOListElement>(null), year = useRef<HTMLDivElement>(null)
  const shown = useRef(0)
  useFrame((_, dt) => {
    const ol = list.current, dial = year.current
    if (!ol || !dial) return
    const { top, height } = ol.getBoundingClientRect(), mark = innerHeight * .55
    if (top > innerHeight || top + height < -100) return
    ol.style.setProperty('--done', span(mark, top, top + height).toFixed(4))

    const rows = [...ol.children].map(li => li.getBoundingClientRect())
    const now = Math.max(0, rows.findLastIndex(r => r.top <= mark))
    ;[...ol.children].forEach((li, i) => {
      li.toggleAttribute('data-now', i === now)
      li.toggleAttribute('data-past', i <= now && rows[i].top <= mark)
    })

    // Within a job the year runs from its end back to its start. Paused, it follows the scroll without rolling.
    const from = yearOf(jobs[now].from), to = yearOf(jobs[now].to)
    const goal = Math.round(to + (from - to) * span(mark, rows[now].top, rows[now].top + rows[now].height * .8))
    const gap = goal - shown.current
    shown.current = !shown.current || isPaused() || Math.abs(gap) < .004 ? goal : shown.current + gap * (1 - Math.exp(-dt / 150))
    PLACES.forEach((p, i) => {
      const turn = Math.floor(shown.current / p) % 10 + clamp(shown.current % p - (p - 1))
      ;(dial.children[i].firstChild as HTMLElement).style.transform = `translateY(${(-turn).toFixed(3)}em)`
    })
  })
  return (
    <section className="jobs wrap" id="experience" aria-labelledby="jobs-h">
      <div className="jobs-side">
        <Split className="title" id="jobs-h" text="Experience" />
        <div className="year" ref={year} aria-hidden="true">{PLACES.map(p => <span key={p}><span>{DIGITS}</span></span>)}</div>
        {site.resume && <div className="get"><Button href={site.resume} label="Download my resume" soft download /></div>}
      </div>
      <ol ref={list}>
        {jobs.map(j => (
          <Reveal as="li" key={j.company}>
            <p className="dates">{j.from} – {j.to}</p>
            <div>
              <h3>{j.role}, <b>{j.company}</b></h3>
              {j.note && <p className="note">{j.note}</p>}
              {j.text.map(t => <p key={t}>{t}</p>)}
              {j.tools.length > 0 && <ul className="tags" aria-label="Tools">{j.tools.map((t, i) => <li key={t} style={{ '--i': i } as CSSProperties}>{t}</li>)}</ul>}
            </div>
          </Reveal>
        ))}
      </ol>
    </section>
  )
}
