'use client'

import { SKILLS, type SkillId } from '@/content/skills'
import { useTranslations } from '@/i18n'
import { getSkillIcon } from '../skillIconMap'
import { SkillInfoModalShell } from './SkillInfoModalShell'

interface SkillDetailModalProps {
  skillId: SkillId
  onClose: () => void
}

export function SkillDetailModal({ skillId, onClose }: SkillDetailModalProps) {
  const t = useTranslations('skills')
  const skill = SKILLS[skillId]
  const Icon = getSkillIcon(skill.iconKey)

  return (
    <SkillInfoModalShell
      title={t(skill.labelKey)}
      subtitle={t(skill.purposeKey)}
      icon={Icon}
      level={skill.proficiency}
      summary={t(skill.summaryKey)}
      highlights={skill.highlightsKeys.map((key) => t(key))}
      titleId="skill-modal-title"
      onClose={onClose}
    />
  )
}
