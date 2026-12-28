import { showWithoutEntrance } from './reveal'
import { DURATION, EASING, EASING_SOFT } from './tokens'
import { REDUCED_MOTION_QUERY } from './useReducedMotion'

/**
 * Carries an image from one page to the next: it lifts off the page being left and lands
 * on the frame with the same key in the page that opens.
 *
 *   <div {...imageFrame(slug)}><ImageCarousel … /></div>   in both pages
 *   liftImage(slug)                                         right before navigating
 *
 * `passImage` turns the page instead: the picture shown leaves by one side while the next page's comes in
 * by the other. `animateOnBack` does either of them when the visitor goes back or forward.
 *
 * Navigation never waits for it. With reduced motion, no image or an old browser, `liftImage`
 * does nothing and the page simply changes.
 */
export function imageFrame(key: string) {
  return {
    'data-image-frame': key,
    ref: (frame: HTMLElement | null) => {
      if (!frame || flight?.key !== key || flight.origin === frame) return
      requestAnimationFrame(() => landWhenSettled(frame, key))
    },
  }
}

interface Flight {
  key: string
  /** Frame with the same key in the page being left: not the destination, even if React renders it again */
  origin: HTMLElement | null
  image: HTMLImageElement
  /** Holds everything below, cut at the edges of the page: otherwise phones zoom out to show what sticks out */
  stage: HTMLElement
  /** Page-coloured layer between the flying image and the pages, so one dissolves into the other */
  veil: HTMLElement
  /** Where it takes off from, or the side it comes in by: 1 from the right, -1 from the left */
  from: Placement | Side
  /** The picture that makes room for one coming in by a side */
  leaving?: HTMLImageElement
  landing: boolean
  timeout: number
  /** The image waiting under the flying one, hidden until it lands */
  destination?: HTMLImageElement
}

export type Side = 1 | -1

/** Where an image is painted, and how much of it its frame lets through */
interface Placement {
  left: number
  top: number
  width: number
  height: number
  /** Cropped away on each side: top, right, bottom, left */
  crop: [number, number, number, number]
  /** Corner radii: top left, top right, bottom right, bottom left */
  radii: [number, number, number, number]
}

/** If the next page takes longer than this, the image lets go and the current page comes back */
const MAX_WAIT_MS = 1500
/** Size of the pictures at the edge of the screen when the page is turned */
const PASSING_SCALE = 0.86
/** Turning the page crosses the whole screen: it takes a little longer than a card */
const PASSING_MS = 800
/** Below the project's own bar, which stays put while the page is turned */
const PASSING_LAYER = 29
const LIFT_LAYER = 60
/** Going back, the browser restores the scroll position a few frames after the page is there */
const MAX_SCROLL_WAIT_MS = 300

let flight: Flight | null = null

const cssEase = (easing: readonly number[]) => `cubic-bezier(${easing.join(', ')})`

const canFly = () =>
  typeof Element.prototype.animate === 'function' && !window.matchMedia(REDUCED_MOTION_QUERY).matches

const findFrame = (key: string) => document.querySelector<HTMLElement>(`[data-image-frame="${CSS.escape(key)}"]`)

/** The picture in a frame and where the visitor was seeing it, or nothing if it was off the screen */
function pickUp(frame: HTMLElement | null, seenAtY: number) {
  const source = frame && shownImage(frame)
  if (!source) return null

  const from = measure(source)
  from.top += window.scrollY - seenAtY
  if (from.top + from.height <= 0 || from.top >= window.innerHeight) return null
  return { src: source.currentSrc || source.src, from }
}

/**
 * @param seenAtY Scroll position the visitor was seeing, when the browser may have moved it already
 */
export function liftImage(key: string, seenAtY = window.scrollY) {
  endFlight()
  if (!canFly()) return

  const origin = findFrame(key)
  const picked = pickUp(origin, seenAtY)
  if (!picked) return

  const image = flyingImage(picked.src, LIFT_LAYER + 1)
  place(image, picked.from)
  image.style.clipPath = clipPath(picked.from)
  takeOff({ key, origin, image, from: picked.from }, LIFT_LAYER)
}

/**
 * Turns the page: the picture in the frame `key` leaves and `next` comes in by the given side.
 * `next.src` should be loaded beforehand, or it comes in empty.
 */
export function passImage(key: string, next: { key: string; src: string }, side: Side, seenAtY = window.scrollY) {
  endFlight()
  if (!canFly()) return

  const picked = pickUp(findFrame(key), seenAtY)
  let leaving: HTMLImageElement | undefined
  if (picked) {
    leaving = flyingImage(picked.src, PASSING_LAYER)
    place(leaving, picked.from)
    leaving.style.clipPath = clipPath(picked.from)
    leaving.style.transformOrigin = 'center'
  }

  const image = flyingImage(next.src, PASSING_LAYER)
  image.style.visibility = 'hidden'
  takeOff({ key: next.key, origin: findFrame(next.key), image, from: side, leaving }, PASSING_LAYER)
}

