// Runs before first paint, so the page never flashes from one layout to the other.
// js: scripts are on, so reveals may start hidden. pin: the screen has room for the scroll opening.
(() => {
  const root = document.documentElement
  root.classList.add('js')
  // The dark mode choice, before anything is drawn.
  try {
    if (localStorage.getItem('theme') === 'dark') {
      root.dataset.theme = 'dark'
      document.querySelector('meta[name=theme-color]').content = '#0f1513'
    }
  } catch {}
  const room = matchMedia('(min-width: 900px) and (min-height: 520px) and (min-aspect-ratio: 23/20) and (prefers-reduced-motion: no-preference)')
  const set = () => root.classList.toggle('pin', room.matches)
  set()
  room.addEventListener('change', set)
  // fly: the projects play as one scroll flight. Only a new width decides again, because phones change height as their bars hide.
  const calm = matchMedia('(prefers-reduced-motion: reduce)')
  let width = 0
  const fly = () => { width = innerWidth; root.classList.toggle('fly', innerHeight >= (innerWidth < 800 ? 640 : 560) && !calm.matches) }
  fly()
  calm.addEventListener('change', fly)
  addEventListener('resize', () => { if (innerWidth !== width) fly() })
})()
