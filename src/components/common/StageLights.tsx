'use client'

import { useEffect, useId, useRef } from 'react'

/** Where each spotlight hangs, as a share of the screen width */
const RIG = [0.2, 0.5, 0.8] as const
/** Each lamp turns at its own pace, so the three never move as one block */
const EASING = [0.07, 0.1, 0.085] as const
/** How far a beam may swing either side of straight down */
const MAX_SWING_DEG = 60
/** Height of the fixed header: the lamps hang just under it */
const HEADER_PX = { base: 56, sm: 64 }

interface Aim {
  angle: number
  x: number
  y: number
}

function rigY() {
  return window.innerWidth >= 640 ? HEADER_PX.sm + 36 : HEADER_PX.base + 26
}

/** Angle in CSS conic terms (0deg up, clockwise, so straight down is 180deg) from a lamp to a point */
function aimAt(lampX: number, lampY: number, x: number, y: number) {
  const angle = (Math.atan2(x - lampX, -(y - lampY)) * 180) / Math.PI
  const normalised = angle < 0 ? angle + 360 : angle
  return Math.min(180 + MAX_SWING_DEG, Math.max(180 - MAX_SWING_DEG, normalised))
}

/** Every lamp aimed at one point: by default the middle of the screen, so the beams cross */
function aimAll(x: number, y: number): Aim[] {
  const top = rigY()
  return RIG.map((share) => ({ angle: aimAt(window.innerWidth * share, top, x, y), x, y }))
}

/** A small theatre spotlight: yoke, barrel and a glowing lens, drawn pointing down */
function Fixture() {
  const id = `stage${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`
  const barrel = `${id}-barrel`
  const lens = `${id}-lens`
  return (
    <svg viewBox="0 0 32 40" className="h-8 w-7 overflow-visible sm:h-12 sm:w-10" aria-hidden="true">
      <defs>
        <linearGradient id={barrel} x1="0" x2="1">
          <stop offset="0" stopColor="#120c0a" />
          <stop offset="0.45" stopColor="#2a1c17" />
          <stop offset="1" stopColor="#0c0807" />
        </linearGradient>
        <radialGradient id={lens} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#fff1e2" />
          <stop offset="0.55" stopColor="#f3c9ae" />
          <stop offset="1" stopColor="#a66b57" />
        </radialGradient>
      </defs>
      {/* Yoke from the rail to the pivot */}
      <path d="M8 2 V14 M24 2 V14 M8 2 H24" stroke="#a66b57" strokeWidth="1.5" fill="none" strokeLinecap="round" />
      {/* Barrel */}
      <rect x="7" y="9" width="18" height="22" rx="3" fill={`url(#${barrel})`} stroke="#a66b57" strokeOpacity="0.7" />
      <rect x="9" y="12" width="14" height="1" fill="#dca293" opacity="0.25" />
      {/* Lens, facing down */}
      <ellipse cx="16" cy="32" rx="8" ry="3" fill={`url(#${lens})`} />
      <ellipse cx="16" cy="33" rx="13" ry="6" fill="#ffd6ba" opacity="0.18" />
    </svg>
  )
}

/**
 * Three theatre spotlights hang on a rig under the header. Their beams cross over
 * the middle of the screen and, with a mouse, turn towards the pointer at slightly
 * different speeds. The lighting is fixed, so it stays with the reader down the page.
 * Touch screens and reduced motion keep the resting position.
 */
export function StageLights() {
  const beamsRef = useRef<HTMLDivElement>(null)
  const rigRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const beams = beamsRef.current
    const rig = rigRef.current
    if (!beams || !rig) return

    const lamps = Array.from(rig.querySelectorAll<HTMLElement>('[data-lamp]'))
    const rays = Array.from(beams.querySelectorAll<HTMLElement>('[data-beam]'))
    const pools = Array.from(beams.querySelectorAll<HTMLElement>('[data-pool]'))

    const restingPoint = () => ({ x: window.innerWidth / 2, y: window.innerHeight * 0.62 })
    let current = aimAll(restingPoint().x, restingPoint().y)
    let target = current.map((aim) => ({ ...aim }))
    let frame = 0

    const apply = () => {
      current.forEach((aim, index) => {
        lamps[index]?.style.setProperty('transform', `translateX(-50%) rotate(${(aim.angle - 180).toFixed(2)}deg)`)
        rays[index]?.style.setProperty('--beam-angle', `${aim.angle.toFixed(2)}deg`)
        pools[index]?.style.setProperty('transform', `translate(${aim.x.toFixed(1)}px, ${aim.y.toFixed(1)}px) translate(-50%, -50%)`)
      })
    }

    const paint = () => {
      let settled = true
      current = current.map((aim, index) => {
        const goal = target[index]
        const ease = EASING[index]
        const next = {
          angle: aim.angle + (goal.angle - aim.angle) * ease,
          x: aim.x + (goal.x - aim.x) * ease,
          y: aim.y + (goal.y - aim.y) * ease,
        }
        if (Math.abs(goal.angle - next.angle) > 0.05 || Math.abs(goal.x - next.x) > 0.5 || Math.abs(goal.y - next.y) > 0.5) {
          settled = false
        }
        return next
      })
      apply()
      frame = settled ? 0 : window.requestAnimationFrame(paint)
    }

    const retarget = (x: number, y: number) => {
      const clampedY = Math.min(window.innerHeight * 0.9, Math.max(window.innerHeight * 0.35, y))
      target = aimAll(x, clampedY)
      if (!frame) frame = window.requestAnimationFrame(paint)
    }

    apply()
    beams.style.opacity = '1'

    const onResize = () => {
      const rest = restingPoint()
      current = aimAll(rest.x, rest.y)
      target = current.map((aim) => ({ ...aim }))
      apply()
    }
    window.addEventListener('resize', onResize)

    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)')
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const follows = finePointer.matches && !reducedMotion.matches
    const onMove = (event: PointerEvent) => retarget(event.clientX, event.clientY)
    if (follows) window.addEventListener('pointermove', onMove, { passive: true })

    return () => {
      window.removeEventListener('resize', onResize)
      window.removeEventListener('pointermove', onMove)
      window.cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <>
      {/* Light: behind the content */}
      <div ref={beamsRef} aria-hidden="true" className="stage-light pointer-events-none fixed inset-0 -z-[1] overflow-hidden">
        {RIG.map((share) => (
          <div key={share} data-beam className="stage-light__beam" style={{ ['--beam-x' as string]: `${share * 100}%` }} />
        ))}
        {RIG.map((share) => (
          <div key={share} data-pool className="stage-light__pool" />
        ))}
      </div>

      {/* The lamps themselves: small, hanging under the header */}
      <div ref={rigRef} aria-hidden="true" className="stage-rig pointer-events-none fixed inset-x-0 top-14 z-30 h-0 sm:top-16">
        {RIG.map((share) => (
          <div key={share} data-lamp className="stage-rig__lamp" style={{ left: `${share * 100}%` }}>
            <Fixture />
          </div>
        ))}
      </div>
    </>
  )
}
