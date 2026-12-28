// Centralized constants for the portfolio.

export const PLACEHOLDER_IMAGE = '/projects/placeholder.svg'

export const LINKS = {
  github: 'https://github.com/aMonteSl',
  linkedin: 'https://www.linkedin.com/in/adrianmonteslinares/',
  urjcProfile: 'https://servicios.urjc.es/pdi/ver/adrian.montes',
  orcid: 'https://orcid.org/0009-0003-7538-0490',
  googleScholar: 'https://scholar.google.com/citations?user=_usWbwIAAAAJ',
  email: 'mailto:adrian.adyra@gmail.com',
  website: 'https://adrianmonteslinares.com',

  codeXrRepo: 'https://github.com/Code-XR-Project/Code-XR',
  codeXrDocs: 'https://code-xr.adrianmonteslinares.com/',
  dependentium: 'https://dependentium.github.io/',
  greenhouseRepo: 'https://github.com/aMonteSl/GreenHouse',
  stepByStepRepo: 'https://github.com/aMonteSl/StepByStep',
  codeXrMarketplace:
    'https://marketplace.visualstudio.com/items?itemName=aMonteSl.code-xr',
  codeXrDoi: 'https://doi.org/10.1109/VISSOFT67405.2025.00034',
  codeXrIeee: 'https://ieeexplore.ieee.org/document/11175653',
  codeXrAward: 'https://conf.researchr.org/info/icsme-2025/icsme-2025-awards',
  codeXrAwardCertificate: '/documents/distinghuished_artifact_award.pdf',

  vissoftPaper: 'https://doi.org/10.1109/VISSOFT67405.2025.00034',

  oxfordC1Verify: 'https://go.oup.com/oxfordtestofenglish/verify',
  upm: 'https://www.upm.es',
  fosdemTalk:
    'https://fosdem.org/2027/schedule/event/fosdem-2027-13268-every-public-nix-repository-on-github-and-gitlab-how-to-find-them-all-and-what-they-show/',
  hackathonUrjc: 'https://eventos.urjc.es/111906/detail/hackathon-urjc.html',
} as const

export const CV_FILES = {
  en: '/cv/CV_Color_Adrian_Montes_Linares_EN_NTF.pdf',
  es: '/cv/CV_Color_Adrian_Montes_Linares_NTF.pdf',
} as const

export function getCvUrl(locale: string): string {
  return locale === 'es' ? CV_FILES.es : CV_FILES.en
}

export const NAV_ITEMS = [
  { key: 'home', href: '#home' },
  { key: 'profile', href: '#profile' },
  { key: 'projects', href: '#projects' },
  { key: 'skills', href: '#skills' },
  { key: 'journey', href: '#journey' },
  { key: 'testimonials', href: '#testimonials' },
  { key: 'certifications', href: '#certifications' },
  { key: 'contact', href: '#contact' },
] as const

export const SOCIAL_LINKS = [
  { key: 'github', href: LINKS.github, icon: 'github' },
  { key: 'linkedin', href: LINKS.linkedin, icon: 'linkedin' },
  { key: 'email', href: LINKS.email, icon: 'email' },
] as const

export const SITE = {
  name: 'Adri\u00e1n Montes Portfolio',
  author: 'Adri\u00e1n Montes Linares',
  url: LINKS.website,
} as const
