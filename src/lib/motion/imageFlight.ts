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
 * Navigation never waits for it. With reduced motion, no image or an old browser, `liftImage`
 * does nothing and the page simply changes.
 */
export function imageFrame(key: string) {
  return {
    'data-image-frame': key,
    ref: (frame: HTMLElement | null) => {
      if (!frame || flight?.key !== key) return
      requestAnimationFrame(() => landWhenSettled(frame, key))
    },
  }
}

interface Flight {
  key: string
  image: HTMLImageElement
  /** Page-coloured layer between the flying image and the pages, so one dissolves into the other */
  veil: HTMLElement
  from: Placement
  landing: boolean
  timeout: number
  /** The image waiting under the flying one, hidden until it lands */
  destination?: HTMLImageElement
}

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
/** Going back, the browser restores the scroll position a few frames after the page is there */
const MAX_SCROLL_WAIT_MS = 300

let flight: Flight | null = null

const cssEase = (easing: readonly number[]) => `cubic-bezier(${easing.join(', ')})`

/**
 * @param seenAtY Scroll position the visitor was seeing, when the browser may have moved it already
 */
export function liftImage(key: string, seenAtY = window.scrollY) {
  endFlight()
  if (typeof Element.prototype.animate !== 'function') return
  if (window.matchMedia(REDUCED_MOTION_QUERY).matches) return

  const frame = document.querySelector<HTMLElement>(`[data-image-frame="${CSS.escape(key)}"]`)
  const source = frame && shownImage(frame)
  if (!source) return

  const from = measure(source)
  from.top += window.scrollY - seenAtY
  if (from.top + from.height <= 0 || from.top >= window.innerHeight) return

  const image = document.createElement('img')
  image.src = source.currentSrc || source.src
  image.alt = ''
  image.setAttribute('aria-hidden', 'true')
  Object.assign(image.style, {
    position: 'fixed',
    zIndex: '61',
    maxWidth: 'none',
    pointerEvents: 'none',
    transformOrigin: '0 0',
    willChange: 'transform, clip-path',
    clipPath: clipPath(from),
  })
  place(image, from)

  const veil = document.createElement('div')
  veil.setAttribute('aria-hidden', 'true')
  Object.assign(veil.style, {
    position: 'fixed',
    inset: '0',
    zIndex: '60',
    pointerEvents: 'none',
    background: 'var(--bg)',
  })

  document.body.append(veil, image)
  veil.animate([{ opacity: 0 }, { opacity: 1 }], { duration: DURATION.fast * 1000, easing: cssEase(EASING) })

  flight = { key, image, veil, from, landing: false, timeout: window.setTimeout(endFlight, MAX_WAIT_MS) }
}

interface BackFlight {
  key: string
  /** Page the image goes back to */
  toPath: string
  seenAtY: number
}

let backFlight: BackFlight | null = null

/** While the returned cleanup has not run, going back to `toPath` lifts the image too */
export function liftImageOnBack(key: string, toPath: string) {
  const armed: BackFlight = { key, toPath, seenAtY: window.scrollY }
  // Going back, the browser may scroll before `popstate`; the scroll event always comes later
  const rememberScroll = () => {
    armed.seenAtY = window.scrollY
  }

  backFlight = armed
  window.addEventListener('scroll', rememberScroll, { passive: true })
  return () => {
    window.removeEventListener('scroll', rememberScroll)
    if (backFlight === armed) backFlight = null
  }
}

// Registered with the module, not from an effect: listeners run in order, and once the router's
// has run the page being left is already gone
if (typeof window !== 'undefined') window.addEventListener('popstate', handleBack)

function handleBack(event: PopStateEvent) {
  if (!backFlight) return

  const { key, toPath, seenAtY } = backFlight
  const trim = (path: string) => path.replace(/\/$/, '')
  if (trim(window.location.pathname) !== trim(toPath)) return

  // The page's smooth scrolling would slide through the whole page on the way to the card
  const root = document.documentElement
  root.style.scrollBehavior = 'auto'
  window.setTimeout(() => {
    root.style.scrollBehavior = ''
  }, MAX_SCROLL_WAIT_MS)

  // Swiping back on a phone already plays the system's own animation
  if (!event.hasUAVisualTransition) liftImage(key, seenAtY)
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
  const { image, veil, from } = current
  const destination = shownImage(frame)
  current.landing = true
  clearTimeout(current.timeout)

  veil
    .animate([{ opacity: 1 }, { opacity: 0 }], { duration: DURATION.slow * 1000, easing: 'ease-out', fill: 'forwards' })
    .finished.then(() => veil.remove(), () => {})

  showWithoutEntrance(frame)
  if (!destination || !isOnScreen(destination)) {
    dissolve(current)
    return
  }

  // Both ends show the lifted picture; the destination may be on another slide of its gallery
  const to = measure(destination, image)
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
      { duration: DURATION.enter * 1000, easing: cssEase(EASING_SOFT) },
    )
    .finished.then(() => {
      destination.style.visibility = ''
      dissolve(current)
    }, () => {})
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
  flight.image.remove()
  flight.veil.remove()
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
