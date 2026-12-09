// Featured projects configuration
// Each project has i18n keys and optional links

import { LINKS } from '@/lib/constants'

export interface FeaturedProject {
  id: string
  i18nKey: string // Key under hero.featuredProject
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
    links: {
      website: LINKS.dependentium,
    },
  },
  {
    id: 'obt',
    i18nKey: 'obt',
    // No links - internal project
  },
] as const
