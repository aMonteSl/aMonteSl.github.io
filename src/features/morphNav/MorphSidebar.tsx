'use client'

import { cubicBezier, motion, useScroll, useTransform } from 'framer-motion'
import { useMorphNav } from '@/features/morphNav/MorphNavProvider'
import { SIDEBAR_WIDTH_CLASS } from '@/features/morphNav/layout'
import { SidebarPanel } from '@/features/morphNav/SidebarPanel'
import { MorphDrawer } from '@/features/morphNav/MorphDrawer'
import { EASING_OUT } from '@/lib/motion'
import { cn } from '@/lib/utils'

const unroll = cubicBezier(...EASING_OUT)

/**
 * The sidebar the header folds into once the hero has gone by (from `xl`).
 * Below `xl` the same content lives in the drawer rendered by `MorphDrawer`.
 */
export function MorphSidebar() {
  const { flight, isMorphed, prefersReducedMotion } = useMorphNav()

  // Its backdrop unrolls downwards from the header while the links travel to their rows (NavFlight)
  const backdropHeight = useTransform(flight, (value) => unroll(value))
  const backdropOpacity = useTransform(flight, [0, 0.15], [0, 1])
  const edgeOpacity = useTransform(flight, [0.6, 1], [0, 1])
  const { scrollYProgress } = useScroll()
  // Reduced motion is resolved inside the transform: framer ignores a style that turns from a
  // motion value into a plain number
  const pageProgressScale = useTransform(scrollYProgress, (value) => (
    prefersReducedMotion ? 1 : 0.02 + 0.98 * value
  ))

  return (
    <>
      {/* Desktop sidebar */}
      <motion.aside
        style={{ pointerEvents: isMorphed ? 'auto' : 'none' }}
        className={cn('fixed inset-y-0 left-0 z-30 hidden flex-col border-r border-transparent pt-16 xl:flex', SIDEBAR_WIDTH_CLASS)}
        // Invisible until the header hands over, so the keyboard skips it too
        inert={!isMorphed}
        aria-hidden={!isMorphed}
      >
        <motion.div
          aria-hidden="true"
          style={{ scaleY: backdropHeight, opacity: backdropOpacity }}
          className="absolute inset-0 -right-px origin-top border-r border-[var(--border)]/70 bg-[var(--bg)]/92 backdrop-blur-xl"
        />
        <motion.div
          aria-hidden="true"
          style={{ opacity: edgeOpacity }}
          className="pointer-events-none absolute bottom-0 right-[-1px] top-0 w-px bg-[var(--border)]/35"
        >
          <motion.div
            className="h-full w-px origin-top bg-[var(--accent)] shadow-[0_0_18px_rgba(220,162,147,0.45)]"
            style={{ scaleY: pageProgressScale }}
          />
        </motion.div>
        <SidebarPanel />
      </motion.aside>

      {/* Floating button + drawer below xl */}
      <MorphDrawer />
    </>
  )
}
