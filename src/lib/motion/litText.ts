import { recede } from './recede'
import { REDUCED_MOTION_QUERY } from './useReducedMotion'

/**
 * A text whose words light up one after another as it climbs the screen. Spread it on the text and
 * give each word the class `lit-word` and its turn in `--word`; the total goes in `--words`.
 * It is served lit, and what is above the fold on arrival is not dimmed. Going back up, the words go
 * out again only as the text leaves through the bottom of the screen.
 * The look is in globals.css (`[data-lit]`).
 */
export const lightOnScroll = { ref: registerText }

/** Share of the viewport height at which the text starts lighting up (its top) and is complete (its centre) */
const START = 0.85
const END = 0.42

function registerText(element: HTMLElement | null) {
  if (!element || window.matchMedia(REDUCED_MOTION_QUERY).matches) return

  let height = heightOnScreen(element)
  let shown = height < 1 ? 1 : 0
  let lastScrollY = window.scrollY
  let frame = 0

  const progress = () => {
    const centre = element.getBoundingClientRect().height / 2 / window.innerHeight
    return Math.min(1, Math.max(0, (START - height) / (START - END + centre)))
  }

  const paint = () => {
    if (shown === 1) return clear()
    element.dataset.lit = ''
    element.style.setProperty('--lit', shown.toFixed(3))
  }
  const update = () => {
    frame = 0
    const previous = { height, shown }
    const isGoingUp = window.scrollY < lastScrollY
    lastScrollY = window.scrollY
    height = heightOnScreen(element)

    if (isGoingUp) shown = recede(shown, previous.height, height)
    shown = Math.max(shown, progress())
    if (shown !== previous.shown) paint()
  }
  const follow = () => {
    frame ||= requestAnimationFrame(update)
  }
  const clear = () => {
    element.style.removeProperty('--lit')
    delete element.dataset.lit
  }

  paint()
  window.addEventListener('scroll', follow, { passive: true })
  window.addEventListener('resize', follow)
  return () => {
    cancelAnimationFrame(frame)
    window.removeEventListener('scroll', follow)
    window.removeEventListener('resize', follow)
    clear()
  }
}

/** Of its top, as a share of the viewport */
const heightOnScreen = (element: HTMLElement) => element.getBoundingClientRect().top / window.innerHeight
