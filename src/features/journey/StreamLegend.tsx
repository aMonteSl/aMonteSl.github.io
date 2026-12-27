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
 * Compact pill-style design with interactive filtering
 */
export function StreamLegend({ visibleLanes, onToggleLane }: StreamLegendProps) {
  const t = useTranslations('journey')

  return (
    <div
      className="flex flex-wrap items-center justify-center gap-3 sm:gap-4"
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
              'flex min-h-9 items-center gap-2 rounded-full px-3 py-1.5 pointer-coarse:min-h-11 pointer-coarse:px-4',
              // No transform here: framer drives the hover/tap scale
              'transition-[opacity,background-color,box-shadow] duration-300 cursor-pointer',
              isVisible
                ? 'bg-[var(--card)]/60 ring-1 ring-[var(--border)]/30 hover:ring-[var(--border)]/60'
                : 'bg-[var(--card)]/30 ring-1 ring-[var(--border)]/10 opacity-50',
              'text-xs font-medium'
            )}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.98 }}
            aria-pressed={isVisible}
            title={t(isVisible ? 'legendHide' : 'legendShow', { lane: label })}
          >
            {/* Color dot */}
            <motion.span
              className={cn('w-2 h-2 rounded-full', styles.bg)}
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
