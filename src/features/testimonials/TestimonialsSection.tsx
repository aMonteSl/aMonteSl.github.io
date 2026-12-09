'use client'

import { useTranslations } from 'next-intl'
import { motion } from 'framer-motion'
import { CheckIcon, SectionHeader, SectionShell, SparkIcon } from '@/components/ui'
import { fadeInUp } from '@/lib/motion'
import { RECOMMENDATIONS, type Recommendation } from '@/content/testimonials'
import { cn } from '@/lib/utils'

/** Letters shown at full size: the academic supervisor and the current internship. */
const FEATURED_IDS: Recommendation['id'][] = ['david-moreno', 'satec-luis']

// The letter type is a quiet caption; all three share the palette
const typeTone = {
  professional: 'text-[var(--accent)]',
  academic: 'text-[var(--accent)]',
  formal: 'text-[var(--accent)]',
} as const

function RecommendationCard({
  recommendation,
  featured = false,
  delay = 0,
}: {
  recommendation: Recommendation
  featured?: boolean
  /** Entrance delay (s), staggers the cards of a row */
  delay?: number
}) {
  const t = useTranslations('testimonials')

  return (
    <motion.article
      className={cn(
        'relative flex h-full flex-col overflow-hidden rounded-2xl border border-[var(--border)]/75 bg-[var(--card)]/58 p-5 shadow-[inset_0_1px_0_rgba(239,210,188,0.05),0_20px_70px_rgba(0,0,0,0.18)]',
        'transition-[border-color,background-color] duration-300 ease-[var(--ease)] hover:border-[var(--accent)]/35 hover:bg-[var(--card)]/70',
        featured && 'md:p-6 lg:min-h-[21rem]'
      )}
      {...fadeInUp(delay)}
    >
      <div className="mb-5 flex min-h-10 flex-wrap items-start justify-between gap-3">
        <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--accent)]/25 bg-[var(--accent)]/10 text-[var(--accent)]">
          <SparkIcon className="h-5 w-5" />
        </span>
        <span
          className={cn(
            'pt-1 text-[11px] font-semibold uppercase tracking-[0.16em]',
            typeTone[recommendation.type]
          )}
        >
          {t(`types.${recommendation.type}`)}
        </span>
      </div>

      <div className={cn('mb-4', !featured && 'lg:min-h-[4.65rem]')}>
        <h3 className={cn('font-semibold leading-tight tracking-[-0.015em] text-[var(--fg)]', featured ? 'text-2xl' : 'text-lg')}>
          {recommendation.name}
        </h3>
        <p className="mt-1 text-sm font-medium text-[var(--accent)]/85">
          {t(recommendation.roleKey)}
        </p>
        <p className="mt-1 text-xs text-[var(--fg-muted)]">
          {recommendation.organization} · {recommendation.date}
        </p>
      </div>

      <p className={cn(
        'mb-5 border-l border-[var(--accent)]/30 pl-4 text-sm leading-relaxed text-[var(--fg)]/80',
        featured ? 'max-w-4xl md:text-base' : 'lg:min-h-[8.75rem]'
      )}>
        {t(recommendation.summaryKey)}
      </p>

      {/* Strengths read as one line of text, separated by thin dots */}
      <ul className={cn('mb-5 flex flex-wrap content-start items-center gap-x-2.5 gap-y-1 text-xs font-medium text-[var(--fg-muted)]', !featured && 'lg:min-h-[3.1rem]')}>
        {recommendation.strengthKeys.map((strengthKey, i) => (
          <li key={strengthKey} className="flex items-center gap-2.5">
            {i > 0 && <span aria-hidden="true" className="h-1 w-1 rounded-full bg-[var(--accent)]/45" />}
            {t(strengthKey)}
          </li>
        ))}
      </ul>

      <div className="mt-auto border-t border-[var(--border)]/45 pt-4">
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--fg-muted)]">
          {t(recommendation.relationshipKey)}
        </p>
        <div className="flex items-center gap-2 text-xs text-[var(--fg)]/68">
          <CheckIcon className="h-4 w-4 shrink-0 text-emerald-300" />
          <span>{t('availableOnRequest')}</span>
        </div>
      </div>
    </motion.article>
  )
}

export function TestimonialsSection() {
  const t = useTranslations('testimonials')
  const featuredRecommendations = FEATURED_IDS.map((id) =>
    RECOMMENDATIONS.find((recommendation) => recommendation.id === id),
  ).filter((recommendation): recommendation is Recommendation => Boolean(recommendation))
  const secondaryRecommendations = RECOMMENDATIONS.filter(
    (recommendation) => !FEATURED_IDS.includes(recommendation.id),
  )

  return (
    <SectionShell id="testimonials" tone="default">
      <div className="absolute inset-0 -z-10 pointer-events-none">
        <div className="absolute bottom-0 right-0 h-80 w-80 rounded-full bg-[var(--accent)]/5 blur-3xl" />
      </div>

      <motion.div className="mb-10 md:mb-14" {...fadeInUp()}>
        <SectionHeader kicker={t('kicker')} title={t('title')} subtitle={t('subtitle')} align="left" />
      </motion.div>

      <div className="mx-auto max-w-6xl">
        <div className="grid grid-cols-1 gap-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {featuredRecommendations.map((recommendation, index) => (
              <RecommendationCard key={recommendation.id} recommendation={recommendation} featured delay={index * 0.08} />
            ))}
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {secondaryRecommendations.map((recommendation, index) => (
              <RecommendationCard key={recommendation.id} recommendation={recommendation} delay={index * 0.08} />
            ))}
          </div>
        </div>
      </div>
    </SectionShell>
  )
}
