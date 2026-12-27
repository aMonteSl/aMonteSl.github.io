'use client'

import { SectionHeader, SectionShell } from '@/components/ui'
import { useTranslations } from '@/i18n'
import { BentoSkillsGrid } from './components/BentoSkillsGrid'
import { SkillLevelLegend } from './components/SkillLevelLegend'

export function SkillsSection() {
  const t = useTranslations('skills')

  return (
    <SectionShell id="skills" size="full" tone="default">
        <SectionHeader
          kicker={t('kicker')}
          title={t('title')}
          subtitle={t('subtitle')}
          align="left"
          size="display"
          className="mb-6"
        />

        <SkillLevelLegend className="mb-10 sm:mb-12 lg:mb-14" />

        {/* Bento Grid */}
        <BentoSkillsGrid />
    </SectionShell>
  )
}

