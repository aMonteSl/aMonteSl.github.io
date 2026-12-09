'use client'

import type { MouseEvent } from 'react'
import type { IconType } from 'react-icons'
import type { ProficiencyLevel } from '@/content/skills'
import { useTranslations } from '@/i18n'
import { cn } from '@/lib/utils'
import { getProficiencyTone } from '../proficiency'

interface SkillChipProps {
  label: string
  icon: IconType
  proficiency: ProficiencyLevel
  onClick?: (event: MouseEvent<HTMLButtonElement>) => void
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
  className,
}: SkillChipProps) {
  const t = useTranslations('skills')
  const tone = getProficiencyTone(proficiency)

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`${label}: ${t('actions.viewDetails')}`}
      className={cn(
        'group relative flex min-w-0 flex-col items-center gap-1.5 px-3 py-2',
        'rounded-xl bg-[var(--card)]/50',
        'border border-[var(--border)]/90',
        'transition-[background-color,border-color,transform] duration-200 ease-[var(--ease)]',
        'hover:-translate-y-px hover:border-[var(--accent)]/40 hover:bg-[var(--surface-strong)]/80',
        'focus-visible:outline-none focus-visible:ring-2',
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
          'w-5 h-5 text-[var(--fg-muted)] transition-colors duration-200',
          'group-hover:text-[var(--accent)]'
        )}
        aria-hidden="true"
      />
      <span
        className="max-w-28 text-center text-[11px] leading-tight text-[var(--fg-muted)] transition-colors group-hover:text-[var(--fg)]"
        translate="no"
      >
        {label}
      </span>
    </button>
  )
}
