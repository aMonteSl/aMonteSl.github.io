'use client'

import { revealOnScroll } from '@/lib/motion'
import { useTranslations } from '@/i18n'
import { Kicker, LitStatement, MetricTile, StatusPill, Surface } from '@/components/ui'
import { CURRENT_ROLE_ID } from '@/content/journey'
import { useEntryPhase } from '@/features/journey'

interface ProfileBioProps {
  className?: string
}

export function ProfileBio({ className }: ProfileBioProps) {
  const t = useTranslations('profile')
  // Copy about the current role switches on its start date (see useEntryPhase)
  const isRoleUpcoming = useEntryPhase(CURRENT_ROLE_ID) === 'upcoming'

  const pills = [
    { label: t(isRoleUpcoming ? 'pills.researchUpcoming' : 'pills.research'), tone: 'success' as const },
    { label: t('pills.satec'), tone: 'accent' as const },
    { label: t('pills.vbgroup'), tone: 'accent' as const },
    { label: t('pills.upm'), tone: 'xr' as const },
    { label: t('pills.english'), tone: 'success' as const },
  ]

  const stats = [
    { label: t('stats.experience'), value: t(isRoleUpcoming ? 'stats.experienceValueUpcoming' : 'stats.experienceValue') },
    { label: t('stats.education'), value: t('stats.educationValue') },
    { label: t('stats.focus'), value: t('stats.focusValue') },
    { label: t('stats.languages'), value: t('stats.languagesValue') },
  ]

  const proofs = ['vbgroup', 'codexr', 'english'] as const

  return (
    <div className={className}>
      <div className="@container flex min-h-[70svh] flex-col justify-center gap-6 py-10 sm:min-h-[80svh]">
        <Kicker>{t('snapshotTitle')}</Kicker>
        <LitStatement className="text-[clamp(1.75rem,4.9cqw,5rem)]">{t('snapshotBody')}</LitStatement>
      </div>

      <div className="grid gap-8 lg:grid-cols-2 lg:gap-14">
        <div {...revealOnScroll(0)} className="min-w-0">
          <Kicker>{t('operatingKicker')}</Kicker>
          <h3 className="mt-4 text-balance text-3xl font-semibold leading-tight tracking-tight text-[var(--fg)] sm:text-4xl lg:text-5xl" translate="no">
            {t('name')}
          </h3>
          <p className="mt-4 text-base font-medium leading-relaxed text-[var(--accent)] sm:text-lg">
            {t('role')}
          </p>

          <div className="mt-6 flex flex-wrap gap-2">
            {pills.map((pill) => (
              <StatusPill key={pill.label} tone={pill.tone}>
                {pill.label}
              </StatusPill>
            ))}
          </div>
        </div>

        <div {...revealOnScroll(0.1)} className="min-w-0 space-y-5 text-sm leading-relaxed text-[var(--fg-muted)] sm:text-base">
          <p>{t('bio1')}</p>
          <p>{t(isRoleUpcoming ? 'bio2Upcoming' : 'bio2')}</p>
          <p>{t('bio3')}</p>
        </div>
      </div>

      <div {...revealOnScroll(0)} className="mt-12 grid gap-3 sm:grid-cols-3 lg:mt-16">
        {proofs.map((proof) => (
          <Surface key={proof} variant="flat" className="p-5 lg:p-6">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--fg-muted)]/58">{t(`proof.${proof}.label`)}</p>
            <p className="mt-3 text-xl font-semibold leading-tight text-[var(--fg)] lg:text-2xl">{t(`proof.${proof}.value`)}</p>
          </Surface>
        ))}
      </div>

      <div {...revealOnScroll(0.1)} className="mt-3 grid gap-3 sm:grid-cols-2 2xl:grid-cols-4">
        {stats.map((stat) => (
          <MetricTile key={stat.label} label={stat.label} value={stat.value} className="lg:p-6" />
        ))}
      </div>
    </div>
  )
}
