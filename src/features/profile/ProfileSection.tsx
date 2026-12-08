'use client'

import { SheetSection } from '@/components/ui/sheet'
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

  const pills = [
    t(isRoleUpcoming ? 'pills.researchUpcoming' : 'pills.research'),
    t('pills.satec'),
    t('pills.vbgroup'),
    t('pills.upm'),
    t('pills.english'),
  ]

  return (
    <SheetSection id="profile" index="01" kicker={t('kicker')} title={t('title')} intro={t('subtitle')}>
      <div className="grid grid-cols-12 gap-x-4 gap-y-12 sm:gap-x-6">
        {/* Pull quote */}
        <blockquote data-reveal className="col-span-12 lg:col-span-5">
          <span className="display block text-[5rem] leading-[0.6] text-[var(--accent)]" aria-hidden="true">“</span>
          <p className="display mt-2 text-balance text-[clamp(1.75rem,3.2vw,2.75rem)] leading-[1.08] text-[var(--fg)]">
            {t('snapshotBody')}
          </p>
          <footer className="label mt-6">— {t('snapshotTitle')}</footer>
        </blockquote>

        <div data-reveal className="col-span-12 lg:col-span-6 lg:col-start-7">
          <h3 className="text-lg font-medium leading-snug text-[var(--accent)] sm:text-xl">{t('role')}</h3>
          <div className="mt-6 space-y-5 text-pretty text-[0.975rem] leading-relaxed text-[var(--fg-muted)]">
            <p>{t('bio1')}</p>
            <p>{t(isRoleUpcoming ? 'bio2Upcoming' : 'bio2')}</p>
            <p>{t('bio3')}</p>
          </div>
          <ul className="mt-8 flex flex-wrap gap-x-3 gap-y-2 font-mono text-[0.7rem] uppercase tracking-[0.06em] text-[var(--fg-soft)]">
            {pills.map((pill, index) => (
              <li key={pill} className="flex items-center gap-3">
                {index > 0 && <span className="text-[var(--copper)]" aria-hidden="true">/</span>}
                {pill}
              </li>
            ))}
          </ul>
        </div>

        {/* Datasheet rows */}
        <dl data-reveal className="col-span-12 border-t border-[var(--rule-strong)]">
          {stats.map((stat, index) => (
            <div key={stat.label} className="grid grid-cols-12 gap-x-4 border-b border-[var(--rule)] py-4 sm:gap-x-6 sm:py-5">
              <dt className="label col-span-12 mb-1 sm:col-span-4 sm:mb-0 lg:col-span-3">
                <span className="text-[var(--fg-faint)]">{String(index + 1).padStart(2, '0')} </span>
                {stat.label}
              </dt>
              <dd className="col-span-12 text-[0.975rem] leading-snug text-[var(--fg)] sm:col-span-8 lg:col-span-9 lg:text-lg">
                {stat.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </SheetSection>
  )
}
