'use client'

import { SectionHeader, SectionShell } from '@/components/ui'
import { useTranslations } from '@/i18n'
import { JourneyLog } from './JourneyLog'
import { StreamLegend } from './StreamLegend'
import { useJourneyState } from './useJourneyState'

/** Professional journey as a vertical git log, with one branch per lane */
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

        <JourneyLog journey={journey} />
      </div>
    </SectionShell>
  )
}
