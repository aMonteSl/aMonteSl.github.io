'use client'

import { useEffect, useRef } from 'react'
import { useReducedMotion } from '@/lib/motion'

/** Radius of the light in px. Cards further away than this are left alone. */
const GLOW_RADIUS = 320

/**
 * A soft light that follows the mouse or the finger across a group of cards. Put the returned
 * ref on the group and a <CardGlow /> inside each card. The look is in globals.css (`.card-glow`).
 *
 * It only writes CSS variables, at most once per frame and only while the group is being
 * pointed at, so React never renders and nothing runs at rest.
 */
export function usePointerGlow<T extends HTMLElement>() {
  const groupRef = useRef<T>(null)
  const reducedMotion = useReducedMotion(true)

  useEffect(() => {
    const group = groupRef.current
    if (!group || reducedMotion) return

    let x = 0
    let y = 0
    let frame = 0

    const paint = () => {
      frame = 0
      const glows = Array.from(group.querySelectorAll<HTMLElement>('.card-glow'))
      const boxes = glows.map((glow) => glow.getBoundingClientRect())

      glows.forEach((glow, index) => {
        const { left, right, top, bottom } = boxes[index]
        const isNear =
          x > left - GLOW_RADIUS && x < right + GLOW_RADIUS && y > top - GLOW_RADIUS && y < bottom + GLOW_RADIUS

        glow.classList.toggle('is-lit', isNear)
        if (!isNear) return
        glow.style.setProperty('--glow-x', `${x - left}px`)
        glow.style.setProperty('--glow-y', `${y - top}px`)
      })
    }

    const schedule = () => {
      frame ||= requestAnimationFrame(paint)
    }

    const moveTo = (point: { clientX: number; clientY: number }) => {
      x = point.clientX
      y = point.clientY
      schedule()
    }

    const turnOff = () => {
      cancelAnimationFrame(frame)
      frame = 0
      group.querySelectorAll('.card-glow').forEach((glow) => glow.classList.remove('is-lit'))
    }

    // Fingers go through touch events: pointer events stop as soon as the page starts scrolling
    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== 'touch') moveTo(event)
    }
    const onPointerLeave = (event: PointerEvent) => {
      if (event.pointerType !== 'touch') turnOff()
    }
    const onTouch = (event: TouchEvent) => moveTo(event.touches[0])

    const passive = { passive: true }
    group.addEventListener('pointermove', onPointerMove, passive)
    group.addEventListener('pointerleave', onPointerLeave, passive)
    group.addEventListener('touchstart', onTouch, passive)
    group.addEventListener('touchmove', onTouch, passive)
    group.addEventListener('touchend', turnOff, passive)
    group.addEventListener('touchcancel', turnOff, passive)

    return () => {
      turnOff()
      group.removeEventListener('pointermove', onPointerMove)
      group.removeEventListener('pointerleave', onPointerLeave)
      group.removeEventListener('touchstart', onTouch)
      group.removeEventListener('touchmove', onTouch)
      group.removeEventListener('touchend', turnOff)
      group.removeEventListener('touchcancel', turnOff)
    }
  }, [reducedMotion])

  return groupRef
}
