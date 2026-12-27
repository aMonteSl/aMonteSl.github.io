'use client'

import { motion, type MotionStyle, type Transition } from 'framer-motion'
import { EASING_SOFT, EASING_SPRING } from '@/lib/motion'
import { cn } from '@/lib/utils'
import type { JourneyItem, JourneyMilestone } from '../journeyItems'
import { LANE_STYLES } from '../timelineConfig'
import { clampPercent } from '../timelineMath'
import type { JourneyState } from '../useJourneyState'

export type HorizontalView = 'overview' | 'drilldown'

/** Touch (lg+): grows an 8px bar to a 44px-tall target; lane rows are 56px, so rows never overlap */
const BAR_HIT_AREA = "pointer-coarse:before:absolute pointer-coarse:before:content-[''] pointer-coarse:before:-inset-y-[18px] pointer-coarse:before:-inset-x-1"
/** Touch (lg+): 24px point events -> 44px, 20px milestones -> 40px */
const DOT_HIT_AREA = "pointer-coarse:before:absolute pointer-coarse:before:content-[''] pointer-coarse:before:-inset-2.5"

interface ViewStyle {
  bar: string
  barActive: string
  node: string
  pointActive: string
  /** Percent of the track; keeps short stays visible */
  minWidth: number
  glow: { '--glow-size': string; '--glow-boost': number }
  /** Entrance per part; lanes of the overview come in one after another */
  entrance: (laneIndex: number) => Record<'bar' | 'point' | 'startNode' | 'endNode', Transition>
}

const VIEW_STYLES: Record<HorizontalView, ViewStyle> = {
  overview: {
    bar: 'h-2',
    barActive: 'h-2.5',
    node: 'h-3.5 w-3.5',
    pointActive: 'scale-125',
    minWidth: 0,
    glow: { '--glow-size': '20px', '--glow-boost': 0.3 },
    entrance: (laneIndex) => ({
      bar: { duration: 1, ease: EASING_SOFT, delay: laneIndex * 0.15 + 0.2 },
      point: { duration: 0.8, ease: EASING_SOFT, delay: laneIndex * 0.15 + 0.3 },
      startNode: { duration: 0.6, ease: 'easeOut', delay: laneIndex * 0.15 + 0.4 },
      endNode: { duration: 0.6, ease: 'easeOut', delay: laneIndex * 0.15 + 0.5 },
    }),
  },
  drilldown: {
    bar: 'h-2.5 sm:h-3',
    barActive: 'h-4 sm:h-4.5 shadow-2xl',
    node: 'h-4 w-4',
    pointActive: 'scale-150',
    minWidth: 2,
    glow: { '--glow-size': '16px', '--glow-boost': 0.2 },
    entrance: () => ({
      bar: { duration: 0.9, ease: EASING_SOFT, delay: 0.15 },
      point: { duration: 0.7, ease: EASING_SPRING, delay: 0.1 },
      startNode: { duration: 0.5, ease: 'easeOut', delay: 0.3 },
      endNode: { duration: 0.5, ease: 'easeOut', delay: 0.4 },
    }),
  },
}

const HIDDEN = { scale: 0, opacity: 0 }
const SHOWN = { scale: 1, opacity: 1 }

interface EntryProps {
  journey: JourneyState
  item: JourneyItem
  view: HorizontalView
  laneIndex: number
  /** Percent of the track */
  left: number
  /** Entrances wait until the timeline has been reached */
  hasEntered: boolean
}

interface EntryBarProps extends EntryProps {
  right: number
  isLit: boolean
  /** Milestones drawn on the bar itself */
  milestones: Array<JourneyMilestone & { percent: number }>
}

