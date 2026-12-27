import { REDUCED_MOTION_QUERY } from './useReducedMotion'

/**
 * A text whose words light up one after another as it climbs the screen. Spread it on the text and
 * give each word the class `lit-word` and its turn in `--word`; the total goes in `--words`.
 * It is served lit, only goes forwards, and what is above the fold on arrival is never dimmed.
 * The look is in globals.css (`[data-lit]`).
 */
export const lightOnScroll = { ref: registerText }

/** Share of the viewport height at which the text starts lighting up (its top) and is complete (its centre) */
const START = 0.85
const END = 0.42

function registerText(element: HTMLElement | null) {
  if (!element || window.matchMedia(REDUCED_MOTION_QUERY).matches) return

  let shown = 0
  let frame = 0

  const progress = () => {
    const { top, height } = element.getBoundingClientRect()
    const from = window.innerHeight * START
    const to = window.innerHeight * END - height / 2
    return Math.min(1, Math.max(0, (from - top) / (from - to)))
  }

  const update = () => {
    frame = 0
    shown = Math.max(shown, progress())
    if (shown === 1) stop()
    else element.style.setProperty('--lit', shown.toFixed(3))
  }
  const follow = () => {
    frame ||= requestAnimationFrame(update)
  }
  const stop = () => {
    cancelAnimationFrame(frame)
    window.removeEventListener('scroll', follow)
    window.removeEventListener('resize', follow)
    element.style.removeProperty('--lit')
    delete element.dataset.lit
  }

  if (element.getBoundingClientRect().top < window.innerHeight) return

  element.dataset.lit = ''
  update()
  window.addEventListener('scroll', follow, { passive: true })
  window.addEventListener('resize', follow)
  return stop
}
