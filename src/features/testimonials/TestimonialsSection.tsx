'use client'

import { useTranslations } from 'next-intl'
import { MetaLine, SectionHeader, SectionShell } from '@/components/ui'
import { revealOnScroll, revealPart } from '@/lib/motion'
import { RECOMMENDATIONS, type Recommendation } from '@/content/testimonials'
import { useLocale } from '@/i18n'
import { formatMonth } from '@/lib/formatMonth'
import { cn } from '@/lib/utils'

const FIRST_IDS: Recommendation['id'][] = ['david-moreno', 'satec-luis']

function RecommendationPanel({ recommendation }: { recommendation: Recommendation }) {
  const { locale } = useLocale()
  const t = useTranslations('testimonials')

  return (
    <article
      className={cn(
        // Opaque: from lg each panel stays in place while the next one slides over it (`.stacked-panel`)
        'stacked-panel @container relative flex flex-col justify-between gap-8 overflow-hidden rounded-2xl border border-[var(--border)]/75 bg-[color-mix(in_srgb,var(--surface)_70%,var(--bg))] p-5 shadow-[0_-20px_70px_rgba(0,0,0,0.35)]',
        'transition-[border-color] duration-200 hover:border-[var(--accent)]/35',
        'max-sm:rounded-none max-sm:border-x-0 max-sm:py-10 sm:min-h-[62svh] sm:p-8 lg:min-h-[calc(100svh-3rem)] lg:p-10'
      )}
      {...revealOnScroll()}
      data-reveal-sheen
    >
      <p {...revealPart('fade', 1)} className="text-sm font-medium text-[var(--accent)] sm:text-base">
        {t(`types.${recommendation.type}`)}
      </p>

      <p
        {...revealPart('fade', 3)}
        className="text-pretty font-medium leading-[1.35] tracking-[-0.015em] text-[var(--fg)] text-[clamp(1.2rem,min(3.6cqw,4.2svh),3.25rem)]"
      >
        {t(recommendation.summaryKey)}
      </p>

      <div className="grid gap-6 border-t border-[var(--border)]/60 pt-6 lg:grid-cols-2 lg:items-end">
        <div {...revealPart('fade', 2)}>
          <h3 className="text-balance text-2xl font-semibold leading-tight tracking-tight text-[var(--fg)] lg:text-3xl">
            <bdi>{recommendation.name}</bdi>
          </h3>
          <p className="mt-2 text-sm font-medium text-[var(--accent)]/85 sm:text-base">
            {t(recommendation.roleKey)}
          </p>
          <p className="mt-1 text-xs text-[var(--fg-muted)] sm:text-sm">
            {recommendation.organization} · {formatMonth(recommendation.date, locale)}
          </p>
        </div>

        <div {...revealPart('fade', 4)}>
          <MetaLine className="mb-3">
            {recommendation.strengthKeys.map((strengthKey) => (
              <span key={strengthKey}>{t(strengthKey)}</span>
            ))}
          </MetaLine>
          <p className="text-sm text-[var(--fg)]">{t(recommendation.relationshipKey)}</p>
          <p className="mt-1 text-sm text-[var(--fg-soft)]">{t('availableOnRequest')}</p>
        </div>
      </div>
    </article>
  )
}

/** The academic supervisor and the most recent employer go first */
const ORDERED = [
  ...FIRST_IDS.flatMap((id) => RECOMMENDATIONS.filter((recommendation) => recommendation.id === id)),
  ...RECOMMENDATIONS.filter((recommendation) => !FIRST_IDS.includes(recommendation.id)),
]

export function TestimonialsSection() {
  const t = useTranslations('testimonials')

  return (
    <SectionShell id="testimonials" size="full" innerClassName="max-sm:px-0" tone="default">
      <SectionHeader kicker={t('kicker')} title={t('title')} subtitle={t('subtitle')} align="left" size="display" className="max-sm:px-gutter md:mb-14" />

      <div className="grid grid-cols-1 gap-4 lg:gap-6">
        {ORDERED.map((recommendation) => (
          <RecommendationPanel key={recommendation.id} recommendation={recommendation} />
        ))}
      </div>
    </SectionShell>
  )
}
