'use client'

import { useTranslations } from 'next-intl'
import { Label, SheetSection } from '@/components/ui/sheet'
import { RECOMMENDATIONS, type Recommendation } from '@/content/testimonials'
import { cn } from '@/lib/utils'

/** Letters set as large quotes: the academic supervisor and the latest internship. */
const FEATURED_IDS: Recommendation['id'][] = ['david-moreno', 'satec-luis']

function Letter({ recommendation, position, featured }: { recommendation: Recommendation; position: number; featured: boolean }) {
  const t = useTranslations('testimonials')

  return (
    <figure
      data-reveal
      className={cn(
        'grid grid-cols-12 gap-x-4 gap-y-5 border-t border-[var(--rule-strong)] pt-6 sm:gap-x-6',
        featured ? 'col-span-12 pb-14' : 'col-span-12 pb-10 md:col-span-6'
      )}
    >
      <div className={cn('col-span-12 flex flex-wrap items-baseline gap-x-4 gap-y-1', featured && 'lg:col-span-3 lg:flex-col')}>
        <span className="font-mono text-xs text-[var(--accent)]">[{position}]</span>
        <Label>{t(`types.${recommendation.type}`)}</Label>
        <Label className="text-[var(--fg-faint)]">{recommendation.date}</Label>
      </div>

      <div className={cn('col-span-12', featured && 'lg:col-span-9')}>
        <blockquote>
          <p
            className={cn(
              'text-pretty text-[var(--fg)]',
              featured ? 'display text-[clamp(1.6rem,2.9vw,2.6rem)] leading-[1.12]' : 'text-base leading-relaxed text-[var(--fg-muted)]'
            )}
          >
            {t(recommendation.summaryKey)}
          </p>
        </blockquote>
        <figcaption className="mt-6 flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
          <div>
            <p className="text-base font-medium text-[var(--fg)]" translate="no">{recommendation.name}</p>
            <p className="text-sm text-[var(--accent)]">
              {t(recommendation.roleKey)} · <span translate="no">{recommendation.organization}</span>
            </p>
            <p className="label mt-1">{t(recommendation.relationshipKey)}</p>
          </div>
          <p className="font-mono text-[0.7rem] uppercase tracking-[0.05em] text-[var(--fg-soft)]">
            {recommendation.strengthKeys.map((key) => t(key)).join(' / ')}
          </p>
        </figcaption>
      </div>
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
    <SheetSection id="testimonials" index="05" kicker={t('kicker')} title={t('title')} intro={t('subtitle')}>
      <div className="grid grid-cols-12 gap-x-4 sm:gap-x-8">
        {ordered.map((recommendation, index) => (
          <Letter
            key={recommendation.id}
            recommendation={recommendation}
            position={index + 1}
            featured={FEATURED_IDS.includes(recommendation.id)}
          />
        ))}
      </div>
      <p className="label mt-2 flex items-center gap-2">
        <span className="text-[var(--success)]" aria-hidden="true">✓</span>
        {t('availableOnRequest')}
      </p>
    </SheetSection>
  )
}
