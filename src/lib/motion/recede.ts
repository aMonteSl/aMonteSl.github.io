/** Share of the viewport height at which the top of a piece starts giving way on the way out, and at which it is gone */
const LEAVE_START = 0.65
const LEAVE_END = 1

/**
 * How much is left (0 to 1) of an animation tied to the scroll when the visitor goes back up. The way
 * out is shorter than the way in: nothing changes until the piece is leaving through the bottom of the
 * screen, so what is being read stays whole, and by the time it is out it is ready to play again.
 *
 * `from` and `to` are the height of its top before and after the scroll, as a share of the viewport.
 */
export function recede(shown: number, from: number, to: number) {
  const left = (height: number) => Math.min(1, Math.max(0, (LEAVE_END - height) / (LEAVE_END - LEAVE_START)))
  const before = left(from)
  return before === 0 ? 0 : shown * Math.min(1, left(to) / before)
}

/** The keyboard is inside: whatever happens on scroll, it must not disappear */
export function hasKeyboardFocus(element: HTMLElement) {
  return element.matches(':focus-visible') || element.querySelector(':focus-visible') !== null
}
