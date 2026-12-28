'use client'

import { useMediaQuery } from '@/lib/hooks/useMediaQuery'

export const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)'

/**
 * Whether the visitor asks for reduced motion. Follows changes of the OS setting live.
 *
 * Framer transforms are already covered by <MotionConfig reducedMotion="user"> (LocalizedShell);
 * use this for loops, opacity animations, timers and canvas.
 *
 * @param fallback Value on the server and while hydrating; pass `true` when the still version is the safe one
 */
export function useReducedMotion(fallback = false): boolean {
  return useMediaQuery(REDUCED_MOTION_QUERY, fallback)
}
