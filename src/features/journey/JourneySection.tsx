'use client'

import { useCallback, useId, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { AnimatePresence, motion, useInView, useReducedMotion } from 'framer-motion'
import { CloseIcon, ExternalLinkIcon, SectionHeader, SectionShell } from '@/components/ui'
import { useLocale, useTranslations } from '@/i18n'
import { useElementWidth } from '@/lib/hooks/useElementWidth'
import { useMediaQuery } from '@/lib/hooks/useMediaQuery'
import { fadeInUp, EASING_OUT } from '@/lib/motion'
import { cn } from '@/lib/utils'
import { JOURNEY_ENTRIES, LANE_CONFIG, TIMELINE_START, TIMELINE_END } from '@/content/journey'
import { useJourneyToday } from './useJourneyToday'
import { useGlowAnimation } from './useGlowAnimation'
import { staggerMarkers, type MarkerRow } from './staggerMarkers'
import {
  clampPercent,
  dateToTimelinePercent,
  dateToYearPercent,
  getEntryEndDate,
  getEntryStartDate,
  getHighlightDate,
  getVisibleTimelineYears,
  getYearState,
  isPointEntry,
  isUpcomingEntry,
  toLocalDate,
  type JourneyDate,
  type TimelineYearState,
} from './timelineMath'
import type { ActiveHighlightRef, JourneyEntry, JourneyLane } from './types'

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
/** Lanes drawn as rows of bars; achievements get their own milestones row */
const BAR_LANES = LANE_ORDER.filter((lane) => lane !== 'achievement')
/** Width of the lane-name column of the chart (12rem) */
const LABEL_COLUMN_PX = 192

/** Touch hit areas (lg+ tablets): a mouse never sees them, the drawing stays fine */
const COARSE_HIT_BAR = "pointer-coarse:before:absolute pointer-coarse:before:content-[''] pointer-coarse:before:-inset-y-2.5 pointer-coarse:before:-inset-x-1"
const COARSE_HIT_DOT = "pointer-coarse:before:absolute pointer-coarse:before:content-[''] pointer-coarse:before:-inset-2.5"
/** Milestones that would touch alternate above and below the line */
const MILESTONE_ROW_CLASSES: Record<MarkerRow, string> = {
  0: 'top-1/2',
  1: 'top-[calc(50%-9px)]',
  2: 'top-[calc(50%+9px)]',
}
const MILESTONE_MIN_GAP_PX = 18

type HighlightRef = ActiveHighlightRef
type Handlers = {
  onEntryEnter: (id: string) => void
  onEntryLeave: (id: string) => void
  onEntrySelect: (id: string) => void
  onHighlightEnter: (ref: HighlightRef) => void
  onHighlightLeave: (ref: HighlightRef) => void
  onHighlightSelect: (ref: HighlightRef) => void
}

function sameHighlight(a: HighlightRef | null, b: HighlightRef) {
  return Boolean(a && a.entryId === b.entryId && a.highlightId === b.highlightId)
}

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

/** Hover only follows a real mouse; touch selects on tap through onClick */
function isMouse(event: PointerEvent<HTMLElement>) {
  return event.pointerType === 'mouse'
}

function isActivationKey(event: KeyboardEvent<HTMLElement>) {
  return event.key === 'Enter' || event.key === ' '
}

/** One bar or point of a lane, already placed on the current scale */
interface Segment {
  entry: JourneyEntry
  start: number
  end: number
  isPoint: boolean
  isUpcoming: boolean
  /** Open entry whose visible end is today: drawn with a live end node */
  isLive: boolean
  /** The entry runs on beyond the visible year (drill-down): no node, the line fades out */
  clipStart: boolean
  clipEnd: boolean
  /** Inline milestones of a project bar, as absolute percentages of the track */
  marks: Array<{ id: string; percent: number; label: string }>
}

/** One diamond of the milestones row: an education/work highlight or a standalone achievement */
interface Milestone {
  key: string
  entryId: string
  highlightId: string | null
  lane: JourneyLane
  percent: number
  label: string
}

/**
 * Trayectoria: the five parallel streams drawn as a fine-line chart (lg+) or a vertical
 * lane map (below lg), a detail panel that follows hover and selection, and a
 * chronological ledger that carries every entry in full.
 *
 * Interactions kept from the previous timeline: lane filters, year drill-down with a
 * monthly axis, individually selectable milestones, achievements row, today and start
 * markers, a slow highlight that crossfades across entries and a pulse on ongoing ones.
 */
export function JourneySection() {
  const t = useTranslations('journey')
  const tAll = useTranslations()
  const { locale } = useLocale()
  const today = useJourneyToday()
  const listId = useId()
  const reduceMotion = useReducedMotion()

  const [visibleLanes, setVisibleLanes] = useState<Set<JourneyLane>>(() => new Set(LANE_ORDER))
  const [hoveredEntry, setHoveredEntry] = useState<string | null>(null)
  const [selectedEntry, setSelectedEntry] = useState<string | null>(null)
  const [hoveredHighlight, setHoveredHighlight] = useState<HighlightRef | null>(null)
  const [selectedHighlight, setSelectedHighlight] = useState<HighlightRef | null>(null)
  const [ledgerHover, setLedgerHover] = useState<string | null>(null)
  const [drillYear, setDrillYear] = useState<number | null>(null)
  const [openId, setOpenId] = useState<string | null>(null)

  // Motion only runs where it can be seen: the lg+ chart, on screen, without reduced motion
  const chartRef = useRef<HTMLDivElement>(null)
  const inView = useInView(chartRef, { amount: 0.05 })
  const hasEntered = useInView(chartRef, { once: true, amount: 0.2 })
  const isDesktop = useMediaQuery('(min-width: 64rem)')
  const animate = !reduceMotion && inView && isDesktop
  const [measureRef, chartWidth] = useElementWidth<HTMLDivElement>()
  const trackWidth = Math.max(0, chartWidth - LABEL_COLUMN_PX)

  const entryIds = useMemo(() => JOURNEY_ENTRIES.map((entry) => entry.id), [])
  const { getIntensity } = useGlowAnimation(entryIds, { fadeDuration: 1500, holdDuration: 2500, enabled: animate })

  const years = useMemo(
    () => getVisibleTimelineYears(JOURNEY_ENTRIES, today, TIMELINE_START, TIMELINE_END),
    [today],
  )
  const endYear = years[years.length - 1]
  const yearStates = useMemo(
    () => new Map(years.map((year) => [year, getYearState(year, JOURNEY_ENTRIES, today)])),
    [today, years],
  )
  const toPercent = useCallback((date: JourneyDate) => dateToTimelinePercent(date, TIMELINE_START, endYear), [endYear])

  const monthNames = useMemo(
    () => Array.from({ length: 12 }, (_, index) => {
      const label = new Intl.DateTimeFormat(locale === 'es' ? 'es-ES' : 'en-US', { month: 'short' })
        .format(new Date(2026, index, 1))
        .replace('.', '')
      return `${label.charAt(0).toUpperCase()}${label.slice(1)}`
    }),
    [locale],
  )

  const laneLabel = useCallback((lane: JourneyLane) => t(`legend.${lane}`), [t])
  const todayLabel = formatDay(today, locale)

  const periodLabel = useCallback((entry: JourneyEntry) => {
    const start = getEntryStartDate(entry)
    if (isUpcomingEntry(entry, today)) return t('startsOn', { date: formatDay(start, locale) })
    if (isPointEntry(entry)) return formatMonthYear(start, locale)
    if (entry.endYear === null) return `${formatMonthYear(start, locale)} — ${t('present')}`
    const end = getEntryEndDate(entry, today)
    if (start.year === end.year && start.month === end.month) return formatMonthYear(start, locale)
    return `${formatMonthYear(start, locale)} — ${formatMonthYear(end, locale)}`
  }, [locale, t, today])

  const statusLabel = useCallback((entry: JourneyEntry) => (
    isUpcomingEntry(entry, today) ? t('upcoming') : entry.endYear === null ? t('ongoing') : null
  ), [t, today])

  // ---- Selection model (as before: hover wins over selection, milestones over entries)
  const activeEntryId = hoveredHighlight?.entryId ?? hoveredEntry ?? selectedHighlight?.entryId ?? selectedEntry
  const activeEntry = activeEntryId ? JOURNEY_ENTRIES.find((entry) => entry.id === activeEntryId) ?? null : null
  const activeHighlight = hoveredHighlight ?? (hoveredEntry ? null : selectedHighlight)
  const spotlightId = activeEntryId ?? ledgerHover

  const handlers: Handlers = useMemo(() => ({
    onEntryEnter: (id) => {
      setHoveredHighlight(null)
      setHoveredEntry(id)
    },
    onEntryLeave: (id) => setHoveredEntry((current) => (current === id ? null : current)),
    onEntrySelect: (id) => {
      setSelectedHighlight(null)
      setSelectedEntry((current) => (current === id ? null : id))
    },
    onHighlightEnter: (ref) => {
      setHoveredEntry(null)
      setHoveredHighlight(ref)
    },
    onHighlightLeave: (ref) => setHoveredHighlight((current) => (sameHighlight(current, ref) ? null : current)),
    onHighlightSelect: (ref) => {
      setSelectedEntry(null)
      setSelectedHighlight((current) => (sameHighlight(current, ref) ? null : ref))
    },
  }), [])

  const isEntryActive = useCallback((id: string) => (
    hoveredEntry === id || selectedEntry === id
  ), [hoveredEntry, selectedEntry])

  const isHighlightActive = useCallback((ref: HighlightRef) => (
    sameHighlight(hoveredHighlight, ref) || sameHighlight(selectedHighlight, ref)
  ), [hoveredHighlight, selectedHighlight])

  const clearSelection = useCallback(() => {
    setHoveredEntry(null)
    setSelectedEntry(null)
    setHoveredHighlight(null)
    setSelectedHighlight(null)
  }, [])

  const openYear = (year: number) => {
    if (!yearStates.get(year)?.isClickable) return
    clearSelection()
    setDrillYear((current) => (current === year ? null : year))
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

  const entries = useMemo(
    () => JOURNEY_ENTRIES.filter((entry) => visibleLanes.has(entry.lane)),
    [visibleLanes],
  )

  // ---- Scale of the chart: the whole span, or the months of one year
  const scale = useCallback((date: JourneyDate) => (
    drillYear === null ? toPercent(date) : dateToYearPercent(date)
  ), [drillYear, toPercent])

  const segmentsByLane = useMemo(() => {
    const result = {} as Record<JourneyLane, Segment[]>
    for (const lane of LANE_ORDER) result[lane] = []

    for (const entry of entries) {
      const isUpcoming = isUpcomingEntry(entry, today)
      const isPoint = isPointEntry(entry) || isUpcoming
      const startDate = getEntryStartDate(entry)
      const endDate = getEntryEndDate(entry, today)
      let start: number
      let end: number
      let clipStart = false
      let clipEnd = false

      if (drillYear === null) {
        start = toPercent(startDate)
        end = toPercent(endDate)
      } else {
        // Clamp to the selected year; entries outside it are left out
        if (startDate.year > drillYear || endDate.year < drillYear) continue
        clipStart = startDate.year < drillYear
        clipEnd = endDate.year > drillYear
        start = clipStart ? 0 : dateToYearPercent(startDate)
        end = clipEnd ? 100 : dateToYearPercent(endDate)
      }

      const isLive = !isPoint && entry.endYear === null && (drillYear === null || endDate.year === drillYear)
      const marks = entry.lane === 'project' && !isPoint
        ? (entry.highlights ?? [])
            .filter((highlight) => drillYear === null || getHighlightDate(highlight).year === drillYear)
            .map((highlight) => ({
              id: highlight.id,
              percent: scale(getHighlightDate(highlight)),
              label: `${tAll(highlight.labelKey)} · ${formatDay(getHighlightDate(highlight), locale)}`,
            }))
            .filter((mark) => mark.percent >= start - 0.1 && mark.percent <= end + 0.1)
        : []

      result[entry.lane].push({ entry, start, end, isPoint, isUpcoming, isLive, clipStart, clipEnd, marks })
    }
    return result
  }, [drillYear, entries, locale, scale, tAll, toPercent, today])

  const milestones = useMemo(() => {
    const list: Milestone[] = []
    for (const lane of ['education', 'work'] as const) {
      if (!visibleLanes.has(lane)) continue
      for (const entry of JOURNEY_ENTRIES.filter((item) => item.lane === lane)) {
        for (const highlight of entry.highlights ?? []) {
          const date = getHighlightDate(highlight)
          if (drillYear !== null && date.year !== drillYear) continue
          list.push({
            key: `highlight-${entry.id}-${highlight.id}`,
            entryId: entry.id,
            highlightId: highlight.id,
            lane,
            percent: scale(date),
            label: `${tAll(highlight.labelKey)} · ${formatDay(date, locale)}`,
          })
        }
      }
    }
    if (visibleLanes.has('achievement')) {
      for (const entry of JOURNEY_ENTRIES.filter((item) => item.lane === 'achievement')) {
        const date = getEntryStartDate(entry)
        if (drillYear !== null && date.year !== drillYear) continue
        list.push({
          key: `achievement-${entry.id}`,
          entryId: entry.id,
          highlightId: null,
          lane: 'achievement',
          percent: scale(date),
          label: `${tAll(entry.roleKey)} · ${periodLabel(entry)}`,
        })
      }
    }
    return list
  }, [drillYear, locale, periodLabel, scale, tAll, visibleLanes])

  const milestoneRows = useMemo(
    () => staggerMarkers(milestones.map((item) => item.percent), trackWidth, MILESTONE_MIN_GAP_PX),
    [milestones, trackWidth],
  )

  // ---- Axis ticks and today's position on the current scale
  const ticks = drillYear === null
    ? years.map((year) => ({ key: String(year), label: String(year), percent: toPercent({ year, month: 1, day: 1 }), year }))
    : monthNames.map((label, index) => ({ key: label, label, percent: dateToYearPercent({ year: drillYear, month: index + 1, day: 1 }), year: null }))
  const todayPercent = drillYear === null ? toPercent(today) : drillYear === today.year ? dateToYearPercent(today) : null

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

  const shownBarLanes = BAR_LANES.filter((lane) => visibleLanes.has(lane))
  const showMilestones = milestones.length > 0
  const entryLabel = (entry: JourneyEntry) => `${tAll(entry.roleKey)} · ${periodLabel(entry)}`

  const renderDetail = (variant: 'desktop' | 'mobile') => (
    <AnimatePresence mode="wait" initial={false}>
      {activeEntry ? (
        <motion.div
          key={activeEntry.id}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.22, ease: EASING_OUT }}
        >
          <JourneyDetail
            entry={activeEntry}
            color={LANE_HEX[activeEntry.lane]}
            laneLabel={laneLabel(activeEntry.lane)}
            title={tAll(activeEntry.roleKey)}
            org={tAll(activeEntry.orgKey)}
            description={tAll(activeEntry.descKey)}
            period={periodLabel(activeEntry)}
            status={statusLabel(activeEntry)}
            isLive={activeEntry.endYear === null && !isUpcomingEntry(activeEntry, today)}
            highlights={(activeEntry.highlights ?? []).map((highlight) => ({
              id: highlight.id,
              label: tAll(highlight.labelKey),
              date: formatDay(getHighlightDate(highlight), locale),
            }))}
            activeHighlightId={activeHighlight && activeHighlight.entryId === activeEntry.id ? activeHighlight.highlightId : null}
            selectedMilestoneLabel={t('selectedMilestone')}
            moreLabel={t('viewMore')}
            onClose={variant === 'mobile' ? clearSelection : undefined}
            closeLabel={t('closeDetails')}
            className={variant === 'mobile' ? 'max-h-[45svh] overflow-y-auto overscroll-contain' : undefined}
          />
        </motion.div>
      ) : (
        <motion.p
          key="placeholder"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="flex items-center gap-3 text-xs text-[var(--fg-muted)]/60"
        >
          <span aria-hidden="true" className="h-px w-6 bg-[var(--border)]" />
          {t('hoverHint')}
        </motion.p>
      )}
    </AnimatePresence>
  )

  return (
    // overflow-clip (not hidden) keeps the section from becoming a scroll container, so the mobile sheet can stick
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

        {/* Vertical lane map with a detail sheet (below lg) */}
        <div className="mb-14 lg:hidden">
          <VerticalMap
            years={years}
            yearStates={yearStates}
            today={today}
            todayLabel={todayLabel}
            todayWord={t('today')}
            lanes={LANE_ORDER.filter((lane) => visibleLanes.has(lane))}
            laneLabel={laneLabel}
            entries={entries}
            toTop={(date) => 100 - toPercent(date)}
            spotlightId={spotlightId}
            isEntryActive={isEntryActive}
            isHighlightActive={isHighlightActive}
            handlers={handlers}
            entryLabel={entryLabel}
            highlightLabel={(labelKey) => tAll(labelKey)}
          />
          <div
            className={cn(
              'mt-6',
              activeEntry && 'sticky bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-[45] rounded-xl bg-[var(--bg)]/95 shadow-2xl shadow-black/40 ring-1 ring-[var(--border)] backdrop-blur-md'
            )}
          >
            {renderDetail('mobile')}
          </div>
        </div>

        {/* Fine-line chart of the parallel streams (lg+) */}
        <motion.div {...fadeInUp(0.1)} className="mb-16 hidden lg:block">
          <div ref={measureRef}>
            <div ref={chartRef}>
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={drillYear ?? 'overview'}
                  initial={{ opacity: 0, y: drillYear === null ? 0 : 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: drillYear === null ? -10 : 0 }}
                  transition={{ duration: 0.3, ease: EASING_OUT }}
                >
                  {drillYear !== null && (
                    <div className="mb-6 flex items-baseline gap-6">
                      <button
                        type="button"
                        onClick={() => {
                          clearSelection()
                          setDrillYear(null)
                        }}
                        className="inline-flex min-h-9 items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--fg-muted)] transition-colors hover:text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]/60 pointer-coarse:min-h-11"
                      >
                        <span aria-hidden="true">←</span>
                        {t('back')}
                      </button>
                      <h3 className="text-[2rem] font-semibold tabular-nums leading-none tracking-[-0.03em] text-[var(--fg)]">
                        {drillYear}
                      </h3>
                    </div>
                  )}

                  <div className="grid grid-cols-[12rem_minmax(0,1fr)]">
                    {/* Lane names */}
                    <div>
                      {/* Start of the record, aligned with the first year of the axis */}
                      <p className="flex h-8 items-start justify-end gap-2 pr-9 text-[10px] font-semibold uppercase tracking-[0.2em] text-[var(--fg-muted)]/40">
                        {t('start')}
                        <span aria-hidden="true" className="mt-[7px] h-px w-4 bg-[var(--fg-muted)]/30" />
                      </p>
                      <div className="border-t border-[var(--border)]/60">
                        {shownBarLanes.map((lane) => (
                          <div key={lane} className="flex h-12 items-center gap-2.5 border-b border-[var(--border)]/35 pr-4">
                            <span aria-hidden="true" className="h-[2px] w-3 rounded-full" style={{ backgroundColor: LANE_HEX[lane] }} />
                            <span className="truncate text-[11px] font-medium text-[var(--fg-muted)]/75">{laneLabel(lane)}</span>
                          </div>
                        ))}
                        {showMilestones && (
                          <div className="flex h-14 items-center gap-2.5 border-b border-[var(--border)]/35 pr-4">
                            <span aria-hidden="true" className="ml-0.5 mr-0.5 h-1.5 w-1.5 rotate-45" style={{ backgroundColor: LANE_HEX.achievement }} />
                            <span className="truncate text-[11px] font-medium text-[var(--fg-muted)]/75">{laneLabel('achievement')}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="relative">
                      {/* Axis: years open their months; months in the drill-down */}
                      <div className="relative h-8">
                        {ticks.map((tick) => {
                          if (tick.year === null) {
                            return (
                              <span
                                key={tick.key}
                                className="absolute top-0 -translate-x-1/2 text-[11px] font-medium tracking-[0.04em] text-[var(--fg-muted)]/60"
                                style={{ left: `${tick.percent}%` }}
                              >
                                {tick.label}
                              </span>
                            )
                          }
                          const state = yearStates.get(tick.year)
                          return (
                            <YearTick
                              key={tick.key}
                              year={tick.year}
                              percent={tick.percent}
                              state={state}
                              title={state?.isClickable ? t('yearDetails', { year: tick.label }) : tick.label}
                              onOpen={openYear}
                            />
                          )
                        })}
                      </div>

                      <div className="relative border-t border-[var(--border)]/60">


                        {/* Grid rules and today's line span every lane */}
                        <div className="pointer-events-none absolute inset-0">
                          {ticks.map((tick) => (
                            <span
                              key={tick.key}
                              className="absolute inset-y-0 w-px bg-[var(--fg)]/[0.045]"
                              style={{ left: `${tick.percent}%` }}
                            />
                          ))}
                          {todayPercent !== null && (
                            <>
                              <span
                                className="absolute top-0 -bottom-1 w-px bg-[linear-gradient(180deg,rgba(220,162,147,0.75),rgba(220,162,147,0.12))]"
                                style={{ left: `${todayPercent}%` }}
                              />
                              <span
                                className="absolute top-full mt-2 -translate-x-1/2 whitespace-nowrap text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--accent)]"
                                style={{ left: `${todayPercent}%` }}
                              >
                                {t('today')} · <span className="tabular-nums">{todayLabel}</span>
                              </span>
                            </>
                          )}
                        </div>

                        {shownBarLanes.map((lane, laneIndex) => (
                          <LaneTrack
                            key={lane}
                            laneIndex={laneIndex}
                            color={LANE_HEX[lane]}
                            segments={segmentsByLane[lane]}
                            spotlightId={spotlightId}
                            isEntryActive={isEntryActive}
                            isHighlightActive={isHighlightActive}
                            handlers={handlers}
                            glow={getIntensity}
                            pulse={animate && hasEntered}
                            entered={hasEntered || drillYear !== null}
                            entryLabel={entryLabel}
                          />
                        ))}

                        {showMilestones && (
                          <div className="relative h-14 border-b border-[var(--border)]/35">
                            {milestones.map((milestone, index) => {
                              const ref = milestone.highlightId ? { entryId: milestone.entryId, highlightId: milestone.highlightId } : null
                              const isActive = ref ? isHighlightActive(ref) : isEntryActive(milestone.entryId)
                              const dimmed = spotlightId !== null && spotlightId !== milestone.entryId
                              const intensity = getIntensity(milestone.entryId)
                              const enter = () => (ref ? handlers.onHighlightEnter(ref) : handlers.onEntryEnter(milestone.entryId))
                              const leave = () => (ref ? handlers.onHighlightLeave(ref) : handlers.onEntryLeave(milestone.entryId))
                              const tint = milestone.highlightId ? LANE_HEX[milestone.lane] : LANE_HEX.achievement
                              return (
                                <motion.button
                                  key={milestone.key}
                                  type="button"
                                  className={cn(
                                    'absolute -translate-x-1/2 -translate-y-1/2 p-1.5 transition-opacity duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]/60',
                                    MILESTONE_ROW_CLASSES[milestoneRows[index] ?? 0],
                                    COARSE_HIT_DOT,
                                    dimmed && 'opacity-30'
                                  )}
                                  style={{ left: `${milestone.percent}%` }}
                                  initial={{ opacity: 0, scale: 0.4 }}
                                  animate={hasEntered || drillYear !== null ? { opacity: 1, scale: 1 } : undefined}
                                  transition={{ duration: 0.5, ease: EASING_OUT, delay: drillYear === null ? 0.6 : 0.2 }}
                                  onPointerEnter={(event) => isMouse(event) && enter()}
                                  onPointerLeave={leave}
                                  onFocus={enter}
                                  onBlur={leave}
                                  onClick={() => (ref ? handlers.onHighlightSelect(ref) : handlers.onEntrySelect(milestone.entryId))}
                                  aria-label={milestone.label}
                                  aria-pressed={isActive}
                                  title={milestone.label}
                                >
                                  <span
                                    className={cn('block h-2.5 w-2.5 rotate-45 transition-transform duration-300', isActive && 'scale-[1.45]')}
                                    style={{
                                      backgroundColor: milestone.highlightId ? 'var(--bg)' : tint,
                                      border: `1.5px solid ${tint}`,
                                      boxShadow: intensity > 0 ? `0 0 ${10 * intensity}px ${tint}` : undefined,
                                    }}
                                  />
                                </motion.button>
                              )
                            })}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          {drillYear === null && (
            <p className="mt-12 flex items-center gap-3 pl-[12rem] text-xs text-[var(--fg-muted)]/55">
              <span aria-hidden="true" className="h-px w-6 bg-[var(--border)]" />
              {t('clickYearHint')}
            </p>
          )}

          {/* Detail of the hovered or selected entry */}
          <div className={cn('grid grid-cols-[12rem_minmax(0,1fr)] border-t border-[var(--border)]/60 pt-6', drillYear === null ? 'mt-6' : 'mt-14')}>
            <span aria-hidden="true" />
            <div className="min-h-[10.5rem]" aria-live="polite">{renderDetail('desktop')}</div>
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
                    entry={entry}
                    color={LANE_HEX[entry.lane]}
                    laneLabel={laneLabel(entry.lane)}
                    title={tAll(entry.roleKey)}
                    org={tAll(entry.orgKey)}
                    description={tAll(entry.descKey)}
                    period={periodLabel(entry)}
                    status={statusLabel(entry)}
                    highlights={(entry.highlights ?? []).map((highlight) => ({
                      id: highlight.id,
                      label: tAll(highlight.labelKey),
                      date: formatMonthYear(getHighlightDate(highlight), locale),
                    }))}
                    moreLabel={t('viewMore')}
                    isOpen={openId === entry.id}
                    isActive={spotlightId === entry.id}
                    onToggle={() => setOpenId((current) => (current === entry.id ? null : entry.id))}
                    onHover={setLedgerHover}
                  />
                ))}
              </ul>
            </li>
          ))}
        </ol>

        <p className="mt-8 border-t border-[var(--border)]/60 pt-4 text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--fg-muted)]/50">
          {t('today')} · <time dateTime={`${today.year}-${String(today.month).padStart(2, '0')}-${String(today.day).padStart(2, '0')}`}>{todayLabel}</time>
        </p>
      </div>
    </SectionShell>
  )
}

