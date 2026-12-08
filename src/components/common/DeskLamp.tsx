'use client'

import { useEffect, useRef } from 'react'

/** How far the beam may swing either side of straight down */
const MAX_SWING_DEG = 55
/** Share of the remaining distance covered each frame: lower is a slower, heavier lamp */
const EASING = 0.09

/**
 * One desk lamp hanging at the top centre of the screen: a warm bulb, a soft
 * beam and a pool of light where it lands. It is fixed, so the light stays with
 * the reader all the way down the page. With a mouse, the beam turns towards the
 * pointer and the pool follows it; on touch screens, or with reduced motion, it
 * simply shines straight down.
 */
export function DeskLamp() {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const element = ref.current
    if (!element) return
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)')
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (!finePointer.matches || reducedMotion.matches) return

    // Current and target state: beam angle (180 = down) and pool centre in px
    const current = { angle: 180, x: window.innerWidth / 2, y: window.innerHeight * 0.69 }
    const target = { ...current }
    let frame = 0

    const paint = () => {
      current.angle += (target.angle - current.angle) * EASING
      current.x += (target.x - current.x) * EASING
      current.y += (target.y - current.y) * EASING
      element.style.setProperty('--lamp-angle', `${current.angle.toFixed(2)}deg`)
      element.style.setProperty('--pool-x', `${current.x.toFixed(1)}px`)
      element.style.setProperty('--pool-y', `${current.y.toFixed(1)}px`)

      const settled =
        Math.abs(target.angle - current.angle) < 0.05 &&
        Math.abs(target.x - current.x) < 0.5 &&
        Math.abs(target.y - current.y) < 0.5
      frame = settled ? 0 : window.requestAnimationFrame(paint)
    }

    const onMove = (event: PointerEvent) => {
      const lampX = window.innerWidth / 2
      const lampY = -window.innerHeight * 0.06
      // CSS conic angles: 0deg points up and grow clockwise, so straight down is 180deg
      const angle = (Math.atan2(event.clientX - lampX, -(event.clientY - lampY)) * 180) / Math.PI
      const normalised = angle < 0 ? angle + 360 : angle
      target.angle = Math.min(180 + MAX_SWING_DEG, Math.max(180 - MAX_SWING_DEG, normalised))
      target.x = event.clientX
      target.y = Math.min(window.innerHeight * 0.9, Math.max(window.innerHeight * 0.35, event.clientY))
      if (!frame) frame = window.requestAnimationFrame(paint)
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <div ref={ref} aria-hidden="true" className="desk-lamp pointer-events-none fixed inset-0 -z-[1] overflow-hidden">
      <div className="desk-lamp__beam" />
      <div className="desk-lamp__pool" />
      <div className="desk-lamp__source" />
    </div>
  )
}
