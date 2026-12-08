'use client'

import { Chapter, LevelMeter } from '@/components/ui/sheet'
import { useTranslations } from '@/i18n'
import { SKILLS, SKILL_CATEGORIES } from '@/content/skills'
import { PROFICIENCY_LEVELS, PROFICIENCY_SCORE, getCategoryProficiency, sortByProficiency } from './proficiency'

/**
 * One card per group: title, overall level and the technologies as tags with a
 * small level meter. Each card expands into the group's notes.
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
    <Chapter id="skills" kicker={t('kicker')} title={t('title')} intro={t('subtitle')} aside={legend}>
      <ul className="grid gap-4 md:grid-cols-2">
        {SKILL_CATEGORIES.map((category) => {
          const level = getCategoryProficiency(category.skills)
          const skills = sortByProficiency(category.skills)

          return (
            <li key={category.id} data-reveal className="flex flex-col rounded-2xl border border-[var(--rule)] bg-[var(--card)] p-5 sm:p-6">
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="display text-[1.7rem] text-[var(--fg)]">{t(category.titleKey)}</h3>
                <span className="shrink-0 text-xs text-[var(--fg-soft)]">{t('count', { count: category.skills.length })}</span>
              </div>
              {category.descriptionKey && (
                <p className="mt-2 text-sm leading-relaxed text-[var(--fg-soft)]">{t(category.descriptionKey)}</p>
              )}

              <ul className="mt-5 flex flex-wrap gap-2">
                {skills.map((skillId) => {
                  const skill = SKILLS[skillId]
                  return (
                    <li
                      key={skillId}
                      className="inline-flex items-center gap-2 rounded-full border border-[var(--rule)] px-3 py-1 text-[0.85rem] text-[var(--fg)]"
                      title={t(skill.summaryKey)}
                    >
                      {t(skill.labelKey)}
                      <LevelMeter value={PROFICIENCY_SCORE[skill.proficiency]} label={t(`proficiency.${skill.proficiency}`)} />
                    </li>
                  )
                })}
              </ul>

              <details className="group mt-auto pt-5">
                <summary className="inline-flex min-h-10 cursor-pointer list-none items-center gap-2 text-sm font-medium text-[var(--accent)] hover:text-[var(--fg)] [&::-webkit-details-marker]:hidden">
                  <span aria-hidden="true" className="inline-block transition-transform group-open:rotate-45">+</span>
                  {t('actions.viewDetails')}
                  <span className="sr-only">: {t(category.titleKey)} ({t(`proficiency.${level}`)})</span>
                </summary>
                <div className="mt-2 space-y-3 border-l border-[var(--copper)] pl-4 text-sm leading-relaxed text-[var(--fg-muted)]">
                  <p>{t(`categoryDetails.${category.id}.summary`)}</p>
                  <p>{t(`categoryDetails.${category.id}.h1`)}</p>
                  <p>{t(`categoryDetails.${category.id}.h2`)}</p>
                </div>
              </details>
            </li>
          )
        })}
      </ul>
    </Chapter>
  )
}
