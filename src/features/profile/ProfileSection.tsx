'use client'

import { Chapter } from '@/components/ui/sheet'
import { useTranslations } from '@/i18n'
import { CURRENT_ROLE_ID } from '@/content/journey'
import { useEntryPhase } from '@/features/journey'

export function ProfileSection() {
  const t = useTranslations('profile')
  const isRoleUpcoming = useEntryPhase(CURRENT_ROLE_ID) === 'upcoming'

  const stats = [
    { label: t('stats.experience'), value: t(isRoleUpcoming ? 'stats.experienceValueUpcoming' : 'stats.experienceValue') },
    { label: t('stats.education'), value: t('stats.educationValue') },
    { label: t('stats.focus'), value: t('stats.focusValue') },
    { label: t('stats.languages'), value: t('stats.languagesValue') },
    { label: t('stats.mindset'), value: t('stats.mindsetValue') },
  ]

  return (
    <Chapter id="profile" kicker={t('kicker')} title={t('title')} intro={t('subtitle')}>
      <figure data-reveal className="border-l border-[var(--accent)] pl-6 sm:pl-8">
        <blockquote>
          <p className="display text-pretty text-[clamp(1.55rem,2.6vw,2.15rem)] leading-[1.22] text-[var(--fg)]">
            <span className="italic text-[var(--accent)]">“</span>
            {t('snapshotBody')}
            <span className="italic text-[var(--accent)]">”</span>
          </p>
        </blockquote>
        <figcaption className="label mt-4">{t('snapshotTitle')}</figcaption>
      </figure>

      <div data-reveal className="mt-12 max-w-2xl">
        <h3 className="text-lg font-medium leading-snug text-[var(--fg)]">{t('role')}</h3>
        <div className="mt-5 space-y-5 text-pretty text-[0.975rem] leading-[1.75] text-[var(--fg-muted)]">
          <p>{t('bio1')}</p>
          <p>{t(isRoleUpcoming ? 'bio2Upcoming' : 'bio2')}</p>
          <p>{t('bio3')}</p>
        </div>
      </div>

      <dl data-reveal className="mt-12 grid gap-px overflow-hidden rounded-2xl border border-[var(--rule)] bg-[var(--rule)] sm:grid-cols-2">
        {stats.map((stat, index) => (
          <div
            key={stat.label}
            className={`bg-[var(--bg)] p-5 sm:p-6 ${index === stats.length - 1 && stats.length % 2 === 1 ? 'sm:col-span-2' : ''}`}
          >
            <dt className="label">{stat.label}</dt>
            <dd className="mt-2 text-[0.95rem] leading-relaxed text-[var(--fg)]">{stat.value}</dd>
          </div>
        ))}
      </dl>
    </Chapter>
  )
}
