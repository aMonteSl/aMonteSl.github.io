'use client'

import { SectionHeader, SectionShell } from '@/components/ui'
import { useTranslations } from '@/i18n'
import { HorizontalTimeline } from './horizontal/HorizontalTimeline'
import { StreamLegend } from './StreamLegend'
import { useJourneyState } from './useJourneyState'
import { VerticalTimeline } from './VerticalTimeline'

/** Professional journey in parallel lanes. Both layouts are in the page and CSS shows one of them. */
export function ParallelStreamsSection() {
  const t = useTranslations('journey')
  const journey = useJourneyState()

  return (
    <SectionShell id="journey" tone="xr">
      <SectionHeader kicker={t('kicker')} title={t('title')} subtitle={t('subtitle')} align="left" />

      <div className="mx-auto max-w-6xl">
        <div className="mb-10 sm:mb-14">
          <StreamLegend visibleLanes={journey.visibleLanes} onToggleLane={journey.toggleLane} />
        </div>

        <VerticalTimeline journey={journey} />
        <HorizontalTimeline journey={journey} />
      </div>
    </SectionShell>
  )
}
