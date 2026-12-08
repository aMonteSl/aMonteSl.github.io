'use client'

import { useEffect, useRef } from 'react'

/**
 * A soft warm spotlight that follows the pointer, behind the content.
 * Only for fine pointers and when motion is allowed; touch devices never see it.
 */
export function CursorGlow() {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const element = ref.current
    if (!element) return
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)')
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (!finePointer.matches || reducedMotion.matches) return

    let frame = 0
    let x = 0
    let y = 0

    const paint = () => {
      frame = 0
      element.style.setProperty('--glow-x', `${x}px`)
      element.style.setProperty('--glow-y', `${y}px`)
    }

    const onMove = (event: PointerEvent) => {
      x = event.clientX
      y = event.clientY
      element.style.opacity = '1'
      if (!frame) frame = window.requestAnimationFrame(paint)
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-[1] opacity-0 transition-opacity duration-700"
      style={{
        background:
          'radial-gradient(38rem circle at var(--glow-x, 50%) var(--glow-y, 30%), rgba(220, 162, 147, 0.11), transparent 70%)',
      }}
    />
  )
}
