'use client'

import { useTranslations } from '@/i18n'
import { cn } from '@/lib/utils'
import { TIMELINE_START } from '@/content/journey'

import { JourneyDetailCard } from './JourneyDetailCard'
import type { JourneyItem } from './journeyItems'
import { LANE_ORDER, LANE_STYLES } from './timelineConfig'
import { clampPercent, dateToTimelinePercent, type JourneyDate } from './timelineMath'
import type { JourneyState } from './useJourneyState'

/**
 * Tap targets grow through a pseudo-element so the drawing stays small. Lanes are at
 * least ~49px apart (5 lanes at 320px), so 44px-wide targets never overlap sideways.
 */
/** 8px bar -> 44px wide (primary control) */
const HIT_AREA = "before:absolute before:content-[''] before:-inset-x-[18px] before:-inset-y-1"
/** 14px point event -> 44px (primary control) */
const HIT_AREA_POINT = "before:absolute before:content-[''] before:-inset-[15px]"
/** 12px highlight dot on a bar -> 40px (secondary control, stays inside the bar's target) */
const HIT_AREA_HIGHLIGHT = "before:absolute before:content-[''] before:-inset-3.5"

/** Spread the visible lanes across the map without hugging the edges when few remain */
function getLaneLeft(index: number, count: number): number {
  if (count === 1) return 50
  if (count === 2) return 25 + index * 50
  return (index / (count - 1)) * 100
}

/**
 * VerticalTimeline
 * Lane map used below the `lg` breakpoint: years run bottom-to-top, lanes
 * left-to-right, and the detail card follows the map as an in-flow sheet.
 */
