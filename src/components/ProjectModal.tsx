import { type MouseEvent, useEffect, useRef, useState } from 'react'
import { nextOf, pathOf, type Project, projects } from '../content/projects'
import { site } from '../content/site'
import { InModal, prefersStill, ScrollTrigger, setCovered } from '../lib/motion'
import { ProjectBody } from './ProjectBody'
import { PauseButton } from './Shell'

const inAddress = () => projects.find(p => pathOf(p) === location.pathname.replace(/\/*$/, '/')) ?? null

/**
 * Which project the modal shows. The address follows along, so Back closes the modal and a
 * copied link opens the project's own page.
 */
export function useProjectModal() {
  const [project, setProject] = useState<Project | null>(null), home = useRef('')
  const sync = () => {
    const p = inAddress()
    setProject(p)
    document.title = p ? `${p.title} | ${site.name}` : home.current
  }
  useEffect(() => {
    home.current = document.title
    addEventListener('popstate', sync)
    return () => removeEventListener('popstate', sync)
  }, [])
  const open = (e: MouseEvent, p: Project) => {
    if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    // Going on to the next project swaps the entry, so one Back still returns to the home page.
    history[inAddress() ? 'replaceState' : 'pushState'](null, '', pathOf(p))
    sync()
  }
  return [project, open] as const
}

export function ProjectModal({ project, onOpen }: { project: Project | null; onOpen: (e: MouseEvent, p: Project) => void }) {
  const ref = useRef<HTMLDialogElement>(null), sheet = useRef<HTMLDivElement>(null), leaving = useRef(false)
  const [held, setHeld] = useState(project), on = !!project
  if (project && project !== held) setHeld(project)
  // One Back per opening, however often the close button is pressed.
  const leave = () => { if (!leaving.current) { leaving.current = true; history.back() } }

  useEffect(() => {
    const d = ref.current!
    if (on) {
      leaving.current = false
      setCovered(true)
      if (!d.open) {
        // The page loses its scrollbar while the modal is open; this keeps its width the same.
        document.documentElement.style.setProperty('--bar', `${innerWidth - document.documentElement.clientWidth}px`)
        d.showModal()
        // GSAP measured the content while the modal was still closed, so it measures again.
        ScrollTrigger.getAll().forEach(t => { if (t.scroller === sheet.current) t.refresh() })
      }
      void d.offsetWidth // lets the fade start from nothing
      d.classList.add('is-in')
      return
    }
    d.classList.remove('is-in')
    // The content stays until the fade out is over.
    const t = setTimeout(() => { d.close(); setHeld(null); setCovered(false) }, prefersStill() ? 0 : 350)
    return () => clearTimeout(t)
  }, [on])

  const shown = useRef(project)
  useEffect(() => {
    if (project && shown.current) { sheet.current!.scrollTop = 0; sheet.current!.focus() }
    shown.current = project
  }, [project])

  return (
    <dialog ref={ref} className="modal" aria-labelledby="modal-title"
      onCancel={e => { e.preventDefault(); leave() }}
      onClose={() => { if (on) leave() }}
      onMouseDown={e => { if (e.target === e.currentTarget) leave() }}>
      {held && (
        <div className="sheet" ref={sheet} tabIndex={-1}>
          <div className="sheet-bar">
            <button type="button" className="shut" aria-label="Close" onClick={leave} />
            <PauseButton />
          </div>
          <div className="sheet-body" key={held.slug}><InModal.Provider value><ProjectBody project={held} next={nextOf(held)} titleId="modal-title" onNext={onOpen} /></InModal.Provider></div>
        </div>
      )}
    </dialog>
  )
}
