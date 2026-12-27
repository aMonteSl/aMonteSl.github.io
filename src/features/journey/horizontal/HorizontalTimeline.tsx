'use client'

import { useRef } from 'react'
import { AnimatePresence, motion, useInView } from 'framer-motion'
import { JOURNEY_ENTRIES } from '@/content/journey'
import { useElementWidth } from '@/lib/hooks/useElementWidth'
import { useReducedMotion } from '@/lib/motion'
import { JourneyDetailCard } from '../JourneyDetailCard'
import { useGlowCycle } from '../useGlowCycle'
import type { JourneyState } from '../useJourneyState'
import { DrillDownTimeline } from './DrillDownTimeline'
import { OverviewTimeline } from './OverviewTimeline'

const ENTRY_IDS = JOURNEY_ENTRIES.map((entry) => entry.id)

/** Timeline from `lg` up: all the years, or the months of the open one */
export function HorizontalTimeline({ journey }: { journey: JourneyState }) {
  // The observers sit on this wrapper, which stays mounted when the view switches. Below `lg` it is
  // hidden with CSS, so it never counts as in view and nothing in it runs.
  const ref = useRef<HTMLDivElement>(null)
  const isInView = useInView(ref, { amount: 0.05 })
  const hasEntered = useInView(ref, { once: true, amount: 0.2 })
  const reduceMotion = useReducedMotion()
  const litId = useGlowCycle(ENTRY_IDS, isInView && !reduceMotion)
  const [rulerRef, trackWidth] = useElementWidth<HTMLDivElement>()
  const { openYear } = journey

  return (
    <div ref={ref} className="relative w-full max-lg:hidden">
      {/* Invisible ruler with the track insets; always mounted so the marker stagger survives view switches */}
      <div ref={rulerRef} aria-hidden="true" className="pointer-events-none absolute inset-x-6 top-0 h-0 sm:inset-x-8" />
      <AnimatePresence mode="wait">
        {openYear === null ? (
          <motion.div
            key="overview"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <OverviewTimeline journey={journey} litId={litId} hasEntered={hasEntered} trackWidth={trackWidth} />
          </motion.div>
        ) : (
          <motion.div
            key={`drilldown-${openYear}`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            <DrillDownTimeline year={openYear} journey={journey} litId={litId} hasEntered trackWidth={trackWidth} />
          </motion.div>
        )}
      </AnimatePresence>

      <JourneyDetailCard journey={journey} className="mt-10" />
    </div>
  )
}