export function VerticalTimeline({ journey }: { journey: JourneyState }) {
  const t = useTranslations('journey')
  const { years, today, todayLabel, visibleLanes, items } = journey
  const lanes = LANE_ORDER.filter((lane) => visibleLanes.has(lane))
  const lastYear = years[years.length - 1].year
  /** Percent from the top of the map */
  const toTop = (date: JourneyDate) => 100 - dateToTimelinePercent(date, TIMELINE_START, lastYear)
  // ~6rem per year plus the rail padding, bounded so the map never outgrows the viewport
  const mapHeight = `clamp(32rem, ${years.length * 6 + 5}rem, 86svh)`

  return (
    <div className="relative hidden w-full max-lg:block">
      <div className="mb-4 flex items-center justify-between gap-3 rounded-xl border border-[var(--border)]/20 bg-[var(--card)]/15 px-4 py-3">
        <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--fg-muted)]">
          {t('today')}
        </span>
        <span className="rounded-full border border-[var(--accent)]/35 bg-[var(--accent)]/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--accent)]">
          {todayLabel}
        </span>
      </div>

      <div className="relative overflow-hidden rounded-2xl border border-[var(--border)]/20 bg-[var(--card)]/15 p-4">
        <div className="relative w-full" style={{ height: mapHeight }}>
          {/* Year rail: labels only, the per-year drill-down lives in the horizontal layout */}
          <div className="absolute inset-y-10 left-0 w-11">
            {years.map(({ year, isCurrent, isPreview }) => (
              <span
                key={year}
                className={cn(
                  'absolute right-1 -translate-y-1/2 rounded-full px-2 py-1 font-mono text-[0.62rem] font-semibold',
                  isCurrent
                    ? 'bg-[var(--accent)]/10 text-[var(--accent)]'
                    : isPreview
                      ? 'text-[var(--fg-muted)]/35'
                      : 'text-[var(--fg-muted)]/65'
                )}
                style={{ top: `${toTop({ year, month: 1, day: 1 })}%` }}
              >
                {year}
              </span>
            ))}
          </div>

          {/* Lanes (12px right gutter keeps the last lane inside the card) */}
          <div className="absolute inset-y-10 left-12 right-3">
            <div className="absolute inset-x-0 top-0 h-px bg-[var(--border)]/12" />
            <div className="absolute inset-x-0 bottom-0 h-px bg-[var(--border)]/12" />
            <div
              className="pointer-events-none absolute inset-x-0 h-px -translate-y-1/2 bg-[var(--accent)]/55"
              style={{ top: `${toTop(today)}%` }}
              aria-hidden="true"
            />

            {lanes.map((lane, laneIndex) => (
              <div
                key={lane}
                role="group"
                aria-label={t(`legend.${lane}`)}
                className="absolute inset-y-0"
                style={{ left: `${getLaneLeft(laneIndex, lanes.length)}%` }}
              >
                <div className="absolute inset-y-0 w-px -translate-x-1/2 bg-[var(--border)]/18" aria-hidden="true" />
                <span
                  className={cn(
                    'absolute left-1/2 top-0 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-[var(--bg)]',
                    LANE_STYLES[lane].bg
                  )}
                  aria-hidden="true"
                />

                {items.filter((item) => item.lane === lane).map((item) => {
                  const Entry = item.isPoint ? VerticalPoint : VerticalBar
                  return <Entry key={item.id} journey={journey} item={item} toTop={toTop} />
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Detail sheet: in flow after the map, pinned to the viewport bottom while something is selected */}
      <div className={cn('mt-4', journey.activeItem && 'sticky bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-[45]')}>
        <JourneyDetailCard journey={journey} />
      </div>
    </div>
  )
}

interface VerticalEntryProps {
  journey: JourneyState
  item: JourneyItem
  toTop: (date: JourneyDate) => number
}

/** Unlike the horizontal bars, an entry also lights up while one of its milestones is selected */
function isEntryActive({ isActive, selected }: JourneyState, item: JourneyItem): boolean {
  return isActive({ entryId: item.id }) || selected?.entryId === item.id
}

function VerticalPoint({ journey, item, toTop }: VerticalEntryProps) {
  const { bg, planned } = LANE_STYLES[item.lane]
  const label = journey.getTitle(item)

  return (
    <button
      type="button"
      className={cn(
        'absolute z-20 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-full ring-2 ring-[var(--bg)] transition-all duration-200 hover:scale-125 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]',
        HIT_AREA_POINT,
        item.status === 'upcoming' ? [planned, 'opacity-70'] : bg,
        isEntryActive(journey, item) && 'scale-125 shadow-[0_0_18px_rgba(238,174,148,0.45)]'
      )}
      style={{ top: `${toTop(item.start)}%` }}
      aria-label={label}
      title={label}
      {...journey.getTargetProps({ entryId: item.id })}
    />
  )
}

function VerticalBar({ journey, item, toTop }: VerticalEntryProps) {
  const { bg } = LANE_STYLES[item.lane]
  const label = journey.getTitle(item)
  // Newest on top: the bar hangs from its end date
  const top = toTop(item.end)
  const height = Math.max(toTop(item.start) - top, 2)

  return (
    <div
      className={cn(
        'absolute z-10 w-2 -translate-x-1/2 rounded-full transition-all duration-200 hover:w-3 active:w-3',
        bg,
        isEntryActive(journey, item) && 'w-3 shadow-[0_0_18px_rgba(238,174,148,0.45)]'
      )}
      style={{ top: `${top}%`, height: `${height}%` }}
    >
      <button
        type="button"
        className={cn(
          'absolute inset-0 cursor-pointer rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]',
          HIT_AREA
        )}
        aria-label={label}
        title={label}
        {...journey.getTargetProps({ entryId: item.id })}
      >
        <span
          className={cn(
            'absolute left-1/2 top-0 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2',
            bg,
            item.status === 'ongoing' ? 'ring-white/60' : 'ring-[var(--bg)]'
          )}
        />
        <span
          className={cn(
            'absolute bottom-0 left-1/2 h-3 w-3 -translate-x-1/2 translate-y-1/2 rounded-full ring-2 ring-[var(--bg)]',
            bg
          )}
        />
      </button>

      {item.milestones.map(({ id, date }) => {
        const target = { entryId: item.id, milestoneId: id }
        const milestoneLabel = journey.getMilestoneLabel(item, id)

        return (
          <button
            key={id}
            type="button"
            className={cn(
              'absolute left-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-full border border-violet-100/70 bg-violet-300 shadow-[0_0_0_2px_rgba(139,92,246,0.2)] transition-all hover:scale-125',
              HIT_AREA_HIGHLIGHT,
              journey.isActive(target) && 'scale-125 bg-violet-100 shadow-[0_0_0_5px_rgba(139,92,246,0.32),0_0_18px_rgba(139,92,246,0.55)]'
            )}
            style={{ top: `${clampPercent(((toTop(date) - top) / height) * 100)}%` }}
            aria-label={milestoneLabel}
            title={milestoneLabel}
            {...journey.getTargetProps(target)}
          />
        )
      })}
    </div>
  )
}
