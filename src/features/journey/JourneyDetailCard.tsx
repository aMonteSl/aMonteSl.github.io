'use client'

import { AnimatePresence, motion } from 'framer-motion'
import { useTranslations } from '@/i18n'
import { cn } from '@/lib/utils'
import { StreamCard } from './StreamCard'
import { getHighlightDate } from './timelineMath'
import type { JourneyState } from './useJourneyState'

/** Card of the hovered or selected entry, or a hint while there is none */
export function JourneyDetailCard({ journey, className }: { journey: JourneyState; className?: string }) {
  const t = useTranslations('journey')
  const { activeItem, activeMilestone, format } = journey

  return (
    <div className={cn('lg:min-h-[190px]', className)}>
      <AnimatePresence mode="wait">
        {activeItem ? (
          <motion.div
            key={activeItem.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className={cn(
              'h-full lg:min-h-[190px]',
              // Below lg the card is an opaque bottom sheet over the map; the scroll box is the card body
              // (bodyClassName below) so the close button never scrolls out of view with the header
              'max-lg:rounded-xl max-lg:bg-[var(--bg)]/95 max-lg:shadow-2xl max-lg:shadow-black/30',
              'max-lg:ring-1 max-lg:ring-[var(--border)]/30'
            )}
          >
            <StreamCard
              lane={activeItem.lane}
              title={journey.getTitle(activeItem)}
              organization={t(`entries.${activeItem.id}.org`)}
              period={journey.getPeriod(activeItem)}
              description={t(`entries.${activeItem.id}.desc`)}
              highlights={activeItem.entry.highlights?.map((highlight) => ({
                id: highlight.id,
                label: journey.getMilestoneLabel(activeItem, highlight.id),
                date: format.date(getHighlightDate(highlight)),
              }))}
              activeHighlightId={activeMilestone?.id}
              activeHighlightLabel={t('selectedMilestone')}
              tags={activeItem.entry.tags}
              link={activeItem.entry.link}
              isOngoing={activeItem.status === 'ongoing'}
              ongoingLabel={t('ongoing')}
              isUpcoming={activeItem.status === 'upcoming'}
              upcomingLabel={t('upcoming')}
              moreLabel={t('viewMore')}
              bodyClassName="max-lg:max-h-[45svh] max-lg:overflow-y-auto max-lg:overscroll-contain max-lg:rounded-xl"
              onClose={journey.clearSelection}
              closeLabel={t('closeDetails')}
            />
          </motion.div>
        ) : (
          <motion.div
            key="placeholder"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex min-h-[6rem] flex-col items-center justify-center rounded-xl bg-[var(--card)]/10 text-center ring-1 ring-[var(--border)]/10 lg:min-h-[190px]"
          >
            <div className="w-10 h-10 rounded-full bg-[var(--fg-muted)]/10 flex items-center justify-center mb-3">
              <svg
                className="w-5 h-5 text-[var(--fg-muted)]/40"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                aria-hidden="true"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122" />
              </svg>
            </div>
            <p className="text-sm text-[var(--fg-muted)]/50 font-medium">
              {t('hoverHint')}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
