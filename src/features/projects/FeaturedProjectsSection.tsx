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
  const { locale } = useLocale()

  const projects = useMemo(() => {
    return getLocalizedProjects(locale)
  }, [locale])

  const [featuredProject, ...secondaryProjects] = projects

  return (
    <SectionShell id="projects">
      <SectionHeader
        align="left"
        kicker={t('kicker')}
        title={t('title')}
        subtitle={t('subtitle')}
      />

      <div className="mx-auto max-w-6xl">
        {featuredProject && (
          <div {...scatterOnScroll(FEATURED_POSE)}>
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

        <SecondaryProjectsGrid className="mt-5 sm:mt-6 xl:mt-8">
          {secondaryProjects.map((project, index) => (
            <div key={project.slug} {...scatterOnScroll(SECONDARY_POSES[index % SECONDARY_POSES.length])} className="h-full">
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
      </div>
    </SectionShell>
  )
}
