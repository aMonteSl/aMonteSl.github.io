'use client'

import { motion } from 'framer-motion'
import { fadeInUp } from '@/lib/motion'
import { useTranslations } from '@/i18n'
import { cn } from '@/lib/utils'
import { CURRENT_ROLE_ID } from '@/content/journey'
import { useEntryPhase } from '@/features/journey'

interface ProfileBioProps {
  className?: string
}

/**
 * Editorial profile: a lead statement, the bio set as reading text with a quiet
 * "now" line, and a facts column drawn as a hairline definition list (no cards).
 */
export function ProfileBio({ className }: ProfileBioProps) {
  const t = useTranslations('profile')
  // Copy about the current role switches on its start date (see useEntryPhase)
  const isRoleUpcoming = useEntryPhase(CURRENT_ROLE_ID) === 'upcoming'

  const now = [
    t(isRoleUpcoming ? 'pills.researchUpcoming' : 'pills.research'),
    t('pills.satec'),
    t('pills.vbgroup'),
    t('pills.upm'),
    t('pills.english'),
  ]

  const facts = [
    { label: t('stats.experience'), value: t(isRoleUpcoming ? 'stats.experienceValueUpcoming' : 'stats.experienceValue') },
    { label: t('stats.education'), value: t('stats.educationValue') },
    { label: t('stats.focus'), value: t('stats.focusValue') },
    { label: t('stats.languages'), value: t('stats.languagesValue') },
  ]

  const proof = (['vbgroup', 'codexr', 'english'] as const).map((key) => ({
    label: t(`proof.${key}.label`),
    value: t(`proof.${key}.value`),
  }))

  return (
    <div className={cn('grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(18rem,22rem)] lg:gap-14 xl:gap-20', className)}>
      <motion.div {...fadeInUp(0)} className="min-w-0">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--fg-muted)]/70">
          {t('operatingKicker')} · <span translate="no">{t('name')}</span>
        </p>

        {/* Lead statement */}
        <p className="mt-4 max-w-[46ch] text-[1.25rem] font-medium leading-[1.4] tracking-[-0.015em] text-[var(--fg)] sm:text-[1.4375rem] lg:text-[1.5625rem]">
          {t('role')}
        </p>

        {/* What occupies the profile now, as one line of text */}
        <ul className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-2 text-[13px] text-[var(--fg-muted)]">
          {now.map((item, i) => (
            <li key={item} className="flex items-center gap-3">
              {i > 0 && <span aria-hidden="true" className="h-1 w-1 rotate-45 bg-[var(--accent)]/55" />}
              <span>{item}</span>
            </li>
          ))}
        </ul>

        <div className="mt-10 max-w-[64ch] space-y-5 border-l border-[var(--border)] pl-6 text-[0.9375rem] leading-[1.75] text-[var(--fg-muted)] sm:text-base">
          <p className="text-[var(--fg)]/90">{t('bio1')}</p>
          <p>{t(isRoleUpcoming ? 'bio2Upcoming' : 'bio2')}</p>
          <p>{t('bio3')}</p>
        </div>

        {/* Proof points: three figures split by hairlines */}
        <dl className="mt-10 grid grid-cols-1 border-y border-[var(--border)]/70 sm:grid-cols-3 sm:divide-x sm:divide-[var(--border)]/70">
          {proof.map((item) => (
            <div key={item.label} className="border-b border-[var(--border)]/50 py-4 last:border-b-0 sm:border-b-0 sm:px-5 sm:first:pl-0">
              <dt className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[var(--accent)]/80">{item.label}</dt>
              <dd className="mt-1.5 text-sm font-semibold text-[var(--fg)]">{item.value}</dd>
            </div>
          ))}
        </dl>
      </motion.div>

      <motion.aside {...fadeInUp(0.1)} className="min-w-0 lg:pt-1">
        <div className="border-t border-[var(--accent)]/45 pt-5">
          <p className="text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[var(--accent)]">{t('snapshotTitle')}</p>
          <p className="mt-3 text-[0.9375rem] leading-relaxed text-[var(--fg)]/85">{t('snapshotBody')}</p>
        </div>

        <dl className="mt-8 divide-y divide-[var(--border)]/60 border-t border-[var(--border)]/60">
          {facts.map((fact) => (
            <div key={fact.label} className="py-4">
              <dt className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[var(--fg-muted)]/65">{fact.label}</dt>
              <dd className="mt-1.5 text-sm leading-relaxed text-[var(--fg)]/90">{fact.value}</dd>
            </div>
          ))}
        </dl>
      </motion.aside>
    </div>
  )
}
