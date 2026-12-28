'use client'

import { useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { useTranslations } from '@/i18n'
import { cn } from '@/lib/utils'
import { JourneyDetails } from './JourneyDetails'
import { JourneyGraph } from './JourneyGraph'
import './journeyLog.css'
import type { LogRow } from './journeyRows'
import { LANE_STYLES } from './timelineConfig'
import { useDrawOnScroll } from './useDrawOnScroll'
import type { JourneyState } from './useJourneyState'

/** The journey as a vertical git log: newest on top, one branch per lane, commits that open */
export function JourneyLog({ journey }: { journey: JourneyState }) {
  const listRef = useRef<HTMLOListElement>(null)
  const [tracedId, setTracedId] = useState<string | null>(null)
  useDrawOnScroll(listRef)

  return (
    <ol ref={listRef} className="journey-log" style={{ '--columns': journey.lanes.length } as CSSProperties}>
      {journey.rows.map((row) => {
        const item = 'item' in row ? row.item : null
        return (
          <li
            key={row.id}
            data-row=""
            className={`journey-row journey-row-${row.kind}`}
            style={item ? ({ '--color': LANE_STYLES[item.lane].hex } as CSSProperties) : undefined}
            onPointerEnter={(event) => event.pointerType !== 'touch' && setTracedId(item?.id ?? null)}
            onPointerLeave={() => setTracedId(null)}
          >
            <JourneyGraph row={row} lanes={journey.lanes} tracedId={tracedId} />
            <div className="journey-content">
              <RowContent row={row} journey={journey} />
            </div>
          </li>
        )
      })}
    </ol>
  )
}

function RowContent({ row, journey }: { row: LogRow; journey: JourneyState }) {
  const t = useTranslations('journey')

  switch (row.kind) {
    case 'today':
      return (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="rounded-md bg-[var(--accent)] px-1.5 font-mono text-[0.7rem] font-semibold leading-5 text-[#120d0b]" aria-hidden="true">
            HEAD
          </span>
          <p className="text-sm font-semibold text-[var(--fg)]">
            {t('today')} <time className="ml-1 font-normal text-[var(--fg-muted)]">{journey.todayLabel}</time>
          </p>
          <p className="w-full text-xs text-[var(--fg-muted)]/75 sm:ml-auto sm:w-auto">{t('hoverHint')}</p>
        </div>
      )
    case 'year':
      return (
        <h3 className="flex items-center gap-4 text-sm font-semibold tabular-nums tracking-[0.08em] lg:text-3xl lg:tracking-tight text-[var(--accent)]">
          {row.year}
          <span className="h-px flex-1 bg-gradient-to-r from-[var(--accent)]/25 to-transparent" aria-hidden="true" />
        </h3>
      )
    case 'end':
      return (
        <p className="text-xs text-[var(--fg-muted)]/80">
          <span className={LANE_STYLES[row.item.lane].text}>{t('ended')}</span>{' '}
          {journey.getTitle(row.item)}{' '}
          <time className="ml-1 whitespace-nowrap text-[var(--fg-muted)]/65">{journey.format.monthAndYear(row.item.end)}</time>
        </p>
      )
    case 'root':
      return <p className="text-sm font-medium text-[var(--fg-muted)]">{t('start')}</p>
    case 'entry':
      return <EntryCommit row={row} journey={journey} />
    case 'milestone':
      return (
        <Commit row={row} journey={journey} milestoneId={row.milestone.id}>
          <span className="flex flex-wrap items-baseline gap-x-3 text-sm lg:text-base">
            <span className="font-medium text-[var(--fg)]">{journey.getMilestoneLabel(row.item, row.milestone.id)}</span>
            <time className="text-xs text-[var(--fg-muted)]/75">{journey.format.date(row.milestone.date)}</time>
          </span>
        </Commit>
      )
  }
}

function EntryCommit({ row, journey }: { row: Extract<LogRow, { kind: 'entry' }>; journey: JourneyState }) {
  const t = useTranslations('journey')
  const { item } = row

  return (
    <Commit
      row={row}
      journey={journey}
      heading
      summary={
        <>
          <p className="text-sm text-[var(--fg-muted)] lg:text-base">{journey.getOrganization(item)}</p>
          <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
            <span className={cn('font-medium', LANE_STYLES[item.lane].text)}>{t(`legend.${item.lane}`)}</span>
            <span className="text-[var(--fg-muted)]/85">{journey.getPeriod(item)}</span>
            {item.status !== 'completed' && (
              <span className="inline-flex items-center gap-1.5 font-medium text-[var(--success)]">
                <span
                  className={cn(
                    'size-1.5 rounded-full border border-current',
                    item.status === 'ongoing' && 'bg-current motion-safe:animate-pulse',
                  )}
                  aria-hidden="true"
                />
                {t(item.status)}
              </span>
            )}
          </p>
        </>
      }
    >
      <span className="text-base font-semibold leading-snug text-[var(--fg)] sm:text-lg lg:text-2xl lg:tracking-tight">{journey.getTitle(item)}</span>
    </Commit>
  )
}

interface CommitProps {
  row: Extract<LogRow, { kind: 'entry' | 'milestone' }>
  journey: JourneyState
  milestoneId?: string
  heading?: boolean
  /** Name of the button */
  children: ReactNode
  /** Rest of the closed commit; tapping it opens the commit too */
  summary?: ReactNode
}

function Commit({ row, journey, milestoneId, heading = false, children, summary }: CommitProps) {
  const isOpen = journey.openRows.has(row.id)
  const panelId = `journey-${row.id}`
  const Title = heading ? 'h4' : 'p'

  return (
    <div className="journey-commit" data-open={isOpen}>
      <div className={cn('relative pl-3 pr-10 sm:pl-4 sm:pr-12', heading ? 'py-3' : 'py-2 pointer-coarse:py-2.5')}>
        <Title>
          {/* The button covers the whole summary through ::after */}
          <button
            type="button"
            aria-expanded={isOpen}
            aria-controls={panelId}
            onClick={() => journey.toggleRow(row.id)}
            className="text-left after:absolute after:inset-0 after:cursor-pointer after:rounded-xl focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-[var(--accent)]"
          >
            {children}
          </button>
        </Title>
        {summary}
        <span className="journey-toggle" aria-hidden="true" />
      </div>
      <div id={panelId} className="journey-panel">
        <div>
          <JourneyDetails journey={journey} item={row.item} milestoneId={milestoneId} />
        </div>
      </div>
    </div>
  )
}
