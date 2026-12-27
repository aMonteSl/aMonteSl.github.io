'use client'

import { useEffect, useState } from 'react'
import { useMotionValueEvent, useScroll } from 'framer-motion'
import { NAV_ITEMS } from '@/lib/constants'

const SECTION_IDS = NAV_ITEMS.map(({ href }) => href.replace('#', ''))
const LAST_SECTION = SECTION_IDS[SECTION_IDS.length - 1]

/** A section becomes the active one when its top crosses this line, measured from the top of the viewport */
const getActivationLine = () => Math.min(window.innerHeight * 0.38, 360)

/**
 * Section being read. An observer whose area ends at the activation line knows which sections
 * have crossed it, so scrolling never measures the page. At the very bottom it is always the last one.
 */
export function useActiveSection(): string {
  const [crossed, setCrossed] = useState(SECTION_IDS[0])
  const [isAtBottom, setIsAtBottom] = useState(false)
  const { scrollYProgress } = useScroll()

  useMotionValueEvent(scrollYProgress, 'change', (value) => setIsAtBottom(value > 0.999))

  useEffect(() => {
    let observer: IntersectionObserver | null = null

    const observe = () => {
      observer?.disconnect()
      const above = new Set<string>()

      observer = new IntersectionObserver((entries) => {
        for (const { target, isIntersecting } of entries) {
          if (isIntersecting) above.add(target.id)
          else above.delete(target.id)
        }
        setCrossed(SECTION_IDS.findLast((id) => above.has(id)) ?? SECTION_IDS[0])
      }, {
        // Everything above the line counts, however far up it has scrolled
        rootMargin: `1000000px 0px ${Math.round(getActivationLine() - window.innerHeight)}px 0px`,
      })

      for (const id of SECTION_IDS) {
        const section = document.getElementById(id)
        if (section) observer.observe(section)
      }
    }

    observe()
    window.addEventListener('resize', observe)

    return () => {
      observer?.disconnect()
      window.removeEventListener('resize', observe)
    }
  }, [])

  return isAtBottom ? LAST_SECTION : crossed
}
