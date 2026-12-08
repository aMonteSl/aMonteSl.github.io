'use client'

import { useMemo } from 'react'
import { ActionLink, SheetSection } from '@/components/ui/sheet'
import { useLocale, useTranslations } from '@/i18n'
import { JOURNEY_ENTRIES, LANE_CONFIG, TIMELINE_START, TIMELINE_END } from '@/content/journey'
import { cn } from '@/lib/utils'
import {
  dateToTimelinePercent,
  getEntryEndDate,
  getEntryStartDate,
  getHighlightDate,
  getVisibleTimelineYears,
  isPointEntry,
  isUpcomingEntry,
  toLocalDate,
  type JourneyDate,
} from './timelineMath'
import type { JourneyEntry, JourneyLane } from './types'
import { useJourneyToday } from './useJourneyToday'

const laneColor = (lane: JourneyLane) => `var(${LANE_CONFIG.find((config) => config.lane === lane)?.colorVar ?? '--accent'})`

function useDateFormatter() {
  const { locale } = useLocale()
  return useMemo(() => {
    const formatter = new Intl.DateTimeFormat(locale === 'es' ? 'es-ES' : 'en-GB', { month: 'short', year: 'numeric' })
    return (date: JourneyDate) => formatter.format(toLocalDate(date)).replace('.', '')
  }, [locale])
}

/**
 * Swimlane chart: one hairline lane per stream, entries drawn as bars that link
 * down to their ledger row. Static markup, so it renders before hydration.
 */
function LaneChart({ today }: { today: JourneyDate }) {
  const t = useTranslations()
  const years = getVisibleTimelineYears(JOURNEY_ENTRIES, today, TIMELINE_START, TIMELINE_END)
  const startYear = years[0]
  const endYear = years[years.length - 1]
  const position = (date: JourneyDate) => dateToTimelinePercent(date, startYear, endYear)
  const todayPercent = position(today)

  return (
    <figure data-reveal className="overflow-x-auto" aria-label={t('journey.legendLabel')}>
      <div className="min-w-[44rem] pb-8">
        {/* Year axis */}
        <div className="relative ml-32 h-6 border-b border-[var(--rule-strong)] lg:ml-52 sm:ml-44">
          {years.map((year) => (
            <span
              key={year}
              className={cn('label absolute top-0', year === today.year && 'text-[var(--accent)]')}
              style={{ left: `${position({ year, month: 1, day: 1 })}%` }}
            >
              {year}
            </span>
          ))}
        </div>

        <div className="relative">
          {LANE_CONFIG.map((lane) => {
            const entries = JOURNEY_ENTRIES.filter((entry) => entry.lane === lane.lane)
            return (
              <div key={lane.lane} className="flex h-11 items-center border-b border-[var(--rule)]">
                <span className="label w-32 shrink-0 pr-3 leading-tight sm:w-44 lg:w-52">{t(lane.labelKey)}</span>
                <div className="relative h-full flex-1">
                  {entries.map((entry) => {
                    const start = position(getEntryStartDate(entry))
                    const end = position(getEntryEndDate(entry, today))
                    const upcoming = isUpcomingEntry(entry, today)
                    const point = isPointEntry(entry) || upcoming
                    const color = laneColor(entry.lane)
                    const label = `${t(entry.roleKey)} — ${t(entry.orgKey)}`

                    return (
                      <a
                        key={entry.id}
                        href={`#journey-${entry.id}`}
                        aria-label={label}
                        title={label}
                        className="group absolute top-1/2 -translate-y-1/2"
                        style={{ left: `${start}%`, width: point ? undefined : `${Math.max(end - start, 0.6)}%` }}
                      >
                        {point ? (
                          <span
                            className={cn('block h-3 w-3 -translate-x-1/2 rotate-45 border transition-transform group-hover:scale-125')}
                            style={{ borderColor: color, background: upcoming ? 'transparent' : color }}
                          />
                        ) : (
                          <span className="block h-[5px] w-full transition-[height] group-hover:h-[9px]" style={{ background: color }} />
                        )}
                      </a>
                    )
                  })}
                  {entries.flatMap((entry) =>
                    (entry.highlights ?? []).map((highlight) => (
                      <span
                        key={`${entry.id}-${highlight.id}`}
                        className="pointer-events-none absolute top-1/2 h-4 w-px -translate-y-1/2 bg-[var(--fg)]"
                        style={{ left: `${position(getHighlightDate(highlight))}%` }}
                        aria-hidden="true"
                      />
                    ))
                  )}
                </div>
              </div>
            )
          })}

          {/* Today marker */}
          <div className="pointer-events-none absolute inset-y-0 left-32 right-0 sm:left-44 lg:left-52" aria-hidden="true">
            <div className="absolute inset-y-0 border-l border-dashed border-[var(--accent)]" style={{ left: `${todayPercent}%` }}>
              <span className="label absolute -bottom-6 left-0 -translate-x-1/2 whitespace-nowrap text-[var(--accent)]">{t('journey.today')}</span>
            </div>
          </div>
        </div>
      </div>
    </figure>
  )
}

