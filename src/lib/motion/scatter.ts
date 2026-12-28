import type { CSSProperties } from 'react'
import { recede } from './recede'
import { REDUCED_MOTION_QUERY } from './useReducedMotion'

/** Where a piece waits, relative to its place in the layout */
export interface ScatterPose {
  /** Horizontal offset, in % of its own width */
  x: number
  /** Vertical offset, in % of its own height */
  y: number
  /** Degrees */
  turn: number
}

/**
 * Pieces that wait scattered and turned, and fall into place as the page scrolls. Spread it on a
 * wrapper that has no entrance or hover transform of its own:
 *
 *   <div {...scatterOnScroll({ x: -30, y: 40, turn: -12 })}><Card /></div>
 *
 * The layout is always the final one: pieces are only drawn elsewhere, and while in place they are
 * exactly as served. Going back up, they scatter again as they leave through the bottom of the screen.
 * Whatever is on screen when the page arrives (reload, back, link to a section) is in place. The look is in globals.css (`[data-scatter]`), which
 * also shortens the trip on small screens.
 */
export function scatterOnScroll({ x, y, turn }: ScatterPose) {
  return {
    ref: registerPiece,
    style: { '--scatter-x': `${x}%`, '--scatter-y': `${y}%`, '--scatter-turn': `${turn}deg` } as CSSProperties,
  }
}

interface Piece {
  element: HTMLElement
  /** From 0 (scattered) to 1 (in place): what the scroll asks for, and what is drawn */
  target: number
  shown: number
  /** Where its top was on the last scroll, as a share of the viewport height */
  height: number
}

/** Share of the viewport height at which the top of a piece starts moving, and at which it is in place */
const START = 1
const END = 0.28
/** How long the drawing takes to catch up with the scroll: it smooths out the steps of a mouse wheel */
const CATCH_UP_MS = 110
/** When the scroll rests this long, pieces past halfway finish on their own, so nothing is read askew */
const REST_MS = 180

const pieces = new Map<HTMLElement, Piece>()
let isPlacing = false
let lastScrollY = 0
let frame = 0
let lastFrameAt = 0
let restTimer = 0

function registerPiece(element: HTMLElement | null) {
  if (!element || window.matchMedia(REDUCED_MOTION_QUERY).matches) return

  // Measured together, still before the next paint
  if (!isPlacing) queueMicrotask(placeAll)
  isPlacing = true
  if (pieces.size === 0) {
    window.addEventListener('scroll', followScroll, { passive: true })
    window.addEventListener('resize', followScroll)
  }
  pieces.set(element, { element, target: 0, shown: 0, height: Infinity })
  element.dataset.scatter = 'waiting'
  element.addEventListener('click', placeClicked, true)
  element.addEventListener('focusin', bringFocused)

  return () => release(element)
}

/** Position in the layout, as a share of the viewport height: unlike getBoundingClientRect, it ignores where the piece is drawn */
function layoutHeight(element: HTMLElement) {
  let top = -window.scrollY
  for (let node: Element | null = element; node instanceof HTMLElement; node = node.offsetParent) top += node.offsetTop
  return top / window.innerHeight
}

/** Without any movement: what is on screen or above it, in its place; what is below, scattered */
function placeAll() {
  isPlacing = false
  lastScrollY = window.scrollY
  for (const piece of pieces.values()) {
    piece.height = layoutHeight(piece.element)
    piece.target = piece.height < 1 ? 1 : 0
    show(piece, piece.target)
  }
}

function show(piece: Piece, shown: number) {
  piece.shown = shown
  const { dataset, style } = piece.element
  if (shown === 0 || shown === 1) style.removeProperty('--scatter')
  else style.setProperty('--scatter', String(1 - shown))

  if (shown === 1) delete dataset.scatter
  else dataset.scatter = shown === 0 ? 'waiting' : 'moving'
}

function followScroll() {
  // Nobody scrolls a whole screen in one frame: it is a jump to another part of the page
  const jumped = Math.abs(window.scrollY - lastScrollY) > window.innerHeight
  if (jumped) {
    placeAll()
    return
  }
  const isGoingUp = window.scrollY < lastScrollY
  lastScrollY = window.scrollY

  for (const piece of pieces.values()) {
    const height = layoutHeight(piece.element)
    if (isGoingUp) piece.target = recede(piece.target, piece.height, height)
    piece.target = Math.min(1, Math.max(piece.target, (START - height) / (START - END)))
    piece.height = height
  }
  draw()

  clearTimeout(restTimer)
  restTimer = window.setTimeout(finishResting, REST_MS)
}

function finishResting() {
  for (const piece of pieces.values()) if (piece.target > 0.5) piece.target = 1
  draw()
}

function draw() {
  if (frame) return
  lastFrameAt = performance.now()
  frame = requestAnimationFrame(step)
}

function step(now: number) {
  const share = 1 - Math.exp(-Math.max(0, now - lastFrameAt) / CATCH_UP_MS)
  lastFrameAt = now
  let moving = false

  for (const piece of pieces.values()) {
    const { target } = piece
    if (piece.shown === target) continue

    const shown = piece.shown + (target - piece.shown) * share
    const isThere = Math.abs(target - shown) < 0.001
    show(piece, isThere ? target : shown)
    moving ||= !isThere
  }

  frame = moving ? requestAnimationFrame(step) : 0
}

/** Leaves the piece as served, with nothing left to watch */
function release(element: HTMLElement) {
  if (!pieces.delete(element)) return

  element.removeEventListener('click', placeClicked, true)
  element.removeEventListener('focusin', bringFocused)
  element.style.removeProperty('--scatter')
  delete element.dataset.scatter

  if (pieces.size > 0) return
  window.removeEventListener('scroll', followScroll)
  window.removeEventListener('resize', followScroll)
  clearTimeout(restTimer)
  cancelAnimationFrame(frame)
  frame = 0
}

/** At once and before anyone else hears the click: what opens from a piece starts from its place */
function placeClicked(event: Event) {
  const piece = pieces.get(event.currentTarget as HTMLElement)
  if (!piece) return
  piece.target = 1
  show(piece, 1)
}

function bringFocused(event: Event) {
  const piece = pieces.get(event.currentTarget as HTMLElement)
  if (!piece) return
  piece.target = 1
  draw()
}
