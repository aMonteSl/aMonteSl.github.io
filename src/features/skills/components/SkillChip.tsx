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
 * Skill chip with icon above + text below
 * Uses accent color for icons, integrated with site theme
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
        'skill-chip group relative flex min-w-0 flex-col items-center gap-2 px-3.5 py-2.5 sm:px-4 sm:py-3',
        'rounded-xl bg-[var(--card)]/50',
        'border',
        'transition-all duration-200',
        'hover:bg-[var(--card)]/75',
        'hover:scale-105 hover:shadow-lg hover:shadow-black/20',
        'focus-visible:outline-none focus-visible:ring-2',
        tone.border,
        tone.borderHover,
        tone.ring,
        className
      )}
    >
      <span
        className={cn(
          'absolute left-2 top-2 h-1.5 w-1.5 rounded-full opacity-80 transition-opacity group-hover:opacity-100',
          tone.dot
        )}
        aria-hidden="true"
      />
      <Icon
        className={cn(
          'h-6 w-6 transition-all sm:h-8 sm:w-8 duration-200',
          'group-hover:scale-110',
          tone.text
        )}
        aria-hidden="true"
      />
      <span
        className="max-w-28 text-center text-[11px] leading-tight sm:text-xs text-[var(--fg-muted)] transition-colors group-hover:text-[var(--fg)]"
        translate="no"
      >
        {label}
      </span>
    </button>
  )
}
