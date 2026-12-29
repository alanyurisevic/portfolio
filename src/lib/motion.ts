import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { createContext, useContext, useEffect, useRef, useState, useSyncExternalStore } from 'react'

gsap.registerPlugin(ScrollTrigger)
export { gsap, ScrollTrigger }

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
/** How far v has got between a and b, from 0 to 1. */
export const span = (v: number, a: number, b: number) => clamp((v - a) / (b - a))
export const mix = (a: number, b: number, t: number) => a + (b - a) * t
export const soft = (t: number) => t * t * (3 - 2 * t)
/** Goes slightly past the mark, then settles once. */
export const LAND = 'back.out(1.05)'
/** Wraps v into 0..size, for loops that can run either way. */
export const wrap = (v: number, size: number) => ((v % size) + size) % size

export const prefersStill = () => matchMedia('(prefers-reduced-motion: reduce)').matches

// The pause button: one switch every moving part reads.
let paused = false
const subs = new Set<() => void>()
export const isPaused = () => paused
export const togglePaused = () => { paused = !paused; subs.forEach(f => f()) }
export const usePaused = () => useSyncExternalStore(f => { subs.add(f); return () => { subs.delete(f) } }, isPaused, () => false)

// Dark mode: boot.js sets it before the first paint from the choice saved in this browser.
const root = () => document.documentElement
export const useDark = () => useSyncExternalStore(f => { subs.add(f); return () => { subs.delete(f) } }, () => root().dataset.theme === 'dark', () => false)
export function toggleDark() {
  const dark = root().dataset.theme !== 'dark'
  const set = () => {
    if (dark) root().dataset.theme = 'dark'
    else delete root().dataset.theme
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', getComputedStyle(root()).getPropertyValue('--paper'))
    subs.forEach(f => f())
  }
  try { localStorage.setItem('theme', dark ? 'dark' : 'light') } catch { /* private window: lasts until the page closes */ }
  if ('startViewTransition' in document && !paused && !prefersStill()) document.startViewTransition(set)
  else set()
}

// While a project is open in the modal, everything on the page behind it holds still.
let covered = false
export const InModal = createContext(false)
export const setCovered = (on: boolean) => { covered = on; subs.forEach(f => f()) }
export const useCovered = () => {
  const inside = useContext(InModal)
  return useSyncExternalStore(f => { subs.add(f); return () => { subs.delete(f) } }, () => covered && !inside, () => false)
}

/** Runs a function on every GSAP tick. It gets the milliseconds since the last one. */
export function useFrame(fn: (dt: number) => void) {
  const latest = useRef(fn), covered = useCovered()
  latest.current = fn
  useEffect(() => {
    if (covered || prefersStill()) return
    const run = (_: number, dt: number) => latest.current(Math.min(64, dt))
    gsap.ticker.add(run)
    return () => gsap.ticker.remove(run)
  }, [covered])
}

/** Whether boot.js gave the page this class: "pin" for the scroll opening, "fly" for the project flight. */
export const useRoot = (name: 'pin' | 'fly') => useSyncExternalStore(f => {
  const mo = new MutationObserver(f)
  mo.observe(document.documentElement, { attributeFilter: ['class'] })
  return () => mo.disconnect()
}, () => document.documentElement.classList.contains(name), () => false)

/** Endless GSAP motion: runs only while the element is on screen, motion is not paused and no modal covers it. */
export function useLoop<T extends HTMLElement>(ref: { current: T | null }, build: (el: T) => gsap.core.Animation[]) {
  const loops = useRef<gsap.core.Animation[]>([]), seen = useRef(false), still = usePaused(), covered = useCovered(), held = still || covered, hold = useRef(held)
  hold.current = held
  const set = () => loops.current.forEach(a => a.paused(hold.current || !seen.current))
  useEffect(() => {
    const el = ref.current
    if (!el || prefersStill()) return
    const ctx = gsap.context(() => { loops.current = build(el) })
    const io = new IntersectionObserver(([e]) => { seen.current = e.isIntersecting; set() })
    set(); io.observe(el)
    return () => { io.disconnect(); loops.current = []; ctx.revert() }
  }, [])
  useEffect(set, [held])
  return loops
}

/** Works out every scroll position again when the page changes height, once scrolling has stopped. */
export function watchLayout() {
  const again = gsap.delayedCall(.15, () => ScrollTrigger.refresh(true)).pause()
  let h = document.body.offsetHeight
  new ResizeObserver(() => { if (document.body.offsetHeight !== h) { h = document.body.offsetHeight; again.restart(true) } }).observe(document.body)
}

/** True once the element has come into view, after the fonts are ready. */
export function useSeen<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const show = () => { setSeen(true); io.disconnect() }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) show() }, { threshold: .2 })
    let live = true
    document.fonts.ready.then(() => { if (live) io.observe(el) })
    el.addEventListener('focusin', show)
    return () => { live = false; io.disconnect(); el.removeEventListener('focusin', show) }
  }, [])
  return [ref, seen] as const
}
