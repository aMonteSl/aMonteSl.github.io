'use client'

import { motion, useScroll, useTransform } from 'framer-motion'
import { useMorphNav } from '@/features/morphNav/MorphNavProvider'
import { SIDEBAR_WIDTH_CLASS } from '@/features/morphNav/layout'
import { SidebarPanel } from '@/features/morphNav/SidebarPanel'
import { MorphDrawer } from '@/features/morphNav/MorphDrawer'
import { cn } from '@/lib/utils'

/**
 * The morphing sidebar that appears as user scrolls past the hero (from `xl`).
 * Below `xl` the same content lives in the drawer rendered by `MorphDrawer`.
 */
export function MorphSidebar() {
  const { isMorphed, prefersReducedMotion, morphRange } = useMorphNav()

  // Use Framer Motion's useScroll for smooth scroll-based animations
  const { scrollY, scrollYProgress } = useScroll()

  // The sidebar fades in over the same range the header fades out (see MorphNavProvider).
  // Reduced motion is resolved inside the transforms: framer ignores a style that changes from a motion
  // value to a plain number, which is what happens when the preference arrives after hydration.
  const sidebarProgress = useTransform(scrollY, [morphRange.start, morphRange.end], [0, 1])
  const sidebarOpacity = useTransform(sidebarProgress, (value) => (
    prefersReducedMotion ? (value >= 0.5 ? 1 : 0) : value
  ))
  const sidebarX = useTransform(sidebarProgress, (value) => (prefersReducedMotion ? 0 : -24 * (1 - value)))
  const pageProgressScale = useTransform(scrollYProgress, (value) => (
    prefersReducedMotion ? 1 : 0.02 + 0.98 * value
  ))

  return (
    <>
      {/* Desktop sidebar - uses scroll-based transforms for smooth reveal */}
      <motion.aside
        style={{
          opacity: sidebarOpacity,
          x: sidebarX,
          pointerEvents: isMorphed ? 'auto' : 'none',
        }}
        className={cn(
          'fixed inset-y-0 left-0 z-30 hidden flex-col xl:flex',
          SIDEBAR_WIDTH_CLASS,
          'border-r border-[var(--border)]/70 bg-[var(--bg)]/92 backdrop-blur-xl',
          'pt-16'
        )}
        aria-hidden={!isMorphed}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 right-[-1px] top-0 w-px bg-[var(--border)]/35"
        >
          <motion.div
            className="h-full w-px origin-top bg-[var(--accent)] shadow-[0_0_18px_rgba(220,162,147,0.45)]"
            style={{ scaleY: pageProgressScale }}
          />
        </div>
        <SidebarPanel />
      </motion.aside>

      {/* Floating button + drawer below xl */}
      <MorphDrawer />
    </>
  )
}
