// Featured projects configuration
// Each project has i18n keys and optional links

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
] as const
