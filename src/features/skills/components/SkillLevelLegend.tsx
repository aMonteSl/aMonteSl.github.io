'use client'

import { useTranslations } from '@/i18n'
import { cn } from '@/lib/utils'
import { PROFICIENCY_LEVELS, getProficiencyTone } from '../proficiency'

interface SkillLevelLegendProps {
  className?: string
}

export function SkillLevelLegend({ className }: SkillLevelLegendProps) {
  const t = useTranslations('skills')

  return (
    <div
      className={cn(
        'flex flex-wrap items-center gap-x-6 gap-y-2',
        'text-sm text-[var(--fg-muted)]',
        className
      )}
      role="group"
      aria-label={t('legend.label')}
    >
      <span className="text-[var(--fg-soft)]">
        {t('legend.label')}
      </span>
      {PROFICIENCY_LEVELS.map((level) => {
        const tone = getProficiencyTone(level)
        return (
          <span
            key={level}
            className={cn('inline-flex items-center gap-2 font-medium', tone.text)}
          >
            <span className={cn('h-2 w-2 rounded-full', tone.dot)} aria-hidden="true" />
            {t(`proficiency.${level}`)}
          </span>
        )
      })}
    </div>
  )
}