function YearTick({
  year,
  percent,
  state,
  title,
  onOpen,
}: {
  year: number
  percent: number
  state: TimelineYearState | undefined
  title: string
  onOpen: (year: number) => void
}) {
  const clickable = Boolean(state?.isClickable)
  return (
    <button
      type="button"
      disabled={!clickable}
      onClick={() => onOpen(year)}
      title={title}
      aria-label={title}
      className={cn(
        'group absolute -top-1 -translate-x-1/2 px-1.5 pb-1.5 pt-1 text-[11px] font-medium tabular-nums tracking-[0.06em] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]/60 pointer-coarse:px-3 pointer-coarse:py-3',
        clickable ? 'cursor-pointer' : 'cursor-default',
        state?.isCurrent
          ? 'font-semibold text-[var(--accent)]'
          : state?.isPreview
            ? 'text-[var(--fg-muted)]/25'
            : clickable
              ? 'text-[var(--fg-muted)]/60 hover:text-[var(--fg)]'
              : 'text-[var(--fg-muted)]/40'
      )}
      style={{ left: `${percent}%` }}
    >
      {year}
      {clickable && (
        <span
          aria-hidden="true"
          className="absolute inset-x-1.5 bottom-0.5 h-px origin-center scale-x-0 bg-[var(--accent)] transition-transform duration-300 group-hover:scale-x-100 group-focus-visible:scale-x-100"
        />
      )}
    </button>
  )
}

