// Dynamic image manifest (generated at build time)
import projectImagesManifest from '@/content/projectImages.json'

// Type for the manifest
interface ProjectImagesEntry {
  images: string[]
  heroImage: string | null
}

type ProjectImagesManifest = Record<string, ProjectImagesEntry>

const imageManifest = projectImagesManifest as ProjectImagesManifest

// Placeholder image path
const PLACEHOLDER_IMAGE = '/projects/placeholder.svg'

// Project type definition
export type ProjectType = 'openSource' | 'academic' | 'personal' | 'internal' | 'research'

export interface Project {
  slug: string
  title: string
  title_en?: string
  title_es?: string
  period: string
  period_es: string
  status_en?: string
  status_es?: string
  badges_en?: string[]
  badges_es?: string[]
  featured?: boolean
  type?: ProjectType
  seoTitle_en: string
  seoTitle_es: string
  seoDescription_en: string
  seoDescription_es: string
  summary_en: string
  summary_es: string
  detailSummary_en?: string
  detailSummary_es?: string
  tags: string[]
  repoUrl: string
  demoUrl: string
  imageDir: string
  images: string[]
  heroImage: string
  highlights_en: string[]
  highlights_es: string[]
  role_en: string
  role_es: string
  supervisorName?: string
  supervisorUrl?: string
  tech: string[]
  milestones?: ProjectMilestone[]
  release?: ProjectRelease
}

export interface ProjectMilestone {
  version: string
  date_en: string
  date_es: string
  title_en: string
  title_es: string
  description_en: string
  description_es: string
  status?: 'released' | 'awarded' | 'presented' | 'active'
}

/** A single headline of the latest release, shown as a card on the project page. */
export interface ProjectReleaseFeature {
  id: string
  title_en: string
  title_es: string
  description_en: string
  description_es: string
  bullets_en?: string[]
  bullets_es?: string[]
  videoUrl?: string
  /** The feature's own page on the Code-XR site, linked from its card. */
  docsUrl?: string
}

/** What the latest release brought, rendered above the project narrative. */
export interface ProjectRelease {
  version: string
  date_en: string
  date_es: string
  title_en: string
  title_es: string
  codename_en?: string
  codename_es?: string
  intro_en: string
  intro_es: string
  tutorialUrl?: string
  /** The written tutorial on the Code-XR site, beside the video one. */
  writtenTutorialUrl?: string
  features: ProjectReleaseFeature[]
}

/** Everything a project says in one language */
export interface ProjectText {
  title: string
  period: string
  status?: string
  badges?: string[]
  /** For Google and link previews: title without the author's name, and description under 160 characters */
  seoTitle: string
  seoDescription: string
  summary: string
  detailSummary?: string
  highlights: string[]
  role: string
  /** In the same order as the project's milestones */
  milestones?: Array<{ date: string; title: string; description: string }>
  release?: {
    date: string
    title: string
    codename?: string
    intro: string
    /** In the same order as the release's features */
    features: Array<{ title: string; description: string; bullets?: string[] }>
  }
}

/** Texts of the languages that do not live in projects.json, by project slug */
export type ProjectTexts = Record<string, ProjectText>

/** English and Spanish come from projects.json; the rest, from `texts` */
export function getProjectText(project: Project, locale: string, texts: ProjectTexts): ProjectText {
  const text = texts[project.slug]
  if (text) return text

  const isSpanish = locale === 'es'
  const { milestones, release } = project

  return {
    title: (isSpanish ? project.title_es : project.title_en) ?? project.title,
    period: isSpanish ? project.period_es : project.period,
    status: isSpanish ? project.status_es : project.status_en,
    badges: isSpanish ? project.badges_es : project.badges_en,
    seoTitle: isSpanish ? project.seoTitle_es : project.seoTitle_en,
    seoDescription: isSpanish ? project.seoDescription_es : project.seoDescription_en,
    summary: isSpanish ? project.summary_es : project.summary_en,
    detailSummary: isSpanish ? project.detailSummary_es : project.detailSummary_en,
    highlights: isSpanish ? project.highlights_es : project.highlights_en,
    role: isSpanish ? project.role_es : project.role_en,
    milestones: milestones?.map((milestone) => ({
      date: isSpanish ? milestone.date_es : milestone.date_en,
      title: isSpanish ? milestone.title_es : milestone.title_en,
      description: isSpanish ? milestone.description_es : milestone.description_en,
    })),
    release: release && {
      date: isSpanish ? release.date_es : release.date_en,
      title: isSpanish ? release.title_es : release.title_en,
      codename: isSpanish ? release.codename_es : release.codename_en,
      intro: isSpanish ? release.intro_es : release.intro_en,
      features: release.features.map((feature) => ({
        title: isSpanish ? feature.title_es : feature.title_en,
        description: isSpanish ? feature.description_es : feature.description_en,
        bullets: isSpanish ? feature.bullets_es : feature.bullets_en,
      })),
    },
  }
}

// Localized project for display
export interface LocalizedProject
  extends Pick<Project, 'slug' | 'featured' | 'type' | 'tags' | 'repoUrl' | 'demoUrl' | 'imageDir' | 'images' | 'heroImage' | 'tech'>,
    Omit<ProjectText, 'milestones'> {
  milestones?: LocalizedProjectMilestone[]
}

export interface LocalizedProjectMilestone {
  version: string
  date: string
  title: string
  description: string
  status?: ProjectMilestone['status']
}

// Get localized content from project
export function getLocalizedProject(project: Project, locale: string, texts: ProjectTexts): LocalizedProject {
  const text = getProjectText(project, locale, texts)

  return {
    ...text,
    slug: project.slug,
    featured: project.featured,
    type: project.type,
    tags: project.tags,
    repoUrl: project.repoUrl,
    demoUrl: project.demoUrl,
    imageDir: project.imageDir,
    images: project.images,
    heroImage: project.heroImage,
    tech: project.tech,
    milestones: localizeMilestones(project, text.milestones),
  }
}

export function localizeMilestones(
  project: Project,
  texts: ProjectText['milestones'] = [],
): LocalizedProjectMilestone[] | undefined {
  return project.milestones?.map(({ version, status }, index) => ({ version, status, ...texts[index] }))
}

// Get full image paths for a project (dynamically from manifest)
export function getProjectImagePaths(project: Project): string[] {
  const manifestEntry = imageManifest[project.slug]
  
  // If no manifest entry or no images, return placeholder
  if (!manifestEntry || manifestEntry.images.length === 0) {
    return [PLACEHOLDER_IMAGE]
  }
  
  // Build full paths from manifest
  return manifestEntry.images.map(img => `${project.imageDir}/${img}`)
}

// Get hero image path from the generated manifest, else first image, else placeholder.
export function getProjectHeroPath(project: Project): string {
  const manifestEntry = imageManifest[project.slug]
  
  if (!manifestEntry) {
    return PLACEHOLDER_IMAGE
  }
  
  // Use the declared hero image when available.
  if (manifestEntry.heroImage) {
    return `${project.imageDir}/${manifestEntry.heroImage}`
  }
  
  // Fallback to first image in the list
  if (manifestEntry.images.length > 0) {
    return `${project.imageDir}/${manifestEntry.images[0]}`
  }
  
  return PLACEHOLDER_IMAGE
}