function flyingImage(src: string, layer: number) {
  const image = document.createElement('img')
  // Painted in the same frame as the veil: decoded later, the picture would blink
  image.decoding = 'sync'
  image.src = src
  image.alt = ''
  image.setAttribute('aria-hidden', 'true')
  Object.assign(image.style, {
    position: 'fixed',
    zIndex: String(layer),
    maxWidth: 'none',
    objectFit: 'contain',
    pointerEvents: 'none',
    transformOrigin: '0 0',
    willChange: 'transform, clip-path',
  })
  return image
}

function takeOff(start: Pick<Flight, 'key' | 'origin' | 'image' | 'from' | 'leaving'>, layer: number) {
  const veil = document.createElement('div')
  veil.setAttribute('aria-hidden', 'true')
  Object.assign(veil.style, {
    position: 'fixed',
    inset: '0',
    zIndex: String(layer),
    pointerEvents: 'none',
    background: 'var(--bg)',
  })

  const stage = document.createElement('div')
  stage.dataset.imageFlight = ''
  Object.assign(stage.style, { position: 'absolute', inset: '0', overflow: 'hidden', pointerEvents: 'none' })
  stage.append(veil, ...(start.leaving ? [start.leaving] : []), start.image)
  document.body.append(stage)
  veil.animate([{ opacity: 0 }, { opacity: 1 }], { duration: DURATION.fast * 1000, easing: cssEase(EASING) })

  flight = { ...start, stage, veil, landing: false, timeout: window.setTimeout(endFlight, MAX_WAIT_MS) }
}

/** What to do on the way to each path; `seenAtY` is the scroll position the visitor was seeing */
type BackRoutes = Record<string, (seenAtY: number) => void>

let back: { routes: BackRoutes; seenAtY: number } | null = null

/** While the returned cleanup has not run, the browser's back and forward buttons animate towards these paths */
export function animateOnBack(routes: BackRoutes) {
  const armed = { routes, seenAtY: window.scrollY }
  // Going back, the browser may scroll before `popstate`; the scroll event always comes later
  const rememberScroll = () => {
    armed.seenAtY = window.scrollY
  }

  back = armed
  window.addEventListener('scroll', rememberScroll, { passive: true })
  return () => {
    window.removeEventListener('scroll', rememberScroll)
    if (back === armed) back = null
  }
}

// Registered with the module, not from an effect: listeners run in order, and once the router's
// has run the page being left is already gone
if (typeof window !== 'undefined') window.addEventListener('popstate', handleBack)

function handleBack(event: PopStateEvent) {
  if (!back) return

  const { routes, seenAtY } = back
  const trim = (path: string) => path.replace(/\/$/, '')
  const path = Object.keys(routes).find((route) => trim(route) === trim(window.location.pathname))
  if (path === undefined) return

  // The page's smooth scrolling would slide through the whole page on the way to the card
  const root = document.documentElement
  root.style.scrollBehavior = 'auto'
  window.setTimeout(() => {
    root.style.scrollBehavior = ''
  }, MAX_SCROLL_WAIT_MS)

  // Swiping back on a phone already plays the system's own animation
  if (!event.hasUAVisualTransition) routes[path](seenAtY)
}

/** Waits for the scroll position to stop jumping and bring the destination into view */
function landWhenSettled(frame: HTMLElement, key: string, since = performance.now(), lastY = NaN) {
  if (flight?.key !== key || flight.landing || !frame.isConnected) return

  const y = window.scrollY
  const settled = y === lastY && isOnScreen(frame)
  if (settled || performance.now() - since > MAX_SCROLL_WAIT_MS) landOn(frame, key)
  else requestAnimationFrame(() => landWhenSettled(frame, key, since, y))
}

