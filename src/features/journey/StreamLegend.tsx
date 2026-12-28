'use client'

import { motion } from 'framer-motion'
import { useTranslations } from '@/i18n'
import { cn } from '@/lib/utils'
import { LANE_ORDER, LANE_STYLES } from './timelineConfig'
import type { JourneyLane } from './types'

interface StreamLegendProps {
  /** Lanes shown on the timeline; the others are filtered out */
  visibleLanes: Set<JourneyLane>
  onToggleLane: (lane: JourneyLane) => void
}

/**
 * StreamLegend - Visual key explaining lane colors
 * Each lane can be hidden and shown again
 */
export function StreamLegend({ visibleLanes, onToggleLane }: StreamLegendProps) {
  const t = useTranslations('journey')

  return (
    <div
      className="flex flex-wrap items-center gap-x-6 gap-y-1"
      role="group"
      aria-label={t('legendLabel')}
    >
      {LANE_ORDER.map((lane) => {
        const isVisible = visibleLanes.has(lane)
        const styles = LANE_STYLES[lane]
        const label = t(`legend.${lane}`)

        return (
          <motion.button
            key={lane}
            type="button"
            onClick={() => onToggleLane(lane)}
            className={cn(
              'flex min-h-9 items-center gap-2 py-1.5 pointer-coarse:min-h-11',
              // No transform here: framer drives the hover/tap scale
              'transition-opacity duration-300 cursor-pointer',
              !isVisible && 'line-through opacity-50',
              'text-sm font-medium'
            )}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.98 }}
            aria-pressed={isVisible}
            title={t(isVisible ? 'legendHide' : 'legendShow', { lane: label })}
          >
            {/* Its line in the log */}
            <motion.span
              className={cn('h-0.5 w-5', styles.bg)}
              animate={{ opacity: isVisible ? 1 : 0.3 }}
              aria-hidden="true"
            />
            {/* Label */}
            <span className={cn(styles.text, isVisible ? '' : 'opacity-50')}>
              {label}
            </span>
          </motion.button>
        )
      })}
    </div>
  )
}