interface LaneTrackProps {
  laneIndex: number
  color: string
  segments: Segment[]
  spotlightId: string | null
  isEntryActive: (id: string) => boolean
  isHighlightActive: (ref: HighlightRef) => boolean
  handlers: Handlers
  glow: (id: string) => number
  pulse: boolean
  entered: boolean
  entryLabel: (entry: JourneyEntry) => string
}

function LaneTrack({
  laneIndex,
  color,
  segments,
  spotlightId,
  isEntryActive,
  isHighlightActive,
  handlers,
  glow,
  pulse,
  entered,
  entryLabel,
}: LaneTrackProps) {
  return (
    <div className="relative h-12 border-b border-[var(--border)]/35">
      {segments.map(({ entry, start, end, isPoint, isUpcoming, isLive, clipStart, clipEnd, marks }) => {
        const isActive = isEntryActive(entry.id)
        const dimmed = spotlightId !== null && spotlightId !== entry.id
        const intensity = isUpcoming ? 0 : glow(entry.id)
        const label = entryLabel(entry)
        const events = {
          onPointerEnter: (event: PointerEvent<HTMLElement>) => {
            if (isMouse(event)) handlers.onEntryEnter(entry.id)
          },
          onPointerLeave: () => handlers.onEntryLeave(entry.id),
          onFocus: () => handlers.onEntryEnter(entry.id),
          onBlur: () => handlers.onEntryLeave(entry.id),
          onClick: () => handlers.onEntrySelect(entry.id),
          title: label,
          'aria-label': label,
          'aria-pressed': isActive,
        }
        const glowStyle = intensity > 0 ? { filter: `drop-shadow(0 0 ${2 + 6 * intensity}px ${color}) brightness(${1 + 0.25 * intensity})` } : undefined
        const delay = laneIndex * 0.12 + 0.15

        if (isPoint) {
          return (
            <motion.button
              key={entry.id}
              type="button"
              className={cn(
                'absolute top-1/2 -translate-x-1/2 -translate-y-1/2 p-2 transition-opacity duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]/60',
                COARSE_HIT_DOT,
                dimmed ? 'opacity-30' : isUpcoming && !isActive && 'opacity-70 hover:opacity-100'
              )}
              style={{ left: `${start}%` }}
              initial={{ opacity: 0, scale: 0.4 }}
              animate={entered ? { opacity: 1, scale: 1 } : undefined}
              transition={{ duration: 0.5, ease: EASING_OUT, delay: delay + 0.3 }}
              {...events}
            >
              <span
                className={cn('block h-2.5 w-2.5 rotate-45 transition-transform duration-300', isActive && 'scale-[1.45]')}
                style={isUpcoming ? { border: `1px dashed ${color}` } : { backgroundColor: color, ...glowStyle }}
              />
            </motion.button>
          )
        }

        return (
          <div key={entry.id} className={cn('transition-opacity duration-300', dimmed && 'opacity-30')}>
            <motion.button
              type="button"
              className={cn(
                'absolute top-1/2 h-6 -translate-y-1/2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]/60',
                COARSE_HIT_BAR
              )}
              style={{ left: `${start}%`, width: `${Math.max(end - start, 0.6)}%`, transformOrigin: 'left center' }}
              initial={{ scaleX: 0, opacity: 0 }}
              animate={entered ? { scaleX: 1, opacity: 1 } : undefined}
              transition={{ duration: 0.9, ease: EASING_OUT, delay }}
              {...events}
            >
              <span
                className={cn('absolute inset-x-0 top-1/2 -translate-y-1/2 rounded-full transition-[height] duration-300', isActive ? 'h-[3px]' : 'h-[2px]')}
                style={{
                  ...(clipStart || clipEnd
                    ? { background: `linear-gradient(90deg, ${clipStart ? `${color}00` : color}, ${color} 6%, ${color} 94%, ${clipEnd ? `${color}00` : color})` }
                    : { backgroundColor: color }),
                  ...glowStyle,
                }}
              />
              {!clipStart && (
                <span
                  className="absolute left-0 top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full border-[1.5px] bg-[var(--bg)]"
                  style={{ borderColor: color }}
                />
              )}
              {!clipEnd && <span className="absolute right-0 top-1/2 h-2 w-2 -translate-y-1/2 translate-x-1/2">
                {isLive && pulse && (
                  <motion.span
                    aria-hidden="true"
                    className="absolute inset-0 rounded-full"
                    style={{ border: `1px solid ${color}` }}
                    animate={{ scale: [1, 2.6], opacity: [0.7, 0] }}
                    transition={{ duration: 2, repeat: Infinity, ease: 'easeOut' }}
                  />
                )}
                <span
                  className={cn('absolute inset-0 rounded-full', isLive && 'ring-2 ring-[var(--bg)]')}
                  style={{ backgroundColor: color }}
                />
              </span>}
            </motion.button>

            {/* Milestones of a project, set on its line and selectable one by one */}
            {marks.map((mark) => {
              const ref = { entryId: entry.id, highlightId: mark.id }
              const markActive = isHighlightActive(ref)
              return (
                <motion.button
                  key={mark.id}
                  type="button"
                  className={cn(
                    'absolute top-1/2 z-10 -translate-x-1/2 -translate-y-1/2 p-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]/60',
                    COARSE_HIT_DOT
                  )}
                  style={{ left: `${mark.percent}%` }}
                  initial={{ opacity: 0, scale: 0.4 }}
                  animate={entered ? { opacity: 1, scale: 1 } : undefined}
                  transition={{ duration: 0.45, ease: EASING_OUT, delay: delay + 0.5 }}
                  onPointerEnter={(event) => {
                    if (isMouse(event)) handlers.onHighlightEnter(ref)
                  }}
                  onPointerLeave={() => handlers.onHighlightLeave(ref)}
                  onFocus={() => handlers.onHighlightEnter(ref)}
                  onBlur={() => handlers.onHighlightLeave(ref)}
                  onClick={() => handlers.onHighlightSelect(ref)}
                  title={mark.label}
                  aria-label={mark.label}
                  aria-pressed={markActive}
                >
                  <span
                    className={cn(
                      'block h-2 w-2 rotate-45 bg-[var(--fg)] ring-2 ring-[var(--bg)] transition-transform duration-300 hover:scale-150',
                      markActive && 'scale-150 bg-[var(--accent)]'
                    )}
                  />
                </motion.button>
              )
            })}
          </div>
        )
      })}
    </div>
  )
}

