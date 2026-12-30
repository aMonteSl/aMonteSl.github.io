import { FOSDEM_TALK } from '@/content/talk'
import { LINKS } from '@/lib/constants'
import { localizePath, type Locale } from '@/i18n'
import { getProjectText, localizeMilestones, type LocalizedProjectMilestone, type Project, type ProjectTexts } from './types'

export interface ProjectDetailLink {
  label: string
  url: string
  kind?: 'repo' | 'web' | 'marketplace' | 'doi' | 'ieee' | 'award' | 'certificate' | 'talk'
}

export interface LocalizedProjectReleaseFeature {
  id: string
  title: string
  description: string
  bullets: string[]
  videoUrl?: string
  docsUrl?: string
}

export interface LocalizedProjectRelease {
  version: string
  date: string
  title: string
  codename?: string
  intro: string
  tutorialUrl?: string
  writtenTutorialUrl?: string
  features: LocalizedProjectReleaseFeature[]
}

export interface LocalizedProjectDetail {
  summary: string
  detailSummary: string
  highlights: string[]
  role: string
  status?: string
  badges?: string[]
  milestones: LocalizedProjectMilestone[]
  release?: LocalizedProjectRelease
}

export function getAdjacentProjects(currentSlug: string, projects: Project[]): { prev: Project | null; next: Project | null } {
  const currentIndex = projects.findIndex((project) => project.slug === currentSlug)

  return {
    prev: currentIndex > 0 ? projects[currentIndex - 1] : null,
    next: currentIndex < projects.length - 1 ? projects[currentIndex + 1] : null,
  }
}

export function getLocalizedProjectDetail(project: Project, locale: Locale, texts: ProjectTexts): LocalizedProjectDetail {
  const text = getProjectText(project, locale, texts)
  const { release } = project

  return {
    summary: text.summary,
    detailSummary: text.detailSummary ?? text.summary,
    highlights: text.highlights,
    role: text.role,
    status: text.status,
    badges: text.badges,
    milestones: localizeMilestones(project, text.milestones) ?? [],
    release: release && text.release && {
      ...text.release,
      version: release.version,
      tutorialUrl: release.tutorialUrl,
      writtenTutorialUrl: release.writtenTutorialUrl,
      features: release.features.map(({ id, videoUrl, docsUrl }, index) => {
        const { title = '', description = '', bullets = [] } = text.release?.features[index] ?? {}
        return { id, title, description, bullets, videoUrl, docsUrl }
      }),
    },
  }
}

export function buildProjectDetailLinks(
  project: Project,
  locale: Locale,
  labels: {
    repo: string
    web: string
    marketplace: string
    doi: string
    ieee: string
    award: string
    certificate: string
  }
): ProjectDetailLink[] {
  const links: ProjectDetailLink[] = []

  if (project.repoUrl) {
    links.push({ label: labels.repo, url: project.repoUrl, kind: 'repo' })
  }

  if (project.demoUrl) {
    links.push({ label: labels.web, url: project.demoUrl, kind: 'web' })
  }

  if (project.slug === 'code-xr') {
    links.push({ label: labels.marketplace, url: LINKS.codeXrMarketplace, kind: 'marketplace' })
    links.push({ label: labels.doi, url: LINKS.codeXrDoi, kind: 'doi' })
    links.push({ label: labels.ieee, url: LINKS.codeXrIeee, kind: 'ieee' })
    links.push({ label: labels.award, url: LINKS.codeXrAward, kind: 'award' })
    links.push({ label: labels.certificate, url: LINKS.codeXrAwardCertificate, kind: 'certificate' })
  }

  if (project.slug === 'dependentium') {
    links.push({ label: FOSDEM_TALK.event, url: localizePath(FOSDEM_TALK.path, locale), kind: 'talk' })
  }

  return links
}

export function getProjectDoi(project: Project) {
  if (project.slug !== 'code-xr') {
    return null
  }

  return {
    code: '10.1109/VISSOFT67405.2025.00034',
    url: LINKS.codeXrDoi,
    venue: 'VISSOFT @ ICSME 2025 (IEEE)',
  }
}