function landOn(frame: HTMLElement, key: string) {
  if (!flight || flight.key !== key) return

  const current = flight
  const { image, veil, leaving } = current
  const destination = shownImage(frame)
  current.landing = true
  clearTimeout(current.timeout)

  veil
    .animate([{ opacity: 1 }, { opacity: 0 }], { duration: DURATION.slow * 1000, easing: 'ease-out', fill: 'forwards' })
    .finished.then(() => veil.remove(), () => {})

  showWithoutEntrance(frame)
  if (typeof current.from === 'number') leaving?.animate(leaveBy(current.from), PASSING)
  if (!destination || !isOnScreen(destination)) {
    dissolve(current)
    return
  }

  // Both ends show the lifted picture; the destination may be on another slide of its gallery
  const to = measure(destination, image)
  const from = typeof current.from === 'number' ? besideScreen(to, current.from) : current.from
  image.style.visibility = ''
  destination.style.visibility = 'hidden'
  current.destination = destination

  // From here on it belongs to the new page and scrolls with it
  image.style.position = 'absolute'
  place(image, { ...to, left: to.left + window.scrollX, top: to.top + window.scrollY })
  image.style.clipPath = clipPath(to)

  const scale = from.width / to.width
  image
    .animate(
      [
        {
          transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${scale})`,
          clipPath: clipPath(from, scale),
        },
        { transform: 'none', clipPath: clipPath(to) },
      ],
      typeof current.from === 'number'
        ? PASSING
        : { duration: DURATION.enter * 1000, easing: cssEase(EASING_SOFT) },
    )
    .finished.then(() => {
      destination.style.visibility = ''
      dissolve(current)
    }, () => {})
}

const PASSING: KeyframeAnimationOptions = { duration: PASSING_MS, easing: cssEase(EASING), fill: 'forwards' }

/** Both pictures travel the same distance, like two frames of one film */
const leaveBy = (side: Side) => [
  { transform: 'none' },
  { transform: `translateX(${-side * window.innerWidth}px) scale(${PASSING_SCALE})` },
]

function besideScreen(to: Placement, side: Side): Placement {
  const shrink = (value: number) => value * PASSING_SCALE
  return {
    left: to.left + side * window.innerWidth + (to.width - shrink(to.width)) / 2,
    top: to.top + (to.height - shrink(to.height)) / 2,
    width: shrink(to.width),
    height: shrink(to.height),
    crop: to.crop.map(shrink) as Placement['crop'],
    radii: to.radii,
  }
}

/** Hands over to the page underneath: its picture, corners and controls show through */
function dissolve(current: Flight) {
  current.image
    .animate([{ opacity: 1 }, { opacity: 0 }], { duration: DURATION.fast * 1000, easing: 'ease-out', fill: 'forwards' })
    .finished.then(() => {
      if (flight === current) endFlight()
    }, () => {})
}

function endFlight() {
  if (!flight) return

  clearTimeout(flight.timeout)
  flight.stage.remove()
  if (flight.destination) flight.destination.style.visibility = ''
  flight = null
}

/** During a crossfade there are two: the one coming in is the last */
function shownImage(frame: HTMLElement) {
  const images = frame.querySelectorAll('img')
  const image = images[images.length - 1]
  return image && image.getBoundingClientRect().width > 0 ? image : null
}

function isOnScreen(element: HTMLElement) {
  const { top, bottom } = element.getBoundingClientRect()
  return bottom > 0 && top < window.innerHeight
}

/** Resolves `object-fit` into plain geometry; `picture` is what will be painted there */
function measure(box: HTMLImageElement, picture = box): Placement {
  const rect = box.getBoundingClientRect()
  const naturalWidth = picture.naturalWidth || rect.width
  const naturalHeight = picture.naturalHeight || rect.height
  const fit = getComputedStyle(box).objectFit === 'contain' ? Math.min : Math.max
  const scale = fit(rect.width / naturalWidth, rect.height / naturalHeight)
  const width = naturalWidth * scale
  const height = naturalHeight * scale
  const cropX = Math.max(0, (width - rect.width) / 2)
  const cropY = Math.max(0, (height - rect.height) / 2)
  const left = rect.left + (rect.width - width) / 2
  const top = rect.top + (rect.height - height) / 2

  return {
    left,
    top,
    width,
    height,
    crop: [cropY, cropX, cropY, cropX],
    radii: cornerRadii(box, left + cropX, top + cropY, left + width - cropX, top + height - cropY),
  }
}

/** The rounded corners come from whichever ancestor clips the image at that corner */
function cornerRadii(box: HTMLElement, left: number, top: number, right: number, bottom: number) {
  const radii: Placement['radii'] = [0, 0, 0, 0]
  let ancestor = box.parentElement

  for (let level = 0; ancestor && level < 6; level++, ancestor = ancestor.parentElement) {
    const style = getComputedStyle(ancestor)
    if (style.overflow === 'visible') continue

    const rect = ancestor.getBoundingClientRect()
    const near = (a: number, b: number) => Math.abs(a - b) < 3
    const corners = [
      near(rect.left, left) && near(rect.top, top) && style.borderTopLeftRadius,
      near(rect.right, right) && near(rect.top, top) && style.borderTopRightRadius,
      near(rect.right, right) && near(rect.bottom, bottom) && style.borderBottomRightRadius,
      near(rect.left, left) && near(rect.bottom, bottom) && style.borderBottomLeftRadius,
    ]
    corners.forEach((radius, index) => {
      if (radius) radii[index] = Math.max(radii[index], parseFloat(radius))
    })
  }

  return radii
}

/** `scale` is the one the image is drawn at: the clip is applied before it */
function clipPath({ crop, radii }: Placement, scale = 1) {
  const px = (values: number[]) => values.map((value) => `${value / scale}px`).join(' ')
  return `inset(${px(crop)} round ${px(radii)})`
}

function place(image: HTMLElement, { left, top, width, height }: Placement) {
  Object.assign(image.style, { left: `${left}px`, top: `${top}px`, width: `${width}px`, height: `${height}px` })
}