interface VerticalMapProps {
  years: number[]
  yearStates: Map<number, TimelineYearState>
  today: JourneyDate
  todayLabel: string
  todayWord: string
  lanes: JourneyLane[]
  laneLabel: (lane: JourneyLane) => string
  entries: JourneyEntry[]
  toTop: (date: JourneyDate) => number
  spotlightId: string | null
  isEntryActive: (id: string) => boolean
  isHighlightActive: (ref: HighlightRef) => boolean
  handlers: Handlers
  entryLabel: (entry: JourneyEntry) => string
  highlightLabel: (labelKey: string) => string
}

/** Spread the visible lanes across the map without hugging the edges when few remain */
function laneLeft(index: number, count: number) {
  if (count === 1) return 50
  if (count === 2) return 25 + index * 50
  return 6 + (index / (count - 1)) * 88
}

/** Below lg: years run top to bottom, lanes left to right; a tap opens the detail sheet */
function VerticalMap({
  years,
  yearStates,
  today,
  todayLabel,
  todayWord,
  lanes,
  laneLabel,
  entries,
  toTop,
  spotlightId,
  isEntryActive,
  isHighlightActive,
  handlers,
  entryLabel,
  highlightLabel,
}: VerticalMapProps) {
  // ~5.5rem per year, bounded so the map never outgrows the viewport
  const mapHeight = `clamp(30rem, ${years.length * 5.5 + 4}rem, 82svh)`
  const todayTop = toTop(today)

  return (
    <div>
      <div className="mb-6 flex items-baseline justify-between border-b border-[var(--border)]/60 pb-3 text-[10.5px] font-semibold uppercase tracking-[0.18em]">
        <span className="text-[var(--fg-muted)]/60">{todayWord}</span>
        <span className="tabular-nums text-[var(--accent)]">{todayLabel}</span>
      </div>

      <div className="relative w-full" style={{ height: mapHeight }}>
        <div className="absolute inset-y-4 left-0 right-0">
          {/* Year rail and rules */}
          {years.map((year) => {
            const state = yearStates.get(year)
            const top = toTop({ year, month: 1, day: 1 })
            return (
              <div key={year} className="absolute inset-x-0" style={{ top: `${top}%` }}>
                <span className="absolute left-12 right-0 h-px bg-[var(--fg)]/[0.05]" />
                <span
                  className={cn(
                    'absolute left-0 w-10 -translate-y-1/2 text-right text-[11px] font-medium tabular-nums',
                    state?.isCurrent ? 'font-semibold text-[var(--accent)]' : state?.isPreview ? 'text-[var(--fg-muted)]/30' : 'text-[var(--fg-muted)]/60'
                  )}
                >
                  {year}
                </span>
              </div>
            )
          })}

          <div className="absolute inset-y-0 left-14 right-2">
            {/* Today */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -left-2 right-0 h-px bg-[linear-gradient(90deg,rgba(220,162,147,0.8),rgba(220,162,147,0.15))]"
              style={{ top: `${todayTop}%` }}
            />

            {lanes.map((lane, laneIndex) => {
              const color = LANE_HEX[lane]
              return (
                <div
                  key={lane}
                  role="group"
                  aria-label={laneLabel(lane)}
                  className="absolute inset-y-0"
                  style={{ left: `${laneLeft(laneIndex, lanes.length)}%` }}
                >
                  <span aria-hidden="true" className="absolute inset-y-0 w-px -translate-x-1/2 bg-[var(--border)]/40" />

                  {entries.filter((entry) => entry.lane === lane).map((entry) => {
                    const isUpcoming = isUpcomingEntry(entry, today)
                    const isPoint = isPointEntry(entry) || isUpcoming
                    const startTop = toTop(getEntryStartDate(entry))
                    const endTop = toTop(getEntryEndDate(entry, today))
                    const top = isPoint ? startTop : Math.min(startTop, endTop)
                    const height = Math.max(Math.abs(startTop - endTop), 1.5)
                    const isActive = isEntryActive(entry.id) || spotlightId === entry.id
                    const dimmed = spotlightId !== null && spotlightId !== entry.id
                    const label = entryLabel(entry)
                    const common = {
                      onPointerEnter: (event: PointerEvent<HTMLElement>) => {
                        if (isMouse(event)) handlers.onEntryEnter(entry.id)
                      },
                      onPointerLeave: () => handlers.onEntryLeave(entry.id),
                      onClick: () => handlers.onEntrySelect(entry.id),
                      'aria-label': label,
                      title: label,
                    }

                    if (isPoint) {
                      return (
                        <button
                          key={entry.id}
                          type="button"
                          className={cn(
                            'absolute z-20 -translate-x-1/2 -translate-y-1/2 p-[15px] transition-opacity duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]/60',
                            dimmed && 'opacity-35'
                          )}
                          style={{ top: `${top}%` }}
                          {...common}
                        >
                          <span
                            className={cn('block h-3 w-3 rotate-45 transition-transform duration-300', isActive && 'scale-[1.4]')}
                            style={isUpcoming ? { border: `1px dashed ${color}` } : { backgroundColor: color }}
                          />
                        </button>
                      )
                    }

                    return (
                      <div
                        key={entry.id}
                        role="button"
                        tabIndex={0}
                        className={cn(
                          'absolute z-10 w-11 -translate-x-1/2 cursor-pointer transition-opacity duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]/60',
                          dimmed && 'opacity-35'
                        )}
                        style={{ top: `${top}%`, height: `${height}%` }}
                        onKeyDown={(event) => {
                          if (isActivationKey(event)) {
                            event.preventDefault()
                            handlers.onEntrySelect(entry.id)
                          }
                        }}
                        {...common}
                      >
                        <span
                          className={cn('absolute inset-y-0 left-1/2 -translate-x-1/2 rounded-full transition-[width] duration-300', isActive ? 'w-[3px]' : 'w-[2px]')}
                          style={{ backgroundColor: color }}
                        />
                        {/* Newest end on top: filled while the entry is still open */}
                        <span
                          className={cn('absolute left-1/2 top-0 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full', entry.endYear === null ? 'ring-2 ring-[var(--bg)]' : 'border-[1.5px] bg-[var(--bg)]')}
                          style={entry.endYear === null ? { backgroundColor: color } : { borderColor: color }}
                        />
                        <span
                          className="absolute bottom-0 left-1/2 h-2 w-2 -translate-x-1/2 translate-y-1/2 rounded-full border-[1.5px] bg-[var(--bg)]"
                          style={{ borderColor: color }}
                        />
                        {entry.highlights?.map((highlight) => {
                          const ref = { entryId: entry.id, highlightId: highlight.id }
                          const localTop = clampPercent(((toTop(getHighlightDate(highlight)) - top) / height) * 100)
                          const markActive = isHighlightActive(ref)
                          const markLabel = highlightLabel(highlight.labelKey)
                          return (
                            <span
                              key={highlight.id}
                              role="button"
                              tabIndex={0}
                              className="absolute left-1/2 z-10 -translate-x-1/2 -translate-y-1/2 p-3.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]/60"
                              style={{ top: `${localTop}%` }}
                              onPointerEnter={(event) => {
                                event.stopPropagation()
                                if (isMouse(event)) handlers.onHighlightEnter(ref)
                              }}
                              onPointerLeave={(event) => {
                                event.stopPropagation()
                                handlers.onHighlightLeave(ref)
                              }}
                              onClick={(event) => {
                                event.stopPropagation()
                                handlers.onHighlightSelect(ref)
                              }}
                              onKeyDown={(event) => {
                                if (isActivationKey(event)) {
                                  event.preventDefault()
                                  event.stopPropagation()
                                  handlers.onHighlightSelect(ref)
                                }
                              }}
                              aria-label={markLabel}
                              title={markLabel}
                            >
                              <span
                                className={cn(
                                  'block h-2 w-2 rotate-45 bg-[var(--fg)] ring-2 ring-[var(--bg)] transition-transform duration-300',
                                  markActive && 'scale-150 bg-[var(--accent)]'
                                )}
                              />
                            </span>
                          )
                        })}
                      </div>
                    )
                  })}
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}

interface JourneyDetailProps {
  entry: JourneyEntry
  color: string
  laneLabel: string
  title: string
  org: string
  description: string
  period: string
  status: string | null
  isLive: boolean
  highlights: Array<{ id: string; label: string; date: string }>
  activeHighlightId: string | null
  selectedMilestoneLabel: string
  moreLabel: string
  onClose?: () => void
  closeLabel: string
  className?: string
}

/** Detail of one entry: the same facts as the ledger, plus the milestone picked on the chart */
function JourneyDetail({
  entry,
  color,
  laneLabel,
  title,
  org,
  description,
  period,
  status,
  isLive,
  highlights,
  activeHighlightId,
  selectedMilestoneLabel,
  moreLabel,
  onClose,
  closeLabel,
  className,
}: JourneyDetailProps) {
  const reduceMotion = useReducedMotion()
  const activeHighlight = highlights.find((highlight) => highlight.id === activeHighlightId) ?? null

  return (
    <div className={cn('relative', onClose && 'p-4 pr-14', className)}>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label={closeLabel}
          className="absolute right-2 top-2 inline-flex size-10 items-center justify-center text-[var(--fg-muted)] transition-colors hover:text-[var(--fg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]/60"
        >
          <CloseIcon className="h-4 w-4" />
        </button>
      )}

      <div className="relative pl-5">
        <span aria-hidden="true" className="absolute inset-y-0.5 left-0 w-[2px] rounded-full" style={{ backgroundColor: color }} />

        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10.5px] font-semibold uppercase tracking-[0.16em]">
          <span style={{ color }}>{laneLabel}</span>
          {status && (
            <>
              <span aria-hidden="true" className="h-2.5 w-px bg-[var(--border)]" />
              <span className="inline-flex items-center gap-1.5 text-[var(--accent)]">
                {isLive && (
                  <motion.span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]"
                    animate={reduceMotion ? undefined : { opacity: [1, 0.35, 1] }}
                    transition={{ duration: 1.8, repeat: Infinity }}
                  />
                )}
                {status}
              </span>
            </>
          )}
          <span aria-hidden="true" className="h-2.5 w-px bg-[var(--border)]" />
          <span className="font-medium normal-case tracking-normal tabular-nums text-[var(--fg-muted)]/80">{period}</span>
        </p>

        <h3 className="mt-2 text-lg font-semibold leading-snug tracking-[-0.015em] text-[var(--fg)]">{title}</h3>
        <p className="mt-0.5 text-sm text-[var(--fg-muted)]/85">{org}</p>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[var(--fg-muted)]">{description}</p>

        {activeHighlight && (
          <div className="mt-4 border-l border-[var(--accent)]/60 pl-4">
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--fg-muted)]/60">{selectedMilestoneLabel}</p>
            <p className="mt-1 text-sm font-semibold text-[var(--fg)]">
              {activeHighlight.label}
              <span className="ml-3 text-xs font-medium tabular-nums text-[var(--fg-muted)]/70">{activeHighlight.date}</span>
            </p>
          </div>
        )}

        {highlights.length > 0 && (
          <ul className="mt-4 space-y-1.5">
            {highlights.map((highlight) => (
              <li
                key={highlight.id}
                className={cn(
                  'flex items-baseline gap-3 text-sm transition-colors',
                  activeHighlight && highlight.id !== activeHighlight.id ? 'text-[var(--fg)]/45' : 'text-[var(--fg)]/85'
                )}
              >
                <span aria-hidden="true" className="relative top-[-1px] h-1.5 w-1.5 shrink-0 rotate-45 bg-[var(--accent)]/80" />
                <span className="min-w-[6.5rem] text-xs tabular-nums text-[var(--fg-muted)]/70">{highlight.date}</span>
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
    </div>
  )
}

interface LedgerRowProps {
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
