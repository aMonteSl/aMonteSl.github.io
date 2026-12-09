'use client'

import { useTranslations } from 'next-intl'
import { motion } from 'framer-motion'
import { CheckIcon, SectionHeader, SectionShell } from '@/components/ui'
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

  // A letter, not a widget: quote first, then the signature, then the facts
  return (
    <motion.figure
      className={cn(
        'group relative flex h-full flex-col border-t pt-7 transition-colors duration-500',
        featured ? 'border-[var(--accent)]/50' : 'border-[var(--border)]'
      )}
      {...fadeInUp(delay)}
    >
      <span
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute -top-px left-0 h-px w-0 bg-[var(--accent)] transition-[width] duration-700 ease-[var(--ease)] group-hover:w-full'
        )}
      />
      <p className={cn('text-[10.5px] font-semibold uppercase tracking-[0.2em]', typeTone[recommendation.type])}>
        {t(`types.${recommendation.type}`)}
      </p>

      <blockquote className="relative mt-5">
        <svg aria-hidden="true" viewBox="0 0 32 24" className="mb-4 h-5 w-auto text-[var(--accent)]/45" fill="currentColor">
          <path d="M0 24V14.4C0 6.6 4.2 1.8 12.6 0l1.4 3.2C9.4 4.6 7.2 7.4 7 11.6h6.2V24H0Zm18 0V14.4C18 6.6 22.2 1.8 30.6 0L32 3.2c-4.6 1.4-6.8 4.2-7 8.4h6.2V24H18Z" />
        </svg>
        <p className={cn(
          'relative leading-relaxed text-[var(--fg)]/88',
          featured ? 'text-base lg:text-[1.0625rem] lg:leading-[1.7]' : 'text-[0.9375rem]'
        )}>
          {t(recommendation.summaryKey)}
        </p>
      </blockquote>

      <figcaption className="mt-7 flex items-center gap-4">
        <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--border)] text-[13px] font-semibold tracking-[0.04em] text-[var(--accent)]">
          {recommendation.name.split(' ').filter((part) => /^\p{Lu}/u.test(part)).slice(0, 2).map((part) => part[0]).join('')}
        </span>
        <span className="min-w-0">
          <span className={cn('block font-semibold leading-tight tracking-[-0.01em] text-[var(--fg)]', featured ? 'text-lg' : 'text-base')}>
            {recommendation.name}
          </span>
          <span className="mt-1 block text-[13px] text-[var(--fg-muted)]">
            {t(recommendation.roleKey)} · {recommendation.organization} · <time>{recommendation.date}</time>
          </span>
        </span>
      </figcaption>

      <div className="mt-auto pt-7">
        {/* Strengths read as one line of text, separated by thin diamonds */}
        <ul className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-[var(--fg-muted)]/85">
          {recommendation.strengthKeys.map((strengthKey, i) => (
            <li key={strengthKey} className="flex items-center gap-2.5">
              {i > 0 && <span aria-hidden="true" className="h-1 w-1 rotate-45 bg-[var(--accent)]/50" />}
              {t(strengthKey)}
            </li>
          ))}
        </ul>
        <div className="mt-4 space-y-1 border-t border-[var(--border)]/50 pt-4 text-xs text-[var(--fg-muted)]/70">
          <p>{t(recommendation.relationshipKey)}</p>
          <p className="flex items-center gap-2">
            <CheckIcon className="h-3.5 w-3.5 shrink-0 text-[var(--success)]" />
            {t('availableOnRequest')}
          </p>
        </div>
      </div>
    </motion.figure>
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
      <motion.div className="mb-10 md:mb-14" {...fadeInUp()}>
        <SectionHeader kicker={t('kicker')} title={t('title')} subtitle={t('subtitle')} align="left" />
      </motion.div>

      <div className="mx-auto max-w-6xl">
        <div className="grid grid-cols-1 gap-16">
          <div className="grid grid-cols-1 gap-12 md:grid-cols-2 md:gap-10 lg:gap-14">
            {featuredRecommendations.map((recommendation, index) => (
              <RecommendationCard key={recommendation.id} recommendation={recommendation} featured delay={index * 0.08} />
            ))}
          </div>

          <div className="grid grid-cols-1 gap-12 md:grid-cols-2 md:gap-10 lg:gap-14">
            {secondaryRecommendations.map((recommendation, index) => (
              <RecommendationCard key={recommendation.id} recommendation={recommendation} delay={index * 0.08} />
            ))}
          </div>
        </div>
      </div>
    </SectionShell>
  )
}
