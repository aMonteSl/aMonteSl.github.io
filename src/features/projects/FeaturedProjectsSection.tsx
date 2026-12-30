'use client'

import { useMemo } from 'react'
import { SectionHeader, SectionShell } from '@/components/ui'
import { useTranslations, useLocale } from '@/i18n'
import { scatterOnScroll, type ScatterPose } from '@/lib/motion'
import { getLocalizedProjects } from './data'
import { FeaturedProjectCard } from './components/FeaturedProjectCard'
import { SecondaryProjectCard } from './components/SecondaryProjectCard'
import { SecondaryProjectsGrid } from './components/SecondaryProjectsGrid'

/** Where the cards wait before falling into the grid */
const FEATURED_POSE: ScatterPose = { x: -14, y: 10, turn: -10 }
const SECONDARY_POSES: ScatterPose[] = [
  { x: 46, y: 26, turn: 17 },
  { x: 16, y: -4, turn: -14 },
  { x: -22, y: 4, turn: -19 },
  { x: -52, y: 28, turn: 13 },
]

export function FeaturedProjectsSection() {
  const t = useTranslations('projects')
  const { locale, projectTexts } = useLocale()

  const projects = useMemo(() => {
    return getLocalizedProjects(locale, projectTexts)
  }, [locale, projectTexts])

  const [featuredProject, ...secondaryProjects] = projects

  return (
    // Cards reach the edges of the screen on phones, and of the reading area from there up
    <SectionShell id="projects" size="full" innerClassName="max-sm:px-0">
      {/* The title stays put while the featured project slides over it (`.pinned-title`) */}
      <div>
        <SectionHeader
          align="left"
          size="display"
          className="pinned-title mb-[14svh] max-sm:px-gutter sm:mb-[18svh]"
          kicker={t('kicker')}
          title={t('title')}
          subtitle={t('subtitle')}
        />

        {featuredProject && (
          <div {...scatterOnScroll(FEATURED_POSE)} className="relative">
            <FeaturedProjectCard
              slug={featuredProject.slug}
              title={featuredProject.title}
              summary={featuredProject.summary}
              tags={featuredProject.tags}
              images={featuredProject.imagePaths}
              period={featuredProject.period}
              status={featuredProject.status}
              badges={featuredProject.badges}
              typeLabel={featuredProject.type ? t(`types.${featuredProject.type}`) : undefined}
            />
          </div>
        )}
      </div>

      <SecondaryProjectsGrid className="mt-5 sm:mt-6 xl:mt-8">
        {secondaryProjects.map((project, index) => (
          <div key={project.slug} {...scatterOnScroll(SECONDARY_POSES[index % SECONDARY_POSES.length])} className="h-full lg:row-span-2 lg:grid lg:grid-rows-subgrid lg:gap-y-0">
            <SecondaryProjectCard
              slug={project.slug}
              title={project.title}
              summary={project.summary}
              tags={project.tags}
              images={project.imagePaths}
              period={project.period}
              status={project.status}
              badges={project.badges}
              typeLabel={project.type ? t(`types.${project.type}`) : undefined}
              repoUrl={project.repoUrl}
              demoUrl={project.demoUrl}
              index={index + 1}
            />
          </div>
        ))}
      </SecondaryProjectsGrid>
    </SectionShell>
  )
}
