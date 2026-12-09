'use client'

import { useCallback, useId, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ExternalLinkIcon, SectionHeader, SectionShell } from '@/components/ui'
import { useLocale, useTranslations } from '@/i18n'
import { fadeInUp, EASING_OUT } from '@/lib/motion'
import { cn } from '@/lib/utils'
import { JOURNEY_ENTRIES, LANE_CONFIG, TIMELINE_START, TIMELINE_END } from '@/content/journey'
import { useJourneyToday } from './useJourneyToday'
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

/**
 * Lane colours, tuned to the site's warm palette: five distinct but quiet hues
 * (slate, rose-copper, sand, gold, sage) instead of saturated UI colours.
 */
export const LANE_HEX: Record<JourneyLane, string> = {
  education: '#8FA3C4',
  work: '#DCA293',
  project: '#E6CBB3',
  achievement: '#D5A85D',
  learning: '#8DB59E',
}

const LANE_ORDER: JourneyLane[] = LANE_CONFIG.map((lane) => lane.lane)

function formatMonthYear(date: JourneyDate, locale: string) {
  const label = new Intl.DateTimeFormat(locale === 'es' ? 'es-ES' : 'en-US', { month: 'short' })
    .format(new Date(date.year, date.month - 1, 1))
    .replace('.', '')
  return `${label.charAt(0).toUpperCase()}${label.slice(1)} ${date.year}`
}

function formatDay(date: JourneyDate, locale: string) {
  return new Intl.DateTimeFormat(locale === 'es' ? 'es-ES' : 'en-US', { day: 'numeric', month: 'short', year: 'numeric' })
    .format(toLocalDate(date))
    .replace('.', '')
}

function startTime(entry: JourneyEntry) {
  return toLocalDate(getEntryStartDate(entry)).getTime()
}

/**
 * Trayectoria: the same five parallel streams and the same entries as before, drawn as
 * a fine-line chart (lg+) over a chronological ledger that carries every detail.
 * Hovering or selecting an entry links the two; the lane toggles filter both.
 */
