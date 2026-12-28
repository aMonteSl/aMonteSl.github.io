'use client'

import { revealOnScroll } from '@/lib/motion'
import { useTranslations } from '@/i18n'
import { Kicker, LitStatement } from '@/components/ui'
import { CURRENT_ROLE_ID } from '@/content/journey'
import { useEntryPhase } from '@/features/journey'

interface ProfileBioProps {
  className?: string
}

export function ProfileBio({ className }: ProfileBioProps) {
  const t = useTranslations('profile')
  // Copy about the current role switches on its start date (see useEntryPhase)
  const isRoleUpcoming = useEntryPhase(CURRENT_ROLE_ID) === 'upcoming'

  const credentials = [
    t(isRoleUpcoming ? 'pills.researchUpcoming' : 'pills.research'),
    t('pills.satec'),
    t('pills.vbgroup'),
    t('pills.upm'),
    t('pills.english'),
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

          <ul className="mt-6 divide-y divide-[var(--copper)]/25 border-y border-[var(--copper)]/25 text-sm font-medium text-[var(--fg)] sm:text-base">
            {credentials.map((credential) => (
              <li key={credential} className="py-2.5">{credential}</li>
            ))}
          </ul>
        </div>

        <div {...revealOnScroll(0.1)} className="min-w-0 space-y-5 text-sm leading-relaxed text-[var(--fg-muted)] sm:text-base">
          <p>{t('bio1')}</p>
          <p>{t(isRoleUpcoming ? 'bio2Upcoming' : 'bio2')}</p>
          <p>{t('bio3')}</p>
        </div>
      </div>

      <div {...revealOnScroll(0)} className="mt-12 grid gap-x-8 gap-y-6 sm:grid-cols-3 lg:mt-16 lg:gap-x-12">
        {proofs.map((proof) => (
          <div key={proof} className="border-t border-[var(--copper)]/40 pt-4">
            <p className="text-sm text-[var(--fg-soft)]">{t(`proof.${proof}.label`)}</p>
            <p className="mt-1.5 text-xl font-semibold leading-tight text-[var(--fg)] lg:text-3xl lg:tracking-tight">{t(`proof.${proof}.value`)}</p>
          </div>
        ))}
      </div>

      <dl {...revealOnScroll(0.1)} className="mt-10 divide-y divide-[var(--copper)]/25 border-y border-[var(--copper)]/25 lg:mt-14">
        {stats.map((stat) => (
          <div key={stat.label} className="gap-x-8 py-4 sm:grid sm:grid-cols-[minmax(0,1fr)_minmax(0,3fr)] sm:items-baseline">
            <dt className="text-sm text-[var(--fg-soft)]">{stat.label}</dt>
            <dd className="mt-1 text-base font-medium text-[var(--fg)] sm:mt-0">{stat.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
