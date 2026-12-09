'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { SKILLS, SKILL_CATEGORIES, type CategoryId, type SkillId } from '@/content/skills'
import { useTranslations } from '@/i18n'
import { fadeInUp } from '@/lib/motion'
import { cn } from '@/lib/utils'
import { getSkillIcon } from '../skillIconMap'
import { getCategoryProficiency, getProficiencyTone } from '../proficiency'
import { SkillLevelBadge } from './SkillLevelBadge'
import { CategoryDetailModal } from './CategoryDetailModal'
import { SkillDetailModal } from './SkillDetailModal'

const ORDER: CategoryId[] = ['languages', 'frontend', 'backend', 'xrRobotics', 'databasesCloud', 'tools', 'methodologies', 'other']

/**
 * Skills as an index: one hairline row per category, its name and level on the left
 * and the technologies as a flowing list of words on the right (each opens its detail).
 */
export function SkillsIndex() {
  const t = useTranslations('skills')
  const [selectedSkill, setSelectedSkill] = useState<SkillId | null>(null)
  const [selectedCategory, setSelectedCategory] = useState<CategoryId | null>(null)

  const categories = ORDER.map((id) => SKILL_CATEGORIES.find((category) => category.id === id)).filter(
    (category): category is (typeof SKILL_CATEGORIES)[number] => Boolean(category),
  )

  return (
    <>
      <ol className="border-t border-[var(--accent)]/40">
        {categories.map((category, index) => {
          const level = getCategoryProficiency(category.skills)
          return (
            <motion.li
              key={category.id}
              {...fadeInUp(Math.min(index, 4) * 0.04)}
              className="group/row grid grid-cols-1 gap-x-10 gap-y-5 border-b border-[var(--border)]/60 py-7 lg:grid-cols-[17rem_minmax(0,1fr)]"
            >
              <div className="min-w-0">
                <button
                  type="button"
                  onClick={() => setSelectedCategory(category.id)}
                  aria-label={`${t(category.titleKey)}: ${t('actions.viewCategory')}`}
                  className="group/cat flex items-baseline gap-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]/60"
                >
                  <span className="w-5 shrink-0 text-[11px] font-semibold tabular-nums text-[var(--fg-muted)]/45">{String(index + 1).padStart(2, '0')}</span>
                  <span className="text-lg font-semibold tracking-[-0.015em] text-[var(--fg)] transition-colors duration-300 group-hover/cat:text-[var(--accent)]">
                    {t(category.titleKey)}
                  </span>
                </button>
                {category.descriptionKey && (
                  <p className="mt-1.5 pl-8 text-[13px] leading-relaxed text-[var(--fg-muted)]/75">{t(category.descriptionKey)}</p>
                )}
                <p className="mt-3 flex items-center gap-3 pl-8">
                  <SkillLevelBadge level={level} label={t(`proficiency.${level}`)} />
                  <span aria-hidden="true" className="h-2.5 w-px bg-[var(--border)]" />
                  <span className="text-[11px] tabular-nums text-[var(--fg-muted)]/55">{category.skills.length}</span>
                </p>
              </div>

              <ul className="-ml-2.5 flex flex-wrap content-start items-center gap-x-1 gap-y-1 pl-8 lg:pl-0 lg:pt-0.5">
                {category.skills.map((skillId) => {
                  const skill = SKILLS[skillId]
                  const Icon = getSkillIcon(skill.iconKey)
                  const tone = getProficiencyTone(skill.proficiency)
                  const label = t(skill.labelKey)
                  return (
                    <li key={skillId}>
                      <button
                        type="button"
                        onClick={() => setSelectedSkill(skillId)}
                        aria-label={`${label}: ${t('actions.viewDetails')}`}
                        className="group/skill relative inline-flex min-h-10 items-center gap-2 rounded-lg px-2.5 text-sm text-[var(--fg)]/85 transition-colors duration-200 hover:bg-[var(--fg)]/[0.04] hover:text-[var(--fg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]/60 pointer-coarse:min-h-11"
                      >
                        <Icon aria-hidden="true" className="h-4 w-4 shrink-0 text-[var(--fg-muted)]/70 transition-colors duration-200 group-hover/skill:text-[var(--accent)]" />
                        <span translate="no">{label}</span>
                        {/* Level as a short underline in its colour (legend above); it runs the full width on hover */}
                        <span aria-hidden="true" className={cn('absolute bottom-1.5 left-[2.125rem] h-px w-3 opacity-80 transition-[width] duration-300 ease-[var(--ease)] group-hover/skill:w-[calc(100%-2.75rem)]', tone.dot)} />
                      </button>
                    </li>
                  )
                })}
              </ul>
            </motion.li>
          )
        })}
      </ol>

      <SkillDetailModal skillId={selectedSkill} onClose={() => setSelectedSkill(null)} />
      <CategoryDetailModal categoryId={selectedCategory} onClose={() => setSelectedCategory(null)} />
    </>
  )
}
