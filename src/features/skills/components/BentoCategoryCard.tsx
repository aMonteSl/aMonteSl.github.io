'use client'

import { SKILLS, type CategoryId, type SkillId } from '@/content/skills'
import { useTranslations } from '@/i18n'
import { getSkillIcon } from '../skillIconMap'
import { CardGlow } from './CardGlow'
import { SkillChip } from './SkillChip'
import { cn } from '@/lib/utils'
import { revealOnScroll } from '@/lib/motion'
import { getCategoryProficiency, getProficiencyTone } from '../proficiency'
import { SkillLevelBadge } from './SkillLevelBadge'

/** Seconds between a card and its first chip, between chips, and the longest a chip can wait */
const CHIPS_AFTER_CARD = 0.12
const CHIP_STEP = 0.035
const CHIP_MAX_DELAY = 0.5

interface BentoCategoryCardProps {
  categoryId: CategoryId
  titleKey: string
  descriptionKey?: string
  skills: SkillId[]
  /** Grid span: 'large' = 2 cols, 'wide' = 2 cols on xl only, 'medium/small' = 1 col */
  size?: 'large' | 'wide' | 'medium' | 'small'
  onSkillClick?: (skillId: SkillId) => void
  onCategoryClick?: (categoryId: CategoryId) => void
  /** Seconds this card waits before entering */
  revealDelay?: number
}

export function BentoCategoryCard({
  categoryId,
  titleKey,
  descriptionKey,
  skills,
  size = 'small',
  onSkillClick,
  onCategoryClick,
  revealDelay = 0,
}: BentoCategoryCardProps) {
  const t = useTranslations('skills')
  const categoryLevel = getCategoryProficiency(skills)
  const categoryTone = getProficiencyTone(categoryLevel)

  const sizeClasses = {
    large: 'md:col-span-2 xl:col-span-2',
    wide: 'md:col-span-1 xl:col-span-2',
    medium: 'md:col-span-1 xl:col-span-1',
    small: 'md:col-span-1 xl:col-span-1',
  }

  return (
    <div
      {...revealOnScroll(revealDelay)}
      className={cn(
        'group @container relative flex cursor-pointer flex-col rounded-2xl p-5 lg:min-h-[min(44svh,26rem)] lg:p-6',
        'bg-[var(--surface)]/50 backdrop-blur-md',
        'border',
        'hover:bg-[var(--surface-strong)]/55',
        'transition-[background-color,border-color] duration-300',
        'shadow-lg shadow-black/10',
        'focus-visible:outline-none focus-visible:ring-2',
        categoryTone.border,
        categoryTone.borderHover,
        categoryTone.ring,
        sizeClasses[size]
      )}
      role="button"
      tabIndex={0}
      aria-label={`${t(titleKey)}: ${t('actions.viewCategory')}`}
      onClick={() => onCategoryClick?.(categoryId)}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          onCategoryClick?.(categoryId)
        }
      }}
    >
      <div 
        className="absolute inset-0 rounded-2xl opacity-30 pointer-events-none"
        style={{
          backgroundImage: `
            linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px)
          `,
          backgroundSize: '20px 20px',
        }}
      />

      <CardGlow />

      <div className="relative z-10 flex flex-1 flex-col">
        {/* Narrow cards drop the badge stack under the title as a row; wide cards keep it on the right. */}
        <div className="mb-4 flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
          <div className="min-w-0 grow basis-full @sm:basis-0">
          <h3 className="mb-2 text-balance text-2xl font-semibold leading-tight tracking-tight text-[var(--fg)] @md:text-3xl">
            {t(titleKey)}
          </h3>
          {descriptionKey && (
            <p className="text-sm text-[var(--fg-muted)]/80 line-clamp-2">
              {t(descriptionKey)}
            </p>
          )}
          </div>
          <div className="flex shrink-0 items-center gap-2 @sm:flex-col @sm:items-end">
            <span className="rounded-full border border-[var(--border)]/80 bg-black/18 px-2 py-1 text-[10px] font-semibold text-[var(--fg-muted)]/65">
              {skills.length}
            </span>
            <SkillLevelBadge level={categoryLevel} label={t(`proficiency.${categoryLevel}`)} />
          </div>
        </div>

        <div className="mb-5 flex flex-wrap gap-2 sm:gap-2.5">
          {skills.map((skillId, chipIndex) => {
            const skill = SKILLS[skillId]
            const Icon = getSkillIcon(skill.iconKey)
            return (
              <SkillChip
                key={skillId}
                label={t(skill.labelKey)}
                icon={Icon}
                proficiency={skill.proficiency}
                revealDelay={Math.min(revealDelay + CHIPS_AFTER_CARD + chipIndex * CHIP_STEP, CHIP_MAX_DELAY)}
                onClick={(event) => {
                  event.stopPropagation()
                  onSkillClick?.(skillId)
                }}
              />
            )
          })}
        </div>

        <div className="mt-auto border-t border-[var(--border)]/35 pt-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--fg-muted)]/60 transition-colors group-hover:text-[var(--accent)]">
          {t('actions.viewCategory')}
        </div>
      </div>
    </div>
  )
}
