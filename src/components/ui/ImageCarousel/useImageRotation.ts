'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { usePageVisible } from '@/lib/hooks/usePageVisible'
import { useReducedMotion } from '@/lib/motion'

interface UseImageRotationOptions {
  total: number
  /** Milliseconds each image stays */
  interval: number
  paused: boolean
  /** Off screen the carousel stops and goes back to its first image */
  isVisible: boolean
}

/** What the progress bar needs to follow the rotation */
export interface CarouselClock {
  interval: number
  isRunning: boolean
  /** There is no autoplay at all, so there is nothing to count down */
  isDisabled: boolean
  /** Changes every time the countdown starts again */
  turn: number
  /** Milliseconds of the current turn already spent when it was last paused */
  getElapsed: () => number
}

/** Rotates through the images. A single timer per image: nothing runs in between. */
export function useImageRotation({ total, interval, paused, isVisible }: UseImageRotationOptions) {
  const prefersReducedMotion = useReducedMotion()
  const isPageVisible = usePageVisible()
  const [{ index, turn }, setPosition] = useState({ index: 0, turn: 0 })
  const spentRef = useRef({ turn: 0, elapsed: 0 })

  const isDisabled = total <= 1 || prefersReducedMotion
  const isRunning = !isDisabled && !paused && isVisible && isPageVisible

  /** Every change of image starts a new turn */
  const goTo = useCallback((nextIndex: number) => {
    setPosition((current) => ({ index: nextIndex, turn: current.turn + 1 }))
  }, [])
  /** Off screen it goes back to the start; if it never left it, there is nothing to render again */
  const reset = useCallback(() => {
    setPosition((current) => (current.index === 0 ? current : { index: 0, turn: current.turn + 1 }))
  }, [])
  const move = useCallback((step: 1 | -1) => {
    setPosition((current) => ({ index: (current.index + step + total) % total, turn: current.turn + 1 }))
  }, [total])
  const next = useCallback(() => move(1), [move])
  const prev = useCallback(() => move(-1), [move])

  const getElapsed = useCallback(
    () => (spentRef.current.turn === turn ? spentRef.current.elapsed : 0),
    [turn],
  )

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- leaving the screen starts the turn over
    if (!isVisible) reset()
  }, [isVisible, reset])

  // Pausing keeps the time already spent, so resuming only waits for what was left
  useEffect(() => {
    if (!isRunning) return

    const startedAt = performance.now() - getElapsed()
    const timer = setTimeout(next, interval - getElapsed())

    return () => {
      clearTimeout(timer)
      spentRef.current = { turn, elapsed: performance.now() - startedAt }
    }
  }, [isRunning, interval, next, turn, getElapsed])

  const clock: CarouselClock = { interval, isRunning, isDisabled, turn, getElapsed }

  return { currentIndex: index, goTo, next, prev, clock, prefersReducedMotion }
}
