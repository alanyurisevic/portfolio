import { useEffect, useState } from 'react'
import { colophon, site } from '../content/site'
import { prefersStill, toggleDark, togglePaused, useCovered, useDark, usePaused } from '../lib/motion'
import { Button, Link, Reveal, Split } from './Text'

export function PauseButton() {
  const paused = usePaused(), [show, setShow] = useState(false)
  useEffect(() => setShow(!prefersStill()), [])
  return show ? <button className="pause" type="button" aria-label={paused ? 'Play motion' : 'Pause motion'} onClick={togglePaused} /> : null
}

export function DarkSwitch() {
  return (
    <button className="mode" type="button" aria-label="Dark mode" aria-pressed={useDark()} onClick={toggleDark}>
      <svg className="moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" /></svg>
      <svg className="sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4" /><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" /></svg>
    </button>
  )
}

/** Sits at the bottom of the first screen until the visitor starts to scroll. Pressing it moves down a screen. */
export function ScrollCue() {
  const paused = usePaused(), covered = useCovered(), [show, setShow] = useState(false)
  useEffect(() => {
    const look = () => setShow(scrollY < 40)
    look()
    addEventListener('scroll', look, { passive: true })
    return () => removeEventListener('scroll', look)
  }, [])
  const go = () => scrollBy({ top: innerHeight * .85, behavior: prefersStill() || paused ? 'instant' : 'smooth' })
  return <button className={`cue${show ? ' on' : ''}${paused || covered ? ' held' : ''}`} type="button" aria-label="Scroll down" onClick={go}>Scroll<i aria-hidden="true" /></button>
}

export function TopBar() {
  return <header className="bar topbar wrap"><a className="home" href="/">{site.name}</a><nav aria-label="Main"><a href="/#work">Work</a><a href="/#experience">Experience</a><Link href={site.github}>GitHub</Link></nav></header>
}

export function Footer() {
  return (
    <>
      <footer className="close wrap">
        <div className="hello">
        <Split className="huge" text="Say hello" />
        <Reveal className="btns">
          <Button href={`mailto:${site.email}`} label="Email me" />
          <Button href={site.github} label="GitHub" soft />
          {site.linkedin && <Button href={site.linkedin} label="LinkedIn" soft />}
          {site.resume && <Button href={site.resume} label="Resume (PDF)" soft download />}
        </Reveal>
        <Reveal className="portrait"><img src={site.portrait.src} alt={site.portrait.alt} width={site.portrait.w} height={site.portrait.h} loading="lazy" /></Reveal>
        </div>
        <div className="colophon">
          <h3>How this site was built</h3>
          <div>{colophon.map(line => <p key={line}>{line}</p>)}<p><a href="/work/globe-journey/#credits">Photo and image credits</a></p></div>
        </div>
      </footer>
      <div className="corner"><DarkSwitch /><PauseButton /></div>
    </>
  )
}
