// Featured projects configuration
// Every project of projects.json is here, in the same order, with its i18n keys and optional links

import { LINKS } from '@/lib/constants'

export interface FeaturedProject {
  id: string
  i18nKey: string // Key under hero.featuredProject
  image: string // Fills the card where it is taller than its text
  links?: {
    github?: string
    marketplace?: string
    docs?: string
    doi?: string
    website?: string
  }
}

export const FEATURED_PROJECTS: FeaturedProject[] = [
  {
    id: 'codeXr',
    i18nKey: 'codeXr',
    image: '/projects/code-xr/xr-scene-v1-2-0.webp',
    links: {
      github: LINKS.codeXrRepo,
      marketplace: LINKS.codeXrMarketplace,
      docs: LINKS.codeXrDocs,
      doi: LINKS.codeXrDoi,
    },
  },
  {
    id: 'dependentium',
    i18nKey: 'dependentium',
    image: '/projects/dependentium/01-nix-file-size-density.webp',
    links: {
      website: LINKS.dependentium,
    },
  },
  {
    id: 'obt',
    i18nKey: 'obt',
    image: '/projects/obt/logo.jpg',
    // No links - internal project
  },
  {
    id: 'greenhouse',
    i18nKey: 'greenhouse',
    image: '/projects/honor-course-1/01-umlet-architecture.webp',
    links: {
      github: LINKS.greenhouseRepo,
    },
  },
  {
    id: 'stepbystep',
    i18nKey: 'stepbystep',
    image: '/projects/honor-course-2/04-profile-stats.webp',
    links: {
      github: LINKS.stepByStepRepo,
    },
  },
] as const
