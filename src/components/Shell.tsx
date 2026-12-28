import { useEffect, useState } from 'react'
import { colophon, site } from '../content/site'
import { prefersStill, togglePaused, usePaused } from '../lib/motion'
import { Button, Link, Reveal, Split } from './Text'

export function PauseButton() {
  const paused = usePaused(), [show, setShow] = useState(false)
  useEffect(() => setShow(!prefersStill()), [])
  return show ? <button className="pause" type="button" aria-label={paused ? 'Play motion' : 'Pause motion'} onClick={togglePaused} /> : null
}

export function TopBar() {
  return <header className="bar topbar wrap"><a className="home" href="/">{site.name}</a><nav aria-label="Main"><a href="/#work">Work</a><a href="/#experience">Experience</a><Link href={site.github}>GitHub</Link></nav></header>
}

export function Footer() {
  return (
    <>
      <footer className="close wrap">
        <Split className="huge" text="Say hello" />
        <Reveal className="btns">
          <Button href={`mailto:${site.email}`} label="Email me" />
          <Button href={site.github} label="GitHub" soft />
          {site.linkedin && <Button href={site.linkedin} label="LinkedIn" soft />}
          {site.resume && <Button href={site.resume} label="Resume (PDF)" soft download />}
        </Reveal>
        <div className="colophon">
          <h3>How this site was built</h3>
          <div>{colophon.map(line => <p key={line}>{line}</p>)}<p><a href="/work/globe-journey/#credits">Photo and image credits</a></p></div>
        </div>
      </footer>
      <PauseButton />
    </>
  )
}
