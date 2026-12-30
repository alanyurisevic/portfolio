import { useEffect, useRef } from 'react'
import { prefersStill, useCovered, usePaused } from '../lib/motion'

type ClipProps = { src: string; w: number; h: number; poster?: string; label?: string; margin?: string; rest?: boolean; tall?: string }

/** A silent looping film. `tall` names the screens that get an upright cut (`-tall`) instead of the small one. Loads and plays only while near the screen and not paused. */
export function Clip({ src, w, h, poster, label, margin = '200px', rest = false, tall }: ClipProps) {
  const ref = useRef<HTMLVideoElement>(null), paused = usePaused(), covered = useCovered()
  useEffect(() => {
    const v = ref.current
    if (!v) return
    if (paused || covered || rest || prefersStill()) { v.pause(); return }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play().catch(() => {}); else v.pause() }, { rootMargin: margin })
    io.observe(v)
    return () => io.disconnect()
  }, [paused, covered, rest, margin])
  return (
    <video ref={ref} width={w} height={h} poster={poster} muted loop playsInline preload="none" aria-label={label} aria-hidden={label ? undefined : true} tabIndex={-1}>
      {tall ? <source src={`${src}-tall.mp4`} type="video/mp4" media={tall} /> : <source src={`${src}-small.mp4`} type="video/mp4" media="(max-width: 700px)" />}
      <source src={`${src}.mp4`} type="video/mp4" />
    </video>
  )
}

export const GlobeVideo = ({ label }: { label?: string }) => <Clip src="/media/globe" w={1120} h={700} poster="/media/globe-1.webp" label={label} />
export const JournalVideo = ({ label }: { label?: string }) => <Clip src="/media/journal" w={1120} h={700} poster="/media/journal.webp" label={label} />
