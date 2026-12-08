'use client'

import { useMemo } from 'react'
import { ArrowGlyph, Chapter, ChipList } from '@/components/ui/sheet'
import { useLocale, useTranslations } from '@/i18n'
import { JOURNEY_ENTRIES, LANE_CONFIG } from '@/content/journey'
import { cn } from '@/lib/utils'
import {
  getEntryEndDate,
  getEntryStartDate,
  getHighlightDate,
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

function ExperienceCard({ entry, today }: { entry: JourneyEntry; today: JourneyDate }) {
  const t = useTranslations()
  const formatDate = useDateFormatter()
  const upcoming = isUpcomingEntry(entry, today)
  const ongoing = !upcoming && entry.endYear === null
  const start = formatDate(getEntryStartDate(entry))
  const range = isPointEntry(entry)
    ? start
    : `${start} — ${entry.endYear === null ? t('journey.present') : formatDate(getEntryEndDate(entry, today))}`
  const lane = LANE_CONFIG.find((config) => config.lane === entry.lane)

  return (
    <li id={`journey-${entry.id}`} data-reveal className="dim-item scroll-mt-28">
      <div className="group relative grid gap-3 rounded-2xl py-6 sm:grid-cols-12 sm:gap-6 lg:-mx-6 lg:px-6 lg:hover:bg-[var(--surface)]">
        <div className="sm:col-span-3">
          <p className="label leading-6">{range}</p>
          <p className="mt-1 flex items-center gap-2 text-xs text-[var(--fg-soft)]">
            <span className="h-1.5 w-1.5 rounded-full" style={{ background: laneColor(entry.lane) }} aria-hidden="true" />
            {t(lane?.labelKey ?? '')}
          </p>
          {(ongoing || upcoming) && (
            <p className={cn('mt-1 text-xs font-medium', ongoing ? 'text-[var(--success)]' : 'text-[var(--warning)]')}>
              {upcoming ? t('journey.upcoming') : t('journey.ongoing')}
            </p>
          )}
        </div>

        <div className="sm:col-span-9">
          <h3 className="text-lg font-medium leading-snug text-[var(--fg)]">
            {entry.link ? (
              <a
                href={entry.link}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-baseline gap-1.5 transition-colors after:absolute after:inset-0 after:rounded-2xl after:content-[''] group-hover:text-[var(--accent)]"
              >
                {t(entry.roleKey)}
                <ArrowGlyph direction="up-right" className="translate-y-0.5 text-[0.8em] group-hover:-translate-y-0 group-hover:translate-x-0.5" />
              </a>
            ) : (
              t(entry.roleKey)
            )}
          </h3>
          <p className="mt-0.5 text-[0.95rem] text-[var(--accent)]">{t(entry.orgKey)}</p>
          <p className="mt-3 text-pretty text-[0.95rem] leading-relaxed text-[var(--fg-muted)]">{t(entry.descKey)}</p>

          {entry.highlights && entry.highlights.length > 0 && (
            <ul className="mt-4 space-y-1.5">
              {entry.highlights.map((highlight) => (
                <li key={highlight.id} className="flex gap-3 text-sm text-[var(--fg)]">
                  <span className="w-20 shrink-0 text-xs leading-5 text-[var(--fg-soft)]">{formatDate(getHighlightDate(highlight))}</span>
                  {t(highlight.labelKey)}
                </li>
              ))}
            </ul>
          )}

          {entry.tags && <ChipList items={entry.tags} className="mt-4" />}
        </div>
      </div>
    </li>
  )
}

export function JourneySection() {
  const t = useTranslations('journey')
  const today = useJourneyToday()

  // Newest first
  const entries = useMemo(
    () =>
      [...JOURNEY_ENTRIES].sort(
        (a, b) => toLocalDate(getEntryStartDate(b)).getTime() - toLocalDate(getEntryStartDate(a)).getTime()
      ),
    []
  )

  return (
    <Chapter id="journey" kicker={t('kicker')} title={t('title')} intro={t('subtitle')}>
      <ol className="dim-list">
        {entries.map((entry) => (
          <ExperienceCard key={entry.id} entry={entry} today={today} />
        ))}
      </ol>
    </Chapter>
  )
}
