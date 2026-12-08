'use client'

import { useTranslations } from 'next-intl'
import { Chapter, ChipList } from '@/components/ui/sheet'
import { RECOMMENDATIONS, type Recommendation } from '@/content/testimonials'
import { cn } from '@/lib/utils'

/** Letters set as large quotes: the academic supervisor and the latest internship. */
const FEATURED_IDS: Recommendation['id'][] = ['david-moreno', 'satec-luis']

function Letter({ recommendation, featured }: { recommendation: Recommendation; featured: boolean }) {
  const t = useTranslations('testimonials')

  return (
    <figure
      data-reveal
      className={cn(
        'flex flex-col rounded-2xl border border-[var(--rule)] p-6 sm:p-8',
        featured ? 'bg-[var(--card)] md:col-span-2' : 'bg-transparent'
      )}
    >
      <p className="label">
        {t(`types.${recommendation.type}`)} · {recommendation.date}
      </p>
      <blockquote className="mt-4">
        <p
          className={cn(
            'text-pretty',
            featured
              ? 'display text-[clamp(1.4rem,2.2vw,1.85rem)] leading-[1.3] text-[var(--fg)]'
              : 'text-[0.95rem] leading-relaxed text-[var(--fg-muted)]'
          )}
        >
          {t(recommendation.summaryKey)}
        </p>
      </blockquote>
      <figcaption className="mt-6 flex flex-wrap items-end justify-between gap-x-8 gap-y-4 border-t border-[var(--rule)] pt-5">
        <div>
          <p className="text-[0.95rem] font-medium text-[var(--fg)]" translate="no">{recommendation.name}</p>
          <p className="text-sm text-[var(--accent)]">
            {t(recommendation.roleKey)} · <span translate="no">{recommendation.organization}</span>
          </p>
          <p className="mt-0.5 text-xs text-[var(--fg-soft)]">{t(recommendation.relationshipKey)}</p>
        </div>
        {featured && (
          <ChipList items={recommendation.strengthKeys.map((key) => t(key))} />
        )}
      </figcaption>
    </figure>
  )
}

export function TestimonialsSection() {
  const t = useTranslations('testimonials')
  const featured = RECOMMENDATIONS.filter((item) => FEATURED_IDS.includes(item.id))
    .sort((a, b) => FEATURED_IDS.indexOf(a.id) - FEATURED_IDS.indexOf(b.id))
  const others = RECOMMENDATIONS.filter((item) => !FEATURED_IDS.includes(item.id))
  const ordered = [...featured, ...others]

  return (
    <Chapter id="testimonials" kicker={t('kicker')} title={t('title')} intro={t('subtitle')}>
      <div className="grid gap-4 md:grid-cols-2">
        {ordered.map((recommendation) => (
          <Letter key={recommendation.id} recommendation={recommendation} featured={FEATURED_IDS.includes(recommendation.id)} />
        ))}
      </div>
      <p className="mt-6 flex items-center gap-2 text-sm text-[var(--fg-soft)]">
        <span className="text-[var(--success)]" aria-hidden="true">✓</span>
        {t('availableOnRequest')}
      </p>
    </Chapter>
  )
}
