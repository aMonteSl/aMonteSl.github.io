'use client'

import { useTranslations } from '@/i18n'
import { cn } from '@/lib/utils'
import { TIMELINE_START } from '@/content/journey'
import { dateToTimelinePercent, type JourneyDate } from '../timelineMath'
import { TimelineTrack, type HorizontalViewProps } from './TimelineTrack'

/** Every year side by side; a year opens its months */
export function OverviewTimeline(props: HorizontalViewProps) {
  const { journey } = props
  const t = useTranslations('journey')
  const { years, today, todayLabel } = journey
  const lastYear = years[years.length - 1].year
  const toPercent = (date: JourneyDate) => dateToTimelinePercent(date, TIMELINE_START, lastYear)
  const toYearPercent = (year: number) => toPercent({ year, month: 1, day: 1 })

  return (
    <>
      {/* Year axis */}
      <div className="relative mb-4 h-9 px-6 sm:px-8">
        <div className="absolute inset-x-6 top-0 h-full sm:inset-x-8">
          {years.map(({ year, isClickable, isCurrent, isPreview, isFuture }) => (
            <button
              key={year}
              type="button"
              disabled={!isClickable}
              onClick={() => journey.showYear(year)}
              className={cn(
                'group absolute -translate-x-1/2 rounded-lg px-2 py-1.5 transition-all duration-200 pointer-coarse:px-3 pointer-coarse:py-3',
                isClickable ? 'cursor-pointer hover:bg-[var(--accent)]/10 hover:scale-105' : 'cursor-default',
                isCurrent
                  ? 'text-[var(--accent)] font-semibold'
                  : isPreview
                    ? 'text-[var(--fg-muted)]/30'
                    : isFuture
                      ? 'text-[var(--fg-muted)]/55 hover:text-[var(--accent)]/80'
                      : 'text-[var(--fg-muted)]/70 hover:text-[var(--accent)]'
              )}
              style={{ left: `${toYearPercent(year)}%` }}
              title={isClickable ? t('yearDetails', { year: String(year) }) : `${year}`}
            >
              <span className="text-xs sm:text-sm font-mono">{year}</span>
              <span
                className={cn(
                  'absolute bottom-0 left-1/2 h-0.5 -translate-x-1/2 rounded-full bg-[var(--accent)] transition-all duration-200',
                  isClickable ? 'w-0 group-hover:w-3/4' : 'w-1 opacity-25'
                )}
              />
            </button>
          ))}
        </div>
      </div>

      <TimelineTrack
        {...props}
        view="overview"
        // The first and last years sit on the edges of the card, so they need no line
        gridLines={years.slice(1, -1).map(({ year }) => toYearPercent(year))}
        todayLine={
          <div
            className="absolute bottom-0 top-0 w-px bg-[var(--accent)]/45"
            style={{ left: `${toPercent(today)}%` }}
            title={`${t('today')}: ${todayLabel}`}
            aria-hidden="true"
          >
            <span className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full border border-[var(--accent)]/40 bg-[var(--bg)]/90 px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--accent)]">
              {todayLabel}
            </span>
          </div>
        }
        clip={(item) => item}
        includes={() => true}
        toPercent={toPercent}
      />

      <div className="flex items-center justify-center gap-2 mt-6">
        <span className="h-px w-6 bg-[var(--border)]" aria-hidden="true" />
        <p className="text-xs text-[var(--fg-muted)]/50">
          {t('clickYearHint')}
        </p>
      </div>
    </>
  )
}