/** An entry that lasts: a bar from start to end, with a node at each side */
export function EntryBar({ journey, item, view, laneIndex, left, right, isLit, milestones, hasEntered }: EntryBarProps) {
  const target = { entryId: item.id }
  const isActive = journey.isActive(target)
  const { bg, hex } = LANE_STYLES[item.lane]
  const style = VIEW_STYLES[view]
  const entrance = style.entrance(laneIndex)
  const width = right - left
  const title = journey.getTitle(item)
  const isOngoing = view === 'overview' && item.status === 'ongoing'

  return (
    <motion.div
      className={cn('journey-glow absolute z-10 rounded-full', bg, isActive ? style.barActive : style.bar)}
      data-lit={isLit}
      style={{
        left: `${left}%`,
        width: `${Math.max(width, style.minWidth)}%`,
        '--glow-color': hex,
        ...style.glow,
      } as MotionStyle}
      initial={{ scaleX: 0, opacity: 0, originX: 0 }}
      animate={hasEntered ? { scaleX: 1, opacity: 1 } : undefined}
      transition={entrance.bar}
    >
      <button
        type="button"
        className={cn('absolute inset-0 cursor-pointer rounded-full', BAR_HIT_AREA)}
        aria-label={title}
        title={`${title} - ${journey.getPeriod(item)}`}
        {...journey.getTargetProps(target)}
      >
        <motion.span
          className={cn('absolute left-0 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-[var(--bg)]', style.node, bg)}
          initial={HIDDEN}
          animate={hasEntered ? SHOWN : undefined}
          transition={entrance.startNode}
        />
        <motion.span
          className={cn(
            'absolute right-0 top-1/2 translate-x-1/2 -translate-y-1/2 rounded-full ring-2',
            style.node,
            bg,
            // An ongoing entry breathes softly; CSS loops cost nothing off screen
            isOngoing ? 'ring-white/60 motion-safe:animate-[journey-breathe_1.8s_ease-in-out_0.6s_infinite]' : 'ring-[var(--bg)]'
          )}
          initial={HIDDEN}
          animate={hasEntered ? SHOWN : undefined}
          transition={entrance.endNode}
        />
      </button>

      {milestones.map(({ id, percent }) => {
        const milestoneTarget = { entryId: item.id, milestoneId: id }
        const label = journey.getMilestoneLabel(item, id)

        return (
          <motion.button
            key={id}
            type="button"
            className={cn(
              'absolute top-1/2 z-20 h-5 w-5 -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-full',
              DOT_HIT_AREA,
              'border border-violet-100/70 bg-violet-300 shadow-[0_0_0_3px_rgba(139,92,246,0.22)]',
              'transition-[scale,background-color,box-shadow] duration-200 hover:scale-125 hover:bg-violet-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-200',
              journey.isActive(milestoneTarget) && 'scale-125 bg-violet-100 shadow-[0_0_0_5px_rgba(139,92,246,0.32),0_0_18px_rgba(139,92,246,0.55)]'
            )}
            style={{ left: `${clampPercent(((percent - left) / Math.max(width, 0.1)) * 100)}%` }}
            initial={HIDDEN}
            animate={hasEntered ? SHOWN : undefined}
            transition={{ duration: 0.45, ease: 'easeOut', delay: 0.5 }}
            title={label}
            aria-label={label}
            {...journey.getTargetProps(milestoneTarget)}
          />
        )
      })}
    </motion.div>
  )
}

/** A one-day event, or an entry that has not started yet (dashed) */
export function EntryPoint({ journey, item, view, laneIndex, left, hasEntered }: EntryProps) {
  const target = { entryId: item.id }
  const { bg, planned } = LANE_STYLES[item.lane]
  const style = VIEW_STYLES[view]
  const title = journey.getTitle(item)

  return (
    <motion.button
      type="button"
      className={cn(
        'absolute top-1/2 z-10 h-5 w-5 -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-full transition-[scale] duration-300 sm:h-6 sm:w-6',
        DOT_HIT_AREA,
        item.status === 'upcoming' ? planned : [bg, 'ring-2 ring-[var(--bg)]'],
        journey.isActive(target) && style.pointActive
      )}
      style={{ left: `${left}%` }}
      initial={HIDDEN}
      animate={hasEntered ? SHOWN : undefined}
      transition={style.entrance(laneIndex).point}
      title={`${title} - ${journey.getPeriod(item)}`}
      aria-label={title}
      {...journey.getTargetProps(target)}
    />
  )
}
