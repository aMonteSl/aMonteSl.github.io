'use client'

import type { ReactNode } from 'react'
import { useTranslations } from '@/i18n'
import type { JourneyItem } from '../journeyItems'
import { LANE_ORDER } from '../timelineConfig'
import type { JourneyDate } from '../timelineMath'
import type { JourneyState } from '../useJourneyState'
import { AchievementMarkers } from './AchievementMarkers'
import { EntryBar, EntryPoint, type HorizontalView } from './EntryBar'

/** What the horizontal wrapper measures once and hands to whichever view is open */
export interface HorizontalViewProps {
  journey: JourneyState
  /** Entry glowing right now */
  litId: string | null
  hasEntered: boolean
  trackWidth: number
}

interface TimelineTrackProps extends HorizontalViewProps {
  view: HorizontalView
  /** Percent of each vertical grid line */
  gridLines: number[]
  /** Line that marks today */
  todayLine: ReactNode
  /** The part of an item this view covers, or `null` to leave it out */
  clip: (item: JourneyItem) => Pick<JourneyItem, 'start' | 'end'> | null
  includes: (date: JourneyDate) => boolean
  toPercent: (date: JourneyDate) => number
}

/** Card with the lanes and the achievements row; both horizontal views draw on it */
export function TimelineTrack({
  journey,
  view,
  gridLines,
  todayLine,
  clip,
  includes,
  toPercent,
  litId,
  hasEntered,
  trackWidth,
}: TimelineTrackProps) {
  const t = useTranslations('journey')
  const lanes = LANE_ORDER.filter((lane) => lane !== 'achievement' && journey.visibleLanes.has(lane))

  return (
    <div className="relative bg-[var(--card)]/20 rounded-2xl ring-1 ring-[var(--border)]/20 overflow-visible backdrop-blur-sm px-6 sm:px-8">
      <div className="absolute inset-y-0 left-6 right-6 sm:left-8 sm:right-8 pointer-events-none">
        {gridLines.map((left) => (
          <div key={left} className="absolute top-0 bottom-0 w-px bg-[var(--border)]/10" style={{ left: `${left}%` }} />
        ))}
      </div>

      <div className="absolute inset-y-0 left-6 right-6 z-10 pointer-events-none sm:left-8 sm:right-8">
        {todayLine}
      </div>

      <div className="relative py-6 sm:py-8">
        {/* Start label in the left gutter */}
        <div className="absolute -left-6 top-0 bottom-0 w-6 sm:-left-8 sm:w-8 flex items-center justify-center pointer-events-none">
          <div className="text-xs font-mono text-[var(--fg-muted)]/40 rotate-180" style={{ writingMode: 'vertical-lr' }}>
            {t('start')}
          </div>
        </div>

        {lanes.map((lane, laneIndex) => (
          <TrackRow key={lane}>
            {journey.items.filter((item) => item.lane === lane).map((item) => {
              const range = clip(item)
              if (!range) return null

              const left = toPercent(range.start)
              if (item.isPoint) {
                return (
                  <EntryPoint
                    key={item.id}
                    journey={journey}
                    item={item}
                    view={view}
                    laneIndex={laneIndex}
                    left={left}
                    hasEntered={hasEntered}
                  />
                )
              }

              return (
                <EntryBar
                  key={item.id}
                  journey={journey}
                  item={item}
                  view={view}
                  laneIndex={laneIndex}
                  left={left}
                  right={toPercent(range.end)}
                  isLit={litId === item.id}
                  // Education and work milestones go to the achievements row instead
                  milestones={lane === 'project'
                    ? item.milestones
                      .filter(({ date }) => includes(date))
                      .map((milestone) => ({ ...milestone, percent: toPercent(milestone.date) }))
                    : []}
                  hasEntered={hasEntered}
                />
              )
            })}
          </TrackRow>
        ))}

        <TrackRow className="mt-2">
          <AchievementMarkers
            journey={journey}
            view={view}
            includes={includes}
            toPercent={toPercent}
            litId={litId}
            hasEntered={hasEntered}
            trackWidth={trackWidth}
          />
        </TrackRow>
      </div>
    </div>
  )
}

function TrackRow({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`relative flex items-center h-12 sm:h-14 ${className}`}>
      <div className="absolute inset-x-0 h-full flex items-center">
        <div className="absolute inset-x-0 h-0.5 bg-[var(--border)]/10 rounded-full" />
        {children}
      </div>
    </div>
  )
}
