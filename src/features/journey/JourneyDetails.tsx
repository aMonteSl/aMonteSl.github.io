'use client'

import { MetaLine } from '@/components/ui'
import { localizePath, useLocale, useTranslations } from '@/i18n'
import type { JourneyItem } from './journeyItems'
import type { JourneyState } from './useJourneyState'

interface JourneyDetailsProps {
  journey: JourneyState
  item: JourneyItem
  /** Milestone the details were opened from, if any */
  milestoneId?: string
}

/** Everything about an entry. Opened from a milestone, it also says which entry it belongs to. */
export function JourneyDetails({ journey, item, milestoneId }: JourneyDetailsProps) {
  const t = useTranslations('journey')
  const { locale } = useLocale()
  const { tags = [], link, page } = item.entry
  const href = page ? localizePath(page, locale) : link

  return (
    <div className="space-y-4 px-3 pb-4 pt-1 sm:px-4">
      {milestoneId && (
        <div className="text-sm">
          <p className="font-semibold text-[var(--fg)]">{journey.getTitle(item)}</p>
          <p className="text-[var(--fg-muted)]">{journey.getOrganization(item)}</p>
          <p className="mt-0.5 text-xs text-[var(--fg-muted)]/75">{journey.getPeriod(item)}</p>
        </div>
      )}

      <p className="max-w-3xl text-sm leading-relaxed text-[var(--fg-muted)]">{journey.getDescription(item)}</p>

      {item.milestones.length > 0 && (
        <ul className="space-y-1.5">
          {item.milestones.map(({ id, date }) => (
            <li
              key={id}
              className="flex flex-wrap items-baseline gap-x-3 border-s-2 border-[var(--color)] py-0.5 ps-3 text-sm data-[current=true]:bg-[var(--color)]/10"
              data-current={id === milestoneId}
            >
              <span className="font-medium text-[var(--fg)]">{journey.getMilestoneLabel(item, id)}</span>
              <span className="text-xs text-[var(--fg-muted)]/75">{journey.format.date(date)}</span>
            </li>
          ))}
        </ul>
      )}

      {tags.length > 0 && (
        <MetaLine>
          {tags.map((tag) => (
            <span key={tag}><bdi>{tag}</bdi></span>
          ))}
        </MetaLine>
      )}

      {href && (
        <a
          href={href}
          target={page ? undefined : '_blank'}
          rel={page ? undefined : 'noopener noreferrer'}
          className="group/link inline-flex min-h-9 items-center gap-1.5 rounded-md text-sm font-medium text-[var(--accent)] transition-colors hover:text-[var(--fg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] pointer-coarse:min-h-11"
        >
          {t('viewMore')}
          <span className="sr-only">: {journey.getTitle(item)}</span>
          <span aria-hidden="true" className="points-forward inline-block transition-transform group-hover/link:translate-x-0.5 rtl:group-hover/link:-translate-x-0.5">&rarr;</span>
        </a>
      )}
    </div>
  )
}
