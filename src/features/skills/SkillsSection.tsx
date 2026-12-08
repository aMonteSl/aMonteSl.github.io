'use client'

import { LevelMeter, SheetSection } from '@/components/ui/sheet'
import { useTranslations } from '@/i18n'
import { SKILLS, SKILL_CATEGORIES } from '@/content/skills'
import { PROFICIENCY_LEVELS, PROFICIENCY_SCORE, getCategoryProficiency, sortByProficiency } from './proficiency'

/**
 * Capability matrix: one ruled row per group, technologies set inline with a
 * three-step level meter. Each row expands into the group's notes.
 */
export function SkillsSection() {
  const t = useTranslations('skills')

  const legend = (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-2" aria-label={t('legend.label')}>
      <span className="label">{t('legend.label')}</span>
      {PROFICIENCY_LEVELS.map((level) => (
        <span key={level} className="flex items-center gap-2 text-xs text-[var(--fg-muted)]">
          <LevelMeter value={PROFICIENCY_SCORE[level]} label={t(`proficiency.${level}`)} />
          {t(`proficiency.${level}`)}
        </span>
      ))}
    </div>
  )

  return (
    <SheetSection id="skills" index="03" kicker={t('kicker')} title={t('title')} intro={t('subtitle')} aside={legend}>
      <ol className="border-t border-[var(--rule-strong)]">
        {SKILL_CATEGORIES.map((category, index) => {
          const level = getCategoryProficiency(category.skills)
          const skills = sortByProficiency(category.skills)

          return (
            <li key={category.id} data-reveal className="border-b border-[var(--rule)]">
              <div className="grid grid-cols-12 gap-x-4 gap-y-5 py-7 sm:gap-x-6 sm:py-8">
                <div className="col-span-12 lg:col-span-4">
                  <div className="flex items-baseline gap-4">
                    <span className="font-mono text-xs text-[var(--fg-faint)]">{String(index + 1).padStart(2, '0')}</span>
                    <h3 className="display text-[clamp(1.9rem,3vw,2.6rem)] text-[var(--fg)]">{t(category.titleKey)}</h3>
                  </div>
                  {category.descriptionKey && (
                    <p className="mt-3 max-w-sm pl-8 text-sm leading-relaxed text-[var(--fg-soft)]">{t(category.descriptionKey)}</p>
                  )}
                  <p className="label mt-4 flex items-center gap-3 pl-8">
                    <LevelMeter value={PROFICIENCY_SCORE[level]} label={t(`proficiency.${level}`)} />
                    {t(`proficiency.${level}`)} · {t('count', { count: category.skills.length })}
                  </p>
                </div>

                <div className="col-span-12 lg:col-span-8">
                  <ul className="flex flex-wrap gap-x-7 gap-y-3 pl-8 lg:pl-0 lg:pt-3">
                    {skills.map((skillId) => {
                      const skill = SKILLS[skillId]
                      return (
                        <li key={skillId} className="flex items-baseline gap-2" title={t(skill.summaryKey)}>
                          <LevelMeter value={PROFICIENCY_SCORE[skill.proficiency]} label={t(`proficiency.${skill.proficiency}`)} />
                          <span className="text-[1.05rem] text-[var(--fg)] sm:text-lg">{t(skill.labelKey)}</span>
                        </li>
                      )
                    })}
                  </ul>

                  <details className="group mt-6 pl-8 lg:pl-0">
                    <summary className="label inline-flex min-h-11 cursor-pointer list-none items-center gap-2 text-[var(--accent)] hover:text-[var(--fg)] [&::-webkit-details-marker]:hidden">
                      <span aria-hidden="true" className="inline-block transition-transform group-open:rotate-45">+</span>
                      {t('actions.viewDetails')}
                    </summary>
                    <div className="mt-2 grid gap-3 border-l border-[var(--copper)] pl-5 text-sm leading-relaxed text-[var(--fg-muted)] md:grid-cols-3 md:gap-6">
                      <p>{t(`categoryDetails.${category.id}.summary`)}</p>
                      <p>{t(`categoryDetails.${category.id}.h1`)}</p>
                      <p>{t(`categoryDetails.${category.id}.h2`)}</p>
                    </div>
                  </details>
                </div>
              </div>
            </li>
          )
        })}
      </ol>
    </SheetSection>
  )
}
