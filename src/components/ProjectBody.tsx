import type { CSSProperties, MouseEvent } from 'react'
import { pathOf, type Project } from '../content/projects'
import { Film, Wipe } from './Demos'
import { Phones } from './Phones'
import { Button, Link, Reveal, Split } from './Text'
import { GlobeVideo, JournalVideo } from './Video'

type Props = { project: Project; next: Project; titleId?: string; onNext?: (e: MouseEvent, p: Project) => void }

/** Everything about one project. Shown on its own page, and in the modal on the home page. */
export function ProjectBody({ project: p, next, titleId, onNext }: Props) {
  return (
    <>
      <section className="case-top wrap">
        <Split as={titleId ? 'h2' : 'h1'} id={titleId} className="title" text={p.title} />
        <Reveal className="case-intro">
          <p className="big">{p.big}</p>
          <div>
            {p.what.map(t => <p key={t}>{t}</p>)}
            <p className="made">{p.tools.join(', ')}</p>
            <div className="btns">
              {p.live && <Button href={p.live} label="Open the site" />}
              {p.code && <Button href={p.code} label="View the code" soft={!!p.live} />}
            </div>
          </div>
        </Reveal>
      </section>
      <div className={`dark case-demo ${p.demo}-demo`}>
        {p.demo === 'film' ? <Film><GlobeVideo label="Scrolling through Globe Journey, from sunrise over the Earth to one idea spreading between cities" /></Film>
          : p.demo === 'art' ? <Film><JournalVideo label="The journal’s pages turning, one at a time and then many at once" /></Film>
          : <div className="wrap">{p.demo === 'wipe' ? <Wipe /> : <Phones />}</div>}
      </div>
      <section className="case-how wrap" aria-labelledby="how">
        <h2 id="how">How it works</h2>
        <ul>{p.how.map(h => <Reveal as="li" key={h.title}><h3>{h.title}</h3><p>{h.text}</p></Reveal>)}</ul>
      </section>
      <div className="shots wrap">
        {p.shots.map((row, i) => <Reveal key={i} className="shot-row">{row.map(s => <img key={s.src} className={s.h > s.w ? 'tall' : ''} src={s.src} width={s.w} height={s.h} alt={s.alt} loading="lazy" style={{ '--r': s.w / s.h } as CSSProperties} />)}</Reveal>)}
      </div>
      <section className="case-problem wrap" aria-labelledby="problem">
        <h2 id="problem">{p.problem.title}</h2>
        <Reveal>{p.problem.text.map(t => <p key={t}>{t}</p>)}</Reveal>
      </section>
      {p.credits && (
        <section className="credits wrap" id="credits" aria-labelledby="credits-h">
          <h2 id="credits-h">Photo and image credits</h2>
          <ul>{p.credits.map(c => <li key={c.what}><Link href={c.href}>{c.what}</Link><span>{c.who}, {c.licence}</span></li>)}</ul>
        </section>
      )}
      <a className="next dark" href={pathOf(next)} onClick={onNext && (e => onNext(e, next))}><span className="wrap"><span>Next project</span><strong>{next.title}</strong></span></a>
    </>
  )
}
