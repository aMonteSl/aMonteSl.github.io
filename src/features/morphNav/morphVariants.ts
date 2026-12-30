// Framer Motion variants for the morph navigation system

import { EASING, EASING_OUT } from '@/lib/motion'
import type { FlightPath } from '@/features/morphNav/useHandOff'

/** Slower to start than EASING_OUT: used on one axis only, it bends the path */
const ARC = [0.65, 0, 0.2, 1] as const

/**
 * Floating menu button: the header's hamburger travels to the corner and becomes it, and back.
 * `custom` is the path between both.
 */
export const floatingButtonVariants = {
  hidden: ({ dx, dy, scale }: FlightPath) => ({
    x: -dx,
    y: -dy,
    scale: 1 / scale,
    opacity: 0,
    transition: {
      duration: 0.5,
      ease: EASING_OUT,
      x: { duration: 0.5, ease: ARC },
      opacity: { duration: 0.2, delay: 0.3 },
    },
  }),
  visible: {
    x: 0,
    y: 0,
    scale: 1,
    opacity: 1,
    transition: {
      duration: 0.65,
      ease: EASING_OUT,
      x: { duration: 0.65, ease: ARC },
      opacity: { duration: 0.15 },
    },
  },
}

/**
 * Mobile drawer variants. `custom` is the `inlineSign` of the language: it comes from the side where lines start.
 */
export const drawerVariants = {
  closed: (inlineSign: number) => ({
    x: `${-100 * inlineSign}%`,
    transition: {
      duration: 0.3,
      ease: EASING,
    },
  }),
  open: {
    x: 0,
    transition: {
      duration: 0.35,
      ease: EASING_OUT,
    },
  },
}

/**
 * Backdrop overlay for mobile drawer
 */
export const backdropVariants = {
  hidden: {
    opacity: 0,
    transition: {
      duration: 0.2,
    },
  },
  visible: {
    opacity: 1,
    transition: {
      duration: 0.25,
    },
  },
}
