'use client'

import { useTranslations } from 'next-intl'
import { CheckIcon, SectionHeader, SectionShell, SparkIcon } from '@/components/ui'
import { revealOnScroll, revealPart } from '@/lib/motion'
import { RECOMMENDATIONS, type Recommendation } from '@/content/testimonials'
import { cn } from '@/lib/utils'

const FIRST_IDS: Recommendation['id'][] = ['david-moreno', 'satec-luis']

const typeTone = {
  professional: 'border-emerald-300/25 bg-emerald-300/8 text-emerald-200',
  academic: 'border-sky-300/25 bg-sky-300/8 text-sky-200',
  formal: 'border-[var(--accent)]/25 bg-[var(--accent)]/8 text-[var(--accent)]',
} as const

function RecommendationPanel({ recommendation }: { recommendation: Recommendation }) {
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
      <div className="flex min-h-10 flex-wrap items-start justify-between gap-3">
        <span {...revealPart('fade', 1)} className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--accent)]/25 bg-[var(--accent)]/10 text-[var(--accent)]">
          <SparkIcon className="h-5 w-5" />
        </span>
        <span
          {...revealPart('fade', 2)}
          className={cn(
            'rounded-full border px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.12em]',
            typeTone[recommendation.type]
          )}
        >
          {t(`types.${recommendation.type}`)}
        </span>
      </div>

      <p
        {...revealPart('fade', 3)}
        className="text-pretty font-medium leading-[1.35] tracking-[-0.015em] text-[var(--fg)] text-[clamp(1.2rem,min(3.6cqw,4.2svh),3.25rem)]"
      >
        {t(recommendation.summaryKey)}
      </p>

      <div className="grid gap-6 border-t border-[var(--border)]/60 pt-6 lg:grid-cols-2 lg:items-end">
        <div {...revealPart('fade', 2)}>
          <h3 className="text-balance text-2xl font-semibold leading-tight tracking-tight text-[var(--fg)] lg:text-3xl">
            {recommendation.name}
          </h3>
          <p className="mt-2 text-sm font-medium text-[var(--accent)]/85 sm:text-base">
            {t(recommendation.roleKey)}
          </p>
          <p className="mt-1 text-xs text-[var(--fg-muted)] sm:text-sm">
            {recommendation.organization} · {recommendation.date}
          </p>
        </div>

        <div {...revealPart('fade', 4)}>
          <div className="mb-4 flex flex-wrap content-start gap-2">
            {recommendation.strengthKeys.map((strengthKey) => (
              <span
                key={strengthKey}
                className="rounded-full border border-[var(--border)]/70 bg-black/18 px-2.5 py-1 text-[11px] font-medium text-[var(--fg-muted)]"
              >
                {t(strengthKey)}
              </span>
            ))}
          </div>
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--fg-muted)]">
            {t(recommendation.relationshipKey)}
          </p>
          <div className="flex items-center gap-2 text-xs text-[var(--fg)]/68">
            <CheckIcon className="h-4 w-4 shrink-0 text-emerald-300" />
            <span>{t('availableOnRequest')}</span>
          </div>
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
      <div className="absolute inset-0 -z-10 pointer-events-none">
        <div className="absolute bottom-0 right-0 h-80 w-80 rounded-full bg-[var(--accent)]/5 blur-3xl" />
      </div>

      <SectionHeader kicker={t('kicker')} title={t('title')} subtitle={t('subtitle')} align="left" size="display" className="max-sm:px-gutter md:mb-14" />

      <div className="grid grid-cols-1 gap-4 lg:gap-6">
        {ORDERED.map((recommendation) => (
          <RecommendationPanel key={recommendation.id} recommendation={recommendation} />
        ))}
      </div>
    </SectionShell>
  )
}
