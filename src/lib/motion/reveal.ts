import { REDUCED_MOTION_QUERY } from './useReducedMotion'

/**
 * Scroll-in entrance shared by the whole site. Spread it on a plain element:
 *
 *   <article {...revealOnScroll(0.1)}>
 *
 * The HTML is served visible, so the content is there without JavaScript. Once the page is
 * running, only what sits below the fold is hidden, and it fades up as it scrolls into view.
 * The look of the entrance is in globals.css (`[data-reveal]`).
 */
export function revealOnScroll(delay = 0) {
  return { ref: registerReveal, 'data-reveal-delay': delay }
}

/** Entrances start once the element is 8% of the viewport above the bottom edge */
const VISIBLE_SHARE = 0.92

let observer: IntersectionObserver | null = null
let pending: HTMLElement[] = []

function registerReveal(element: HTMLElement | null) {
  if (!element || typeof IntersectionObserver === 'undefined') return
  if (window.matchMedia(REDUCED_MOTION_QUERY).matches) return

  // Measured together, still before the next paint, so many cards cost a single layout
  if (pending.length === 0) queueMicrotask(hideBelowTheFold)
  pending.push(element)

  return () => {
    pending = pending.filter((item) => item !== element)
    observer?.unobserve(element)
    delete element.dataset.reveal
  }
}

function hideBelowTheFold() {
  const fold = window.innerHeight * VISIBLE_SHARE
  const below = pending.filter((element) => element.getBoundingClientRect().top > fold)
  pending = []

  observer ??= new IntersectionObserver(showEntering, { rootMargin: '0px 0px -8% 0px' })
  for (const element of below) {
    element.dataset.reveal = 'hidden'
    observer.observe(element)
  }
}

function showEntering(entries: IntersectionObserverEntry[]) {
  for (const { isIntersecting, target } of entries) {
    if (!isIntersecting || !(target instanceof HTMLElement)) continue

    observer?.unobserve(target)
    if (target.dataset.reveal !== 'hidden') continue
    target.style.animationDelay = `${target.dataset.revealDelay ?? 0}s`
    target.dataset.reveal = 'entering'
    target.addEventListener('animationend', finishReveal)
  }
}

/** For content another animation is already bringing in: shows the block around `element` at once */
export function showWithoutEntrance(element: HTMLElement) {
  const block = element.closest<HTMLElement>('[data-reveal]')
  if (!block) return

  observer?.unobserve(block)
  block.style.animationDelay = ''
  delete block.dataset.reveal
}

/** Leaves the element exactly as it was served, so its own hover transitions work again */
function finishReveal(event: AnimationEvent) {
  const element = event.currentTarget
  // Animations of the children bubble up to here
  if (event.target !== element || !(element instanceof HTMLElement)) return

  element.removeEventListener('animationend', finishReveal)
  element.style.animationDelay = ''
  delete element.dataset.reveal
}
