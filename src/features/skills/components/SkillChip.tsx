'use client'

import type { MouseEvent } from 'react'
import type { IconType } from 'react-icons'
import type { ProficiencyLevel } from '@/content/skills'
import { useTranslations } from '@/i18n'
import { revealOnScroll } from '@/lib/motion'
import { cn } from '@/lib/utils'
import { getProficiencyTone } from '../proficiency'

interface SkillChipProps {
  label: string
  icon: IconType
  proficiency: ProficiencyLevel
  onClick?: (event: MouseEvent<HTMLButtonElement>) => void
  /** Seconds the chip waits before popping in */
  revealDelay?: number
  className?: string
}

/**
 * A skill: its icon, in the colour of its level, and its name
 */
export function SkillChip({
  label,
  icon: Icon,
  proficiency,
  onClick,
  revealDelay = 0,
  className,
}: SkillChipProps) {
  const t = useTranslations('skills')
  const tone = getProficiencyTone(proficiency)

  return (
    <button
      {...revealOnScroll(revealDelay)}
      type="button"
      onClick={onClick}
      aria-label={`${label}: ${t('actions.viewDetails')}`}
      className={cn(
        'skill-chip group flex min-h-11 min-w-0 items-center gap-2.5 rounded-lg px-2 py-2 text-start',
        'transition-colors duration-200 hover:bg-[var(--fg)]/7',
        'focus-visible:outline-none focus-visible:ring-2',
        tone.ring,
        className
      )}
    >
      <Icon
        className={cn(
          'size-5 shrink-0 sm:size-6',
          tone.text
        )}
        aria-hidden="true"
      />
      <span
        className="min-w-0 text-sm font-medium leading-tight text-[var(--fg-muted)] sm:text-base transition-colors group-hover:text-[var(--fg)]"
        dir="auto"
        translate="no"
      >
        {label}
      </span>
    </button>
  )
}
