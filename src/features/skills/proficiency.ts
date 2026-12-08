import { SKILLS, type ProficiencyLevel, type SkillId } from '@/content/skills'

export const PROFICIENCY_LEVELS: ProficiencyLevel[] = ['basic', 'intermediate', 'advanced']

export const PROFICIENCY_SCORE: Record<ProficiencyLevel, 1 | 2 | 3> = {
  basic: 1,
  intermediate: 2,
  advanced: 3,
}

export function getCategoryProficiency(skillIds: SkillId[]): ProficiencyLevel {
  if (skillIds.length === 0) return 'basic'

  const average =
    skillIds.reduce((total, skillId) => total + PROFICIENCY_SCORE[SKILLS[skillId].proficiency], 0) /
    skillIds.length

  if (average >= 2.5) return 'advanced'
  if (average >= 1.5) return 'intermediate'
  return 'basic'
}

/** Skills of a group, strongest first; ties keep the authored order */
export function sortByProficiency(skillIds: SkillId[]): SkillId[] {
  return [...skillIds].sort(
    (a, b) => PROFICIENCY_SCORE[SKILLS[b].proficiency] - PROFICIENCY_SCORE[SKILLS[a].proficiency]
  )
}
