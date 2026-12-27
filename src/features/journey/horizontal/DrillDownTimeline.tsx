'use client'

import { useTranslations } from '@/i18n'
import { cn } from '@/lib/utils'
import { clampItemToYear } from '../journeyItems'
import { dateToYearPercent } from '../timelineMath'
import { TimelineTrack, type HorizontalViewProps } from './TimelineTrack'

const MONTHS = Array.from({ length: 12 }, (_, index) => index + 1)

/** One year, month by month */
export function DrillDownTimeline({ year, ...props }: HorizontalViewProps & { year: number }) {
  const { journey } = props
  const t = useTranslations('journey')
  const { today, todayLabel, format } = journey
  const monthStarts = MONTHS.map((month) => dateToYearPercent({ year, month, day: 1 }))

  return (
    <>
      <div className="mb-6 grid grid-cols-[1fr_auto_1fr] items-center">
        <button
          type="button"
          onClick={journey.showAllYears}
          className={cn(
            'flex items-center gap-2 justify-self-start rounded-lg px-4 py-2 pointer-coarse:min-h-11',
            'bg-[var(--card)]/40 ring-1 ring-[var(--border)]/30',
            'text-sm text-[var(--fg-muted)] hover:text-[var(--fg)]',
            'transition-colors'
          )}
        >
          <span aria-hidden="true">&larr;</span>
          <span>{t('back')}</span>
        </button>
        <h3 className="text-2xl font-bold text-[var(--accent)]">
          {year}
        </h3>
      </div>

      {/* Month axis (inset to the track, like the grid lines) */}
      <div className="relative mb-3 h-5">
        <div className="absolute inset-y-0 left-6 right-6 sm:left-8 sm:right-8">
          {MONTHS.map((month, index) => (
            <span
              key={month}
              className="absolute -translate-x-1/2 text-[0.6rem] sm:text-xs font-mono text-[var(--fg-muted)]/60"
              style={{ left: `${monthStarts[index]}%` }}
            >
              {format.month(month)}
            </span>
          ))}
        </div>
      </div>

      <TimelineTrack
        {...props}
        view="drilldown"
        gridLines={monthStarts}
        todayLine={year === today.year && (
          <div
            className="group absolute top-0 bottom-0 w-4 -translate-x-1/2 cursor-help pointer-events-auto"
            style={{ left: `${dateToYearPercent(today)}%` }}
            title={`${t('today')}: ${todayLabel}`}
          >
            <span className="absolute bottom-0 left-1/2 top-0 w-px -translate-x-1/2 bg-[var(--accent)]/55" />
            <span className="pointer-events-none absolute -top-7 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded-full border border-[var(--accent)]/40 bg-[var(--bg)]/90 px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--accent)] opacity-0 shadow-lg shadow-black/20 transition-opacity duration-150 group-hover:opacity-100 pointer-coarse:opacity-100">
              {todayLabel}
            </span>
          </div>
        )}
        clip={(item) => clampItemToYear(item, year)}
        includes={(date) => date.year === year}
        toPercent={dateToYearPercent}
      />
    </>
  )
}
