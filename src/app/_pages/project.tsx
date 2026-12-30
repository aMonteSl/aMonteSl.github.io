import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { JsonLd } from '@/components/common'
import { getProjectBySlug, getProjectSeoImage, getProjects, ProjectPageClient } from '@/features/projects'
import type { Locale } from '@/i18n'
import { buildProjectJsonLd, buildProjectMetadata } from '@/lib/seo'
import type { LocaleShell } from './shell'

export interface ProjectPageProps {
  params: Promise<{ slug: string }>
}

export const projectParams = () => getProjects().map(({ slug }) => ({ slug }))

export async function projectMetadata(locale: Locale, { params }: ProjectPageProps): Promise<Metadata> {
  const project = getProjectBySlug((await params).slug)
  return project ? buildProjectMetadata(project, locale, getProjectSeoImage(project)) : {}
}

export async function ProjectPage({ locale, Shell, params }: ProjectPageProps & { locale: Locale; Shell: LocaleShell }) {
  const project = getProjectBySlug((await params).slug)
  if (!project) notFound()

  return (
    <Shell showFooter={false}>
      <JsonLd data={buildProjectJsonLd(project, locale, getProjectSeoImage(project))} />
      <ProjectPageClient project={project} />
    </Shell>
  )
}