export function JourneySection() {
  const t = useTranslations('journey')
  const tAll = useTranslations()
  const { locale } = useLocale()
  const today = useJourneyToday()
  const listId = useId()

  const [visibleLanes, setVisibleLanes] = useState<Set<JourneyLane>>(() => new Set(LANE_ORDER))
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const [openId, setOpenId] = useState<string | null>(null)
  const rowRefs = useRef<Record<string, HTMLLIElement | null>>({})

  const years = useMemo(
    () => getVisibleTimelineYears(JOURNEY_ENTRIES, today, TIMELINE_START, TIMELINE_END),
    [today],
  )
  const endYear = years[years.length - 1]
  const toPercent = useCallback((date: JourneyDate) => dateToTimelinePercent(date, TIMELINE_START, endYear), [endYear])

  const entries = useMemo(
    () => JOURNEY_ENTRIES.filter((entry) => visibleLanes.has(entry.lane)),
    [visibleLanes],
  )

  // Ledger: newest first, grouped by the year each entry starts
  const groups = useMemo(() => {
    const sorted = [...entries].sort((a, b) => startTime(b) - startTime(a))
    const byYear = new Map<number, JourneyEntry[]>()
    for (const entry of sorted) {
      const list = byYear.get(entry.startYear) ?? []
      list.push(entry)
      byYear.set(entry.startYear, list)
    }
    return [...byYear.entries()]
  }, [entries])

  const periodLabel = (entry: JourneyEntry) => {
    const start = getEntryStartDate(entry)
    if (isPointEntry(entry)) return formatMonthYear(start, locale)
    if (entry.endYear === null) return `${formatMonthYear(start, locale)} — ${t('present')}`
    const end = getEntryEndDate(entry, today)
    if (start.year === end.year && start.month === end.month) return formatMonthYear(start, locale)
    return `${formatMonthYear(start, locale)} — ${formatMonthYear(end, locale)}`
  }

  const toggleLane = (lane: JourneyLane) => {
    setVisibleLanes((current) => {
      const next = new Set(current)
      if (next.has(lane)) {
        if (next.size > 1) next.delete(lane)
      } else {
        next.add(lane)
      }
      return next
    })
  }

  const openFromChart = (id: string) => {
    setOpenId(id)
    rowRefs.current[id]?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }

  const shownLanes = LANE_CONFIG.filter(({ lane }) => visibleLanes.has(lane))
  const todayPercent = toPercent(today)
  const activeId = hoveredId ?? openId

  return (
    <SectionShell id="journey" className="overflow-clip">
      <SectionHeader kicker={t('kicker')} title={t('title')} subtitle={t('subtitle')} align="left" />

      <div className="mx-auto max-w-6xl">
        {/* Lane toggles: words with a short coloured rule, no boxes */}
        <motion.div
          {...fadeInUp(0.05)}
          role="group"
          aria-label={t('legendLabel')}
          className="mb-10 flex flex-wrap items-center gap-x-6 gap-y-2 border-b border-[var(--border)]/70 pb-5 sm:mb-12"
        >
          {LANE_CONFIG.map(({ lane, labelKey }) => {
            const isOn = visibleLanes.has(lane)
            const label = tAll(labelKey)
            return (
              <button
                key={lane}
                type="button"
                onClick={() => toggleLane(lane)}
                aria-pressed={isOn}
                aria-label={t(isOn ? 'legendHide' : 'legendShow', { lane: label })}
                className={cn(
                  'group inline-flex min-h-9 items-center gap-2.5 text-xs font-medium transition-colors duration-300 pointer-coarse:min-h-11',
                  isOn ? 'text-[var(--fg-muted)] hover:text-[var(--fg)]' : 'text-[var(--fg-muted)]/40 hover:text-[var(--fg-muted)]/70'
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn('h-[2px] w-5 rounded-full transition-opacity duration-300', !isOn && 'opacity-30')}
                  style={{ backgroundColor: LANE_HEX[lane] }}
                />
                <span className={cn(!isOn && 'line-through decoration-[var(--fg-muted)]/40')}>{label}</span>
              </button>
            )
          })}
        </motion.div>

        {/* Fine-line chart of the parallel streams (lg+) */}
        <motion.div {...fadeInUp(0.1)} className="mb-14 hidden lg:block" aria-hidden="true">
          <div className="grid grid-cols-[12rem_minmax(0,1fr)]">
            {/* Lane names */}
            <div className="pt-8">
              <div className="border-t border-[var(--border)]/60">
                {shownLanes.map(({ lane, labelKey }) => (
                  <div key={lane} className="flex h-12 items-center gap-2.5 border-b border-[var(--border)]/35 pr-4">
                    <span className="h-[2px] w-3 rounded-full" style={{ backgroundColor: LANE_HEX[lane] }} />
                    <span className="truncate text-[11px] font-medium text-[var(--fg-muted)]/75">{tAll(labelKey)}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative">
              {/* Year axis */}
              <div className="relative h-8">
                {years.map((year) => (
                  <span
                    key={year}
                    className={cn(
                      'absolute top-0 -translate-x-1/2 text-[11px] font-medium tabular-nums tracking-[0.06em]',
                      year === today.year ? 'text-[var(--accent)]' : 'text-[var(--fg-muted)]/55'
                    )}
                    style={{ left: `${toPercent({ year, month: 1, day: 1 })}%` }}
                  >
                    {year}
                  </span>
                ))}
              </div>

              <div className="relative border-t border-[var(--border)]/60">
                {/* Year rules and today's line span every lane */}
                <div className="pointer-events-none absolute inset-0">
                  {years.map((year) => (
                    <span
                      key={year}
                      className="absolute inset-y-0 w-px bg-[var(--fg)]/[0.045]"
                      style={{ left: `${toPercent({ year, month: 1, day: 1 })}%` }}
                    />
                  ))}
                  <span
                    className="absolute top-0 -bottom-1 w-px bg-[linear-gradient(180deg,rgba(220,162,147,0.75),rgba(220,162,147,0.12))]"
                    style={{ left: `${todayPercent}%` }}
                  />
                  <span
                    className="absolute top-full mt-2 -translate-x-1/2 whitespace-nowrap text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--accent)]"
                    style={{ left: `${todayPercent}%` }}
                  >
                    {t('today')}
                  </span>
                </div>

                {shownLanes.map(({ lane }) => (
                  <LaneRow
                    key={lane}
                    color={LANE_HEX[lane]}
                    entries={entries.filter((entry) => entry.lane === lane)}
                    today={today}
                    toPercent={toPercent}
                    activeId={activeId}
                    onHover={setHoveredId}
                    onSelect={openFromChart}
                    entryLabel={(entry) => `${tAll(entry.roleKey)} · ${periodLabel(entry)}`}
                  />
                ))}
              </div>
            </div>
          </div>
        </motion.div>

        {/* Ledger: every entry, newest first */}
        <ol id={listId} className="relative">
          {groups.map(([year, yearEntries]) => (
            <li key={year} className="relative grid grid-cols-1 gap-x-10 border-t border-[var(--border)]/60 first:border-t-0 lg:first:border-t lg:grid-cols-[12rem_minmax(0,1fr)]">
              <p className="pt-6 text-[1.75rem] font-semibold tabular-nums leading-none tracking-[-0.03em] text-[var(--fg)]/18 lg:pt-7 lg:text-[2.5rem]">
                {year}
              </p>
              <ul className="divide-y divide-[var(--border)]/45">
                {yearEntries.map((entry) => (
                  <LedgerRow
                    key={entry.id}
                    ref={(node) => {
                      rowRefs.current[entry.id] = node
                    }}
                    entry={entry}
                    color={LANE_HEX[entry.lane]}
                    laneLabel={tAll(LANE_CONFIG.find((lane) => lane.lane === entry.lane)?.labelKey ?? '')}
                    title={tAll(entry.roleKey)}
                    org={tAll(entry.orgKey)}
                    description={tAll(entry.descKey)}
                    period={periodLabel(entry)}
                    status={
                      isUpcomingEntry(entry, today)
                        ? t('upcoming')
                        : entry.endYear === null
                          ? t('ongoing')
                          : null
                    }
                    highlights={(entry.highlights ?? []).map((highlight) => ({
                      id: highlight.id,
                      label: tAll(highlight.labelKey),
                      date: formatMonthYear(getHighlightDate(highlight), locale),
                    }))}
                    moreLabel={t('viewMore')}
                    isOpen={openId === entry.id}
                    isActive={activeId === entry.id}
                    onToggle={() => setOpenId((current) => (current === entry.id ? null : entry.id))}
                    onHover={setHoveredId}
                  />
                ))}
              </ul>
            </li>
          ))}
        </ol>

        <p className="mt-8 border-t border-[var(--border)]/60 pt-4 text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--fg-muted)]/50">
          {t('today')} · <time dateTime={`${today.year}-${String(today.month).padStart(2, '0')}-${String(today.day).padStart(2, '0')}`}>{formatDay(today, locale)}</time>
        </p>
      </div>
    </SectionShell>
  )
}

interface LaneRowProps {
  color: string
  entries: JourneyEntry[]
  today: JourneyDate
  toPercent: (date: JourneyDate) => number
  activeId: string | null
  onHover: (id: string | null) => void
  onSelect: (id: string) => void
  entryLabel: (entry: JourneyEntry) => string
}

function LaneRow({ color, entries, today, toPercent, activeId, onHover, onSelect, entryLabel }: LaneRowProps) {
  return (
    <>
      <div className="relative h-12 border-b border-[var(--border)]/35">
        {entries.map((entry) => {
          const start = toPercent(getEntryStartDate(entry))
          const end = toPercent(getEntryEndDate(entry, today))
          const isPoint = isPointEntry(entry)
          const isUpcoming = isUpcomingEntry(entry, today)
          const isOngoing = entry.endYear === null && !isUpcoming
          const dimmed = activeId !== null && activeId !== entry.id
          const isActive = activeId === entry.id
          const common = cn('absolute top-1/2 -translate-y-1/2 cursor-pointer transition-opacity duration-300', dimmed && 'opacity-30')
          const events = {
            onMouseEnter: () => onHover(entry.id),
            onMouseLeave: () => onHover(null),
            onClick: () => onSelect(entry.id),
            title: entryLabel(entry),
          }

          if (isPoint || isUpcoming) {
            return (
              <button
                key={entry.id}
                type="button"
                tabIndex={-1}
                className={cn(common, '-translate-x-1/2 p-2')}
                style={{ left: `${start}%` }}
                {...events}
              >
                <span
                  className={cn(
                    'block h-2.5 w-2.5 rotate-45 transition-transform duration-300',
                    isActive && 'scale-125',
                    isUpcoming && 'border border-dashed bg-transparent'
                  )}
                  style={isUpcoming ? { borderColor: color } : { backgroundColor: color }}
                />
              </button>
            )
          }

          return (
            <button
              key={entry.id}
              type="button"
              tabIndex={-1}
              className={cn(common, 'h-6')}
              style={{ left: `${start}%`, width: `${Math.max(end - start, 0.6)}%` }}
              {...events}
            >
              <span
                className={cn('absolute inset-x-0 top-1/2 -translate-y-1/2 rounded-full transition-[height] duration-300', isActive ? 'h-[3px]' : 'h-[2px]')}
                style={{
                  background: isOngoing ? `linear-gradient(90deg, ${color} 70%, ${color}00)` : color,
                }}
              />
              <span className="absolute left-0 top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full border-[1.5px] bg-[var(--bg)]" style={{ borderColor: color }} />
              {!isOngoing && (
                <span className="absolute right-0 top-1/2 h-2 w-2 -translate-y-1/2 translate-x-1/2 rounded-full" style={{ backgroundColor: color }} />
              )}
              {entry.highlights?.map((highlight) => {
                const h = toPercent(getHighlightDate(highlight))
                const rel = end - start > 0 ? ((h - start) / (end - start)) * 100 : 0
                return (
                  <span
                    key={highlight.id}
                    className="absolute top-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rotate-45 bg-[var(--fg)] ring-2 ring-[var(--bg)]"
                    style={{ left: `${Math.min(100, Math.max(0, rel))}%` }}
                  />
                )
              })}
            </button>
          )
        })}
      </div>
    </>
  )
}

interface LedgerRowProps {
  ref: (node: HTMLLIElement | null) => void
  entry: JourneyEntry
  color: string
  laneLabel: string
  title: string
  org: string
  description: string
  period: string
  status: string | null
  highlights: Array<{ id: string; label: string; date: string }>
  moreLabel: string
  isOpen: boolean
  isActive: boolean
  onToggle: () => void
  onHover: (id: string | null) => void
}

function LedgerRow({
  ref,
  entry,
  color,
  laneLabel,
  title,
  org,
  description,
  period,
  status,
  highlights,
  moreLabel,
  isOpen,
  isActive,
  onToggle,
  onHover,
}: LedgerRowProps) {
  const panelId = useId()

  return (
    <li
      ref={ref}
      className="relative"
      onMouseEnter={() => onHover(entry.id)}
      onMouseLeave={() => onHover(null)}
    >
      {/* Lane-coloured rule that grows on the active row */}
      <span
        aria-hidden="true"
        className={cn('absolute -left-px top-5 w-[2px] rounded-full transition-all duration-500 ease-[var(--ease)]', isActive || isOpen ? 'h-[calc(100%-2.5rem)] opacity-100' : 'h-5 opacity-60')}
        style={{ backgroundColor: color }}
      />
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        aria-controls={panelId}
        className="group grid w-full grid-cols-1 gap-x-8 gap-y-1 py-5 pl-5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]/60 sm:grid-cols-[minmax(0,1fr)_auto]"
      >
        <span className="min-w-0">
          <span className="block text-base font-semibold leading-snug tracking-[-0.01em] text-[var(--fg)] transition-colors duration-300 group-hover:text-[var(--accent)] sm:text-[1.0625rem]">
            {title}
          </span>
          <span className="mt-1 block text-sm text-[var(--fg-muted)]/85">{org}</span>
        </span>
        <span className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs tabular-nums text-[var(--fg-muted)]/75 sm:mt-0 sm:flex-col sm:items-end sm:gap-1 sm:pt-0.5">
          <span className="whitespace-nowrap">{period}</span>
          <span className="inline-flex items-center gap-2 whitespace-nowrap text-[10.5px] font-semibold uppercase tracking-[0.16em]">
            {status && <span className="text-[var(--accent)]">{status}</span>}
            {status && <span aria-hidden="true" className="h-2.5 w-px bg-[var(--border)]" />}
            <span style={{ color }}>{laneLabel}</span>
          </span>
        </span>
      </button>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            id={panelId}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.4, ease: EASING_OUT }}
            className="overflow-hidden"
          >
            <div className="max-w-3xl pb-6 pl-5">
              <p className="text-sm leading-relaxed text-[var(--fg-muted)]">{description}</p>

              {highlights.length > 0 && (
                <ul className="mt-4 space-y-1.5">
                  {highlights.map((highlight) => (
                    <li key={highlight.id} className="flex items-baseline gap-3 text-sm text-[var(--fg)]/85">
                      <span aria-hidden="true" className="relative top-[-1px] h-1.5 w-1.5 shrink-0 rotate-45 bg-[var(--accent)]/80" />
                      <span className="min-w-[5.5rem] text-xs tabular-nums text-[var(--fg-muted)]/70">{highlight.date}</span>
                      <span>{highlight.label}</span>
                    </li>
                  ))}
                </ul>
              )}

              {(entry.tags?.length || entry.link) && (
                <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
                  {entry.tags && entry.tags.length > 0 && (
                    <p className="text-xs text-[var(--fg-muted)]/65" translate="no">
                      {entry.tags.join(' · ')}
                    </p>
                  )}
                  {entry.link && (
                    <a
                      href={entry.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-9 items-center gap-1.5 text-xs font-semibold text-[var(--accent)] underline decoration-[var(--accent)]/35 underline-offset-4 transition-colors hover:text-[var(--fg)] hover:decoration-[var(--accent)]"
                    >
                      {moreLabel}
                      <ExternalLinkIcon className="h-3.5 w-3.5" aria-hidden />
                    </a>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  )
}
