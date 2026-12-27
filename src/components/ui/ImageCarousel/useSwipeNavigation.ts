'use client'

import { useCallback, useEffect, useRef, type PointerEvent as ReactPointerEvent, type RefObject } from 'react'

/** Distance (px) before a drag commits to an axis. */
const SWIPE_AXIS_LOCK_PX = 10
/** Horizontal distance (px) required to count as a swipe. */
const SWIPE_THRESHOLD_PX = 40
/** Downward distance (px) required for a swipe-down to close the lightbox. */
const SWIPE_DOWN_CLOSE_PX = 80

interface SwipeGesture {
  id: number
  pointerType: string
  startX: number
  startY: number
  axis: 'x' | 'y' | null
}

interface UseSwipeNavigationOptions {
  /** Whether horizontal swipes navigate (false for a single image) */
  enabled: boolean
  /** Finger moved left -> show the next image */
  onSwipeLeft: () => void
  /** Finger moved right -> show the previous image */
  onSwipeRight: () => void
  /**
   * Finger (touch/pen only) moved down past SWIPE_DOWN_CLOSE_PX -> e.g. close the lightbox.
   * When omitted, vertical intent releases the gesture so the page can scroll.
   */
  onSwipeDown?: () => void
  /** Set for one tick after a swipe so the trailing click is ignored */
  suppressClickRef: RefObject<boolean>
}

interface SwipeHandlers {
  onPointerDown: (event: ReactPointerEvent<HTMLDivElement>) => void
  onPointerMove: (event: ReactPointerEvent<HTMLDivElement>) => void
  onPointerUp: (event: ReactPointerEvent<HTMLDivElement>) => void
  onPointerCancel: (event: ReactPointerEvent<HTMLDivElement>) => void
}

/**
 * Swipe detection built on pointer events.
 * Horizontal intent captures the pointer so the swipe completes even if it leaves
 * the element. Vertical intent releases the gesture so the page keeps scrolling,
 * unless `onSwipeDown` is provided (lightbox), in which case a touch/pen drag down
 * is tracked and a long enough one closes.
 */
export function useSwipeNavigation({
  enabled,
  onSwipeLeft,
  onSwipeRight,
  onSwipeDown,
  suppressClickRef,
}: UseSwipeNavigationOptions): SwipeHandlers {
  const gestureRef = useRef<SwipeGesture | null>(null)
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    return () => {
      if (resetTimerRef.current) {
        clearTimeout(resetTimerRef.current)
      }
    }
  }, [])

  const onPointerDown = useCallback((event: ReactPointerEvent<HTMLDivElement>) => {
    if ((!enabled && !onSwipeDown) || !event.isPrimary || event.button !== 0) return
    // Arrows and dots handle their own taps.
    if (event.target instanceof Element && event.target.closest('button')) return

    gestureRef.current = {
      id: event.pointerId,
      pointerType: event.pointerType,
      startX: event.clientX,
      startY: event.clientY,
      axis: null,
    }
  }, [enabled, onSwipeDown])

  const onPointerMove = useCallback((event: ReactPointerEvent<HTMLDivElement>) => {
    const gesture = gestureRef.current
    if (!gesture || gesture.id !== event.pointerId || gesture.axis !== null) return

    const dx = event.clientX - gesture.startX
    const dy = event.clientY - gesture.startY
    if (Math.abs(dx) < SWIPE_AXIS_LOCK_PX && Math.abs(dy) < SWIPE_AXIS_LOCK_PX) return

    if (Math.abs(dy) >= Math.abs(dx)) {
      // Vertical intent: track it only when a swipe-down handler exists (touch/pen);
      // otherwise hand the gesture back to the page so it can scroll.
      if (!onSwipeDown || gesture.pointerType === 'mouse') {
        gestureRef.current = null
        return
      }
      gesture.axis = 'y'
    } else if (!enabled) {
      // Single image: nothing to navigate to.
      gestureRef.current = null
      return
    } else {
      gesture.axis = 'x'
    }

    try {
      event.currentTarget.setPointerCapture(event.pointerId)
    } catch {
      // Capture is best-effort; the pointer may already be gone.
    }
  }, [enabled, onSwipeDown])

  const onPointerUp = useCallback((event: ReactPointerEvent<HTMLDivElement>) => {
    const gesture = gestureRef.current
    if (!gesture || gesture.id !== event.pointerId) return

    gestureRef.current = null
    if (gesture.axis === null) return

    const dx = event.clientX - gesture.startX
    const dy = event.clientY - gesture.startY

    if (gesture.axis === 'y') {
      if (!onSwipeDown || dy < SWIPE_DOWN_CLOSE_PX || dy <= Math.abs(dx)) return
      onSwipeDown()
    } else {
      if (Math.abs(dx) < SWIPE_THRESHOLD_PX || Math.abs(dx) <= Math.abs(dy)) return
      if (dx < 0) {
        onSwipeLeft()
      } else {
        onSwipeRight()
      }
    }

    // The browser may still fire a click for this pointer; ignore it.
    suppressClickRef.current = true
    if (resetTimerRef.current) {
      clearTimeout(resetTimerRef.current)
    }
    resetTimerRef.current = setTimeout(() => {
      suppressClickRef.current = false
      resetTimerRef.current = null
    }, 0)
  }, [onSwipeLeft, onSwipeRight, onSwipeDown, suppressClickRef])

  const onPointerCancel = useCallback(() => {
    gestureRef.current = null
  }, [])

  return { onPointerDown, onPointerMove, onPointerUp, onPointerCancel }
}
