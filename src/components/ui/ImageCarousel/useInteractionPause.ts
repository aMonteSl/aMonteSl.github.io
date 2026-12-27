'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * Pauses autoplay for one interval after a manual interaction so the image the
 * user just picked is not swapped away immediately.
 */
export function useInteractionPause(interval: number): [boolean, () => void] {
  const [isPaused, setIsPaused] = useState(false)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const markInteraction = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current)
    }
    setIsPaused(true)
    timerRef.current = setTimeout(() => {
      setIsPaused(false)
      timerRef.current = null
    }, interval)
  }, [interval])

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current)
      }
    }
  }, [])

  return [isPaused, markInteraction]
}
