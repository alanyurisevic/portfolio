import { createContext, useContext, useEffect, useRef, useState, useSyncExternalStore } from 'react'

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
/** How far v has got between a and b, from 0 to 1. */
export const span = (v: number, a: number, b: number) => clamp((v - a) / (b - a))
export const mix = (a: number, b: number, t: number) => a + (b - a) * t
export const soft = (t: number) => t * t * (3 - 2 * t)
/** Goes slightly past the mark, then settles once. */
export const land = (t: number) => {
  const s = 1.05, u = t - 1
  return t <= 0 ? 0 : t >= 1 ? 1 : 1 + (s + 1) * u ** 3 + s * u * u
}
/** Wraps v into 0..size, for loops that can run either way. */
export const wrap = (v: number, size: number) => ((v % size) + size) % size

export const prefersStill = () => matchMedia('(prefers-reduced-motion: reduce)').matches

// The pause button: one switch every moving part reads.
let paused = false
const subs = new Set<() => void>()
export const isPaused = () => paused
export const togglePaused = () => { paused = !paused; subs.forEach(f => f()) }
export const usePaused = () => useSyncExternalStore(f => { subs.add(f); return () => { subs.delete(f) } }, isPaused, () => false)

// While a project is open in the modal, everything on the page behind it holds still.
let covered = false
export const InModal = createContext(false)
export const setCovered = (on: boolean) => { covered = on; subs.forEach(f => f()) }
export const useCovered = () => {
  const inside = useContext(InModal)
  return useSyncExternalStore(f => { subs.add(f); return () => { subs.delete(f) } }, () => covered && !inside, () => false)
}

/** Runs a function every frame. It gets the time and the milliseconds since the last frame. */
export function useFrame(fn: (t: number, dt: number) => void) {
  const latest = useRef(fn), covered = useCovered()
  latest.current = fn
  useEffect(() => {
    if (covered || prefersStill()) return
    let id = 0, prev = 0
    const run = (t: number) => { const dt = prev ? Math.min(64, t - prev) : 16; prev = t; latest.current(t, dt); id = requestAnimationFrame(run) }
    id = requestAnimationFrame(run)
    return () => cancelAnimationFrame(id)
  }, [covered])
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

/** A ref that says whether the element is on screen now, without re-rendering. */
export function useOnScreen<T extends HTMLElement>() {
  const ref = useRef<T>(null), on = useRef(false)
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { on.current = e.isIntersecting })
    if (ref.current) io.observe(ref.current)
    return () => io.disconnect()
  }, [])
  return [ref, on] as const
}
