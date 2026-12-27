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
    <SectionShell id="journey" size="full" tone="xr">
      <div className="lg:grid lg:grid-cols-[auto_minmax(0,1fr)] lg:gap-10 xl:gap-8 2xl:gap-16">
        {/* From lg the title turns into a spine as tall as the screen that stays beside the log */}
        <div className="journey-spine-column">
          <SectionHeader kicker={t('kicker')} title={t('title')} subtitle={t('subtitle')} align="left" size="display" className="journey-spine" />
        </div>

        <div className="min-w-0">
          <div className="mb-10 sm:mb-14">
            <StreamLegend visibleLanes={journey.visibleLanes} onToggleLane={journey.toggleLane} />
          </div>

          <JourneyLog journey={journey} />
        </div>
      </div>
    </SectionShell>
  )
}
