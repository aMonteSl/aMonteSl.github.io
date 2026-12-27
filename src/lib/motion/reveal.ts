import type { CSSProperties } from 'react'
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

/** Like `revealOnScroll`, but the element itself stays still and only its `revealPart` children move */
export function revealByParts(delay = 0) {
  return { ...revealOnScroll(delay), 'data-reveal-group': '' }
}

/**
 * How a part comes in:
 * - `rise`: uncovered from below, as if behind a mask (titles)
 * - `fade`: fades up a little
 * - `draw`: a line that grows from the left
 * - `light`: a small dot or icon that lights up
 */
type RevealPart = 'rise' | 'fade' | 'draw' | 'light'

/** A piece of a revealed element that comes in with its own movement; `step` is its turn, from 0 */
export function revealPart(part: RevealPart, step = 0) {
  return { 'data-reveal-part': part, style: { '--reveal-step': step } as CSSProperties }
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

  if (!observer) {
    observer = new IntersectionObserver(showEntering, { rootMargin: '0px 0px -8% 0px' })
    // The keyboard can reach something that is still waiting at the bottom edge: focus must never be invisible
    document.addEventListener('focusin', ({ target }) => {
      if (target instanceof HTMLElement) showWithoutEntrance(target)
    })
  }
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
    target.style.setProperty('--reveal-delay', `${target.dataset.revealDelay ?? 0}s`)
    target.dataset.reveal = 'entering'
    void finishReveal(target)
  }
}

/** For content another animation is already bringing in: shows the block around `element` at once */
export function showWithoutEntrance(element: HTMLElement) {
  const block = element.closest<HTMLElement>('[data-reveal]')
  if (!block) return

  observer?.unobserve(block)
  block.style.removeProperty('--reveal-delay')
  delete block.dataset.reveal
}

/** Leaves the element exactly as it was served, so its own hover transitions work again */
async function finishReveal(element: HTMLElement) {
  const entrances = element
    .getAnimations({ subtree: true })
    .filter((animation) => animation instanceof CSSAnimation && animation.animationName.startsWith('reveal-'))
  await Promise.allSettled(entrances.map((animation) => animation.finished))

  element.style.removeProperty('--reveal-delay')
  delete element.dataset.reveal
}
