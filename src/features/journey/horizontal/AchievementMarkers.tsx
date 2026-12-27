'use client'

import { motion, type MotionStyle } from 'framer-motion'
import { useTranslations } from '@/i18n'
import { EASING_SPRING } from '@/lib/motion'
import { cn } from '@/lib/utils'
import type { JourneyItem } from '../journeyItems'
import { MARKER_ROW_CLASSES, staggerMarkers } from '../staggerMarkers'
import { LANE_STYLES } from '../timelineConfig'
import type { JourneyDate } from '../timelineMath'
import type { JourneyState, JourneyTarget } from '../useJourneyState'
import type { HorizontalView } from './EntryBar'

/** Touch (lg+): 32px markers -> 40px; kept tight so a staggered pair 20-25px apart does not cover its neighbour */
const HIT_AREA = "pointer-coarse:before:absolute pointer-coarse:before:content-[''] pointer-coarse:before:-inset-1"

const VIEW_STYLES = {
  overview: {
    halo: 16,
    glow: '24px',
    initial: { scale: 0 },
    shown: { scale: 1 },
    transition: { delay: 0.6 },
  },
  drilldown: {
    halo: 14,
    glow: '20px',
    initial: { scale: 0, opacity: 0 },
    shown: { scale: 1, opacity: 1 },
    transition: { duration: 0.7, ease: EASING_SPRING, delay: 0.4 },
  },
} as const

interface Marker {
  target: JourneyTarget
  item: JourneyItem
  date: JourneyDate
  label: string
  title: string
}

interface AchievementMarkersProps {
  journey: JourneyState
  view: HorizontalView
  /** Whether the open period covers a date */
  includes: (date: JourneyDate) => boolean
  toPercent: (date: JourneyDate) => number
  litId: string | null
  hasEntered: boolean
  /** Track width in px, to keep neighbours from overlapping */
  trackWidth: number
}

/** Amber markers: the milestones of education and work, plus the standalone achievements */
export function AchievementMarkers({
  journey,
  view,
  includes,
  toPercent,
  litId,
  hasEntered,
  trackWidth,
}: AchievementMarkersProps) {
  const t = useTranslations('journey')
  const itemsOf = (lane: JourneyItem['lane']) => journey.items.filter((item) => item.lane === lane)

  const milestones: Marker[] = [...itemsOf('education'), ...itemsOf('work')].flatMap((item) => (
    item.milestones.map(({ id, date }) => {
      const label = journey.getMilestoneLabel(item, id)
      const lane = t(`legend.${item.lane}`)

      return {
        target: { entryId: item.id, milestoneId: id },
        item,
        date,
        label,
        title: view === 'overview'
          ? `${label} (${lane})`
          : `${label} (${journey.format.month(date.month)} ${date.day}) - ${lane}`,
      }
    })
  ))
  const achievements: Marker[] = itemsOf('achievement').map((item) => {
    const label = journey.getTitle(item)
    return { target: { entryId: item.id }, item, date: item.start, label, title: label }
  })

  const markers = [...milestones, ...achievements].filter(({ date }) => includes(date))
  const percents = markers.map(({ date }) => toPercent(date))
  const rows = staggerMarkers(percents, trackWidth)
  const style = VIEW_STYLES[view]

  return markers.map(({ target, item, label, title }, index) => {
    const { hex, halo } = LANE_STYLES[item.lane]

    return (
      <motion.button
        key={`${target.entryId}-${target.milestoneId ?? ''}`}
        type="button"
        className={cn(
          'journey-glow absolute z-20 -translate-x-1/2 -translate-y-1/2 cursor-pointer',
          MARKER_ROW_CLASSES[rows[index]],
          'h-7 w-7 rounded-full bg-amber-400 sm:h-8 sm:w-8',
          HIT_AREA,
          'hover:scale-125 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200',
          journey.isActive(target) && 'scale-125'
        )}
        data-lit={litId === item.id}
        style={{
          left: `${percents[index]}%`,
          '--glow-color': hex,
          '--glow-size': style.glow,
          '--glow-boost': 0.4,
          '--glow-halo': `0 0 ${style.halo}px ${halo}`,
        } as MotionStyle}
        initial={style.initial}
        animate={hasEntered ? style.shown : undefined}
        transition={style.transition}
        title={title}
        aria-label={label}
        {...journey.getTargetProps(target)}
      />
    )
  })
}