function LedgerEntry({ entry, today }: { entry: JourneyEntry; today: JourneyDate }) {
  const t = useTranslations()
  const formatDate = useDateFormatter()
  const upcoming = isUpcomingEntry(entry, today)
  const ongoing = !upcoming && entry.endYear === null
  const start = formatDate(getEntryStartDate(entry))
  const range = isPointEntry(entry)
    ? start
    : `${start} — ${entry.endYear === null ? t('journey.present') : formatDate(getEntryEndDate(entry, today))}`

  return (
    <li id={`journey-${entry.id}`} data-reveal className="grid scroll-mt-24 grid-cols-12 gap-x-4 gap-y-3 border-b border-[var(--rule)] py-7 sm:gap-x-6">
      <div className="col-span-12 flex flex-wrap items-center gap-x-4 gap-y-1 md:col-span-3 md:flex-col md:items-start">
        <span className="label flex items-center gap-2">
          <span className="h-2 w-2" style={{ background: laneColor(entry.lane) }} aria-hidden="true" />
          {t(LANE_CONFIG.find((lane) => lane.lane === entry.lane)?.labelKey ?? '')}
        </span>
        <span className="font-mono text-xs text-[var(--fg-muted)]">{range}</span>
        {(ongoing || upcoming) && (
          <span className={cn('label', ongoing ? 'text-[var(--success)]' : 'text-[var(--warning)]')}>
            ● {upcoming ? t('journey.upcoming') : t('journey.ongoing')}
          </span>
        )}
      </div>

      <div className="col-span-12 md:col-span-9 lg:col-span-7">
        <h4 className="text-xl font-medium leading-snug text-[var(--fg)] sm:text-2xl">{t(entry.roleKey)}</h4>
        <p className="mt-1 text-sm text-[var(--accent)]">{t(entry.orgKey)}</p>
        <p className="mt-4 text-pretty text-[0.95rem] leading-relaxed text-[var(--fg-muted)]">{t(entry.descKey)}</p>

        {entry.highlights && entry.highlights.length > 0 && (
          <ul className="mt-4 space-y-1.5">
            {entry.highlights.map((highlight) => (
              <li key={highlight.id} className="flex gap-3 text-sm text-[var(--fg)]">
                <span className="w-20 shrink-0 font-mono text-xs leading-5 text-[var(--fg-soft)]">{formatDate(getHighlightDate(highlight))}</span>
                {t(highlight.labelKey)}
              </li>
            ))}
          </ul>
        )}

        <div className="mt-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
          {entry.tags && (
            <p className="font-mono text-[0.7rem] uppercase tracking-[0.05em] text-[var(--fg-soft)]">{entry.tags.join(' / ')}</p>
          )}
          {entry.link && (
            <ActionLink variant="text" href={entry.link} target="_blank" rel="noopener noreferrer" arrow="up-right">
              {t('journey.viewMore')}
            </ActionLink>
          )}
        </div>
      </div>
    </li>
  )
}

export function JourneySection() {
  const t = useTranslations('journey')
  const today = useJourneyToday()

  // Ledger: newest first, grouped by the year each entry starts
  const groups = useMemo(() => {
    const sorted = [...JOURNEY_ENTRIES].sort(
      (a, b) => toLocalDate(getEntryStartDate(b)).getTime() - toLocalDate(getEntryStartDate(a)).getTime()
    )
    const byYear = new Map<number, JourneyEntry[]>()
    for (const entry of sorted) {
      byYear.set(entry.startYear, [...(byYear.get(entry.startYear) ?? []), entry])
    }
    return Array.from(byYear.entries())
  }, [])

  return (
    <SheetSection id="journey" index="04" kicker={t('kicker')} title={t('title')} intro={t('subtitle')}>
      <LaneChart today={today} />

      <div className="mt-20">
        {groups.map(([year, entries]) => (
          <section key={year} aria-labelledby={`journey-year-${year}`} className="grid grid-cols-12 gap-x-4 sm:gap-x-6">
            <div className="col-span-12 border-t border-[var(--rule-strong)] pt-4 lg:col-span-2">
              <h3 id={`journey-year-${year}`} className="display text-6xl text-[var(--copper)] lg:sticky lg:top-24 lg:text-7xl">
                {year}
              </h3>
            </div>
            <ol className="col-span-12 lg:col-span-10 lg:border-t lg:border-[var(--rule-strong)]">
              {entries.map((entry) => (
                <LedgerEntry key={entry.id} entry={entry} today={today} />
              ))}
            </ol>
          </section>
        ))}
      </div>
    </SheetSection>
  )
}
