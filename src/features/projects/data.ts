import projectsData from '@/content/projects.json'
import type { Locale } from '@/i18n'
import type { Project, ProjectTexts } from './types'
import {
  getLocalizedProject,
  getProjectHeroPath,
  getProjectImagePaths,
} from './types'

export function getProjects(): Project[] {
  return projectsData as Project[]
}

export function getProjectBySlug(slug: string): Project | undefined {
  return getProjects().find((project) => project.slug === slug)
}

export function getLocalizedProjects(locale: Locale, texts: ProjectTexts) {
  return getProjects().map((project) => ({
    ...getLocalizedProject(project, locale, texts),
    imagePaths: getProjectImagePaths(project),
  }))
}

export function getProjectSeoImage(project: Project): string {
  return getProjectHeroPath(project)
}
