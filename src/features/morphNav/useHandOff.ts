'use client'

import { useCallback, useEffect, useRef, useState, type RefObject } from 'react'
import { animate, useMotionValue, type MotionValue } from 'framer-motion'
import { SIDEBAR_MEDIA_QUERY } from '@/features/morphNav/layout'

/** Seconds the whole bar takes to fold into the sidebar */
const HAND_OFF_DURATION = 0.85
/** Coming back up it waits this many pixels more, so resting on the threshold never makes it flicker */
const HYSTERESIS_PX = 40

/** From where a part sits in the header to where it lands: centre to centre, plus its change of size */
export interface FlightPath {
  dx: number
  dy: number
  scale: number
}

export interface HandOff {
  /** 0 (header) to 1 (sidebar). A motion value: the flight never renders React. */
  flight: MotionValue<number>
  /** Where the navigation is, or is heading to; it changes once per crossing */
  isMorphed: boolean
  /** Path of each travelling part, by name; empty when there is no sidebar to land on */
  paths: RefObject<Map<string, FlightPath>>
  /** Path of the hamburger to the floating button that replaces it below `xl` */
  menuPath: FlightPath
}

const STILL: FlightPath = { dx: 0, dy: 0, scale: 1 }

function pathBetween(from: Element | null, to: Element | null): FlightPath | null {
  const a = from?.getBoundingClientRect()
  const b = to?.getBoundingClientRect()
  if (!a?.width || !b?.width) return null
  return {
    dx: b.left + b.width / 2 - (a.left + a.width / 2),
    dy: b.top + b.height / 2 - (a.top + a.height / 2),
    scale: b.width / a.width,
  }
}

/** Every `data-nav-from` in the header lands on the `data-nav-to` of the same name in the sidebar */
function measurePaths() {
  const paths = new Map<string, FlightPath>()
  if (!window.matchMedia(SIDEBAR_MEDIA_QUERY).matches) return paths

  for (const from of document.querySelectorAll<HTMLElement>('[data-nav-from]')) {
    const name = from.dataset.navFrom ?? ''
    const path = pathBetween(from, document.querySelector(`[data-nav-to="${name}"]`))
    if (path) paths.set(name, path)
  }
  return paths
}

/**
 * Hands the navigation over from the header to the sidebar when the scroll crosses `threshold`.
 * The scroll only starts it: it then plays to the end, so stopping halfway never leaves two
 * half-faded navigations on screen. Crossing back plays it backwards from wherever it is.
 */
export function useHandOff(threshold: number, prefersReducedMotion: boolean): HandOff {
  const flight = useMotionValue(0)
  const paths = useRef(new Map<string, FlightPath>())
  const [isMorphed, setIsMorphed] = useState(false)
  const [menuPath, setMenuPath] = useState(STILL)
  /** null until the first look at the scroll: a page opened halfway down starts already folded */
  const current = useRef<boolean | null>(null)

  const handOff = useCallback((next: boolean) => {
    const isFirst = current.current === null
    current.current = next
    setIsMorphed(next)

    if (isFirst || prefersReducedMotion) {
      flight.stop()
      flight.set(next ? 1 : 0)
      return
    }

    paths.current = measurePaths()
    setMenuPath(pathBetween(
      document.querySelector('[data-nav-menu]'),
      document.querySelector('[data-nav-menu-slot]'),
    ) ?? STILL)
    const target = next ? 1 : 0
    animate(flight, target, {
      duration: HAND_OFF_DURATION * Math.abs(target - flight.get()),
      ease: 'linear', // each part eases on its own
    })
  }, [flight, prefersReducedMotion])

  useEffect(() => {
    const update = () => {
      const next = window.scrollY >= threshold - (current.current ? HYSTERESIS_PX : 0)
      if (next !== current.current) handOff(next)
    }

    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [threshold, handOff])

  return { flight, isMorphed, paths, menuPath }
}
