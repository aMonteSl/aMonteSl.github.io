'use client'

import { useEffect, useState } from 'react'

/** Each entry fades in for 1.5s (`.journey-glow` in globals.css) and stays lit for 2.5s more */
const STEP_MS = 4000

/**
 * Lights the journey entries up one after another, starting at a random one.
 *
 * Returns the id of the lit entry. CSS does the crossfade, so React only renders once per
 * step, and nothing runs while `enabled` is false.
 */
export function useGlowCycle(ids: string[], enabled: boolean): string | null {
  const [litIndex, setLitIndex] = useState<number | null>(null)

  useEffect(() => {
    if (!enabled || ids.length === 0) return

    setLitIndex(Math.floor(Math.random() * ids.length))
    const timer = setInterval(() => setLitIndex((index) => ((index ?? 0) + 1) % ids.length), STEP_MS)

    return () => {
      clearInterval(timer)
      setLitIndex(null)
    }
  }, [enabled, ids])

  return litIndex === null ? null : ids[litIndex] ?? null
}
