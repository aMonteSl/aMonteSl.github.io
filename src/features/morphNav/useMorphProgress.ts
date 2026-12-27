'use client'

import { useEffect, useState } from 'react'
import { useMotionValue, type MotionValue } from 'framer-motion'

/** Scroll positions (px) where the header starts handing over to the sidebar and where it is done */
export interface MorphRange {
  start: number
  end: number
}

interface MorphProgress {
  /** 0 (header) to 1 (sidebar). A motion value: following the scroll never renders React. */
  progress: MotionValue<number>
  /** Whether the hand-over is complete; this one is state, and changes once per crossing */
  isMorphed: boolean
}

/** Follows the scroll through the morph. With reduced motion it jumps from 0 to 1 halfway. */
export function useMorphProgress({ start, end }: MorphRange, prefersReducedMotion: boolean): MorphProgress {
  const progress = useMotionValue(0)
  const [isMorphed, setIsMorphed] = useState(false)

  useEffect(() => {
    const update = () => {
      const ratio = Math.max(0, Math.min(1, (window.scrollY - start) / (end - start)))
      const value = prefersReducedMotion ? Math.round(ratio) : ratio
      progress.set(value)
      setIsMorphed(value === 1)
    }

    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [start, end, prefersReducedMotion, progress])

  return { progress, isMorphed }
}
