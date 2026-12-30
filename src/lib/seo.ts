import type { Metadata } from 'next'
import { LINKS, SITE } from '@/lib/constants'
import { defaultLocale, localeInfo, locales, localizePath, type Locale } from '@/i18n'
import { allBundles } from '@/i18n/bundles/all'
import { getProjectText, type Project } from '@/features/projects'
import { isUpcomingEntry } from '@/features/journey/timelineMath'
import { BUILD_DATE, CURRENT_ROLE_ID, JOURNEY_ENTRIES } from '@/content/journey'

/** Share images, 1200x630, drawn by scripts/generate-og.mjs: the home in each language and one per project */
export function getHomeOgImage(locale: Locale): string {
  return locale === defaultLocale ? '/images/og/portfolio.png' : `/images/og/portfolio-${locale}.png`
}

export function getProjectOgImage(project: Project): string {
  return `/images/og/${project.slug}.png`
}

/** Day of the last commit (next.config.ts), so the daily rebuild does not announce changes that did not happen */
export const LAST_MODIFIED = process.env.NEXT_PUBLIC_LAST_MODIFIED

const PERSON_SUMMARY =
  "Telematics Engineer (URJC, 2026) and Master's student in Telecommunications Engineering at UPM, specializing in Machine Learning and Big Data. Author of Code-XR, an open-source VS Code extension for XR software visualization published at IEEE VISSOFT 2025."

/** Person description for the build date: the daily rebuild flips it once the current role starts */
function getPersonDescription(): string {
  const currentRole = JOURNEY_ENTRIES.find((entry) => entry.id === CURRENT_ROLE_ID)

  if (currentRole && isUpcomingEntry(currentRole, BUILD_DATE)) {
    return `${PERSON_SUMMARY} Former Cloud & Systems N2 intern at SATEC, joining a URJC research project on dependencies in complex collections of software modules as a Specialist Technician in October 2026.`
  }

  return `${PERSON_SUMMARY} Specialist Technician in a URJC research project on dependencies in complex collections of software modules; former Cloud & Systems N2 intern at SATEC.`
}

export function absoluteUrl(pathname = '/'): string {
  return new URL(pathname, `${SITE.url}/`).toString()
}

export function getRouteUrl(pathname: string, locale: Locale): string {
  return absoluteUrl(localizePath(pathname, locale))
}

export function getAlternates(pathname: string, locale: Locale): Metadata['alternates'] {
  return {
    canonical: getRouteUrl(pathname, locale),
    languages: {
      ...Object.fromEntries(locales.map((other) => [other, getRouteUrl(pathname, other)])),
      'x-default': getRouteUrl(pathname, defaultLocale),
    },
  }
}

export function buildPageMetadata({
  locale,
  pathname,
  title,
  description,
  image = getHomeOgImage(locale),
  type = 'website',
}: {
  locale: Locale
  pathname: string
  title: string
  description: string
  image?: string
  type?: 'website' | 'article'
}): Metadata {
  const url = getRouteUrl(pathname, locale)
  const imageUrl = absoluteUrl(image)

  return {
    title: {
      absolute: title,
    },
    description,
    alternates: getAlternates(pathname, locale),
    openGraph: {
      type,
      locale: localeInfo[locale].openGraph,
      alternateLocale: locales.filter((other) => other !== locale).map((other) => localeInfo[other].openGraph),
      url,
      title,
      description,
      siteName: SITE.name,
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [imageUrl],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
  }
}

export function buildHomeMetadata(locale: Locale): Metadata {
  return buildPageMetadata({
    locale,
    pathname: '/',
    title: allBundles[locale].messages.meta.title,
    description: allBundles[locale].messages.meta.description,
  })
}

export function buildUsesMetadata(locale: Locale): Metadata {
  return buildPageMetadata({
    locale,
    pathname: '/uses',
    title: `${allBundles[locale].messages.uses.title} | ${SITE.author}`,
    description: allBundles[locale].messages.uses.metaDescription,
  })
}

export function buildProjectMetadata(project: Project, locale: Locale): Metadata {
  const { seoTitle, seoDescription } = getProjectText(project, locale, allBundles[locale].projects)

  return buildPageMetadata({
    locale,
    pathname: `/projects/${project.slug}`,
    title: `${seoTitle} | ${SITE.author}`,
    description: seoDescription,
    image: getProjectOgImage(project),
    type: project.type === 'academic' ? 'article' : 'website',
  })
}

export function buildHomeJsonLd(locale: Locale): Record<string, unknown> {
  const url = getRouteUrl('/', locale)

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'ProfilePage',
        '@id': `${url}#profile`,
        url,
        name: allBundles[locale].messages.meta.title,
        description: allBundles[locale].messages.meta.description,
        inLanguage: locale,
        mainEntity: {
          '@id': `${SITE.url}/#person`,
        },
      },
      {
        '@type': 'Person',
        '@id': `${SITE.url}/#person`,
        name: SITE.author,
        alternateName: [
          'Adrián Montes',
          'Adrian Montes',
          'Adrián Montes Linares',
          'Adrian Montes Linares',
          'aMonteSl',
        ],
        givenName: 'Adrián',
        familyName: 'Montes Linares',
        jobTitle: ['Telematics Engineer', 'Software Engineer'],
        description: getPersonDescription(),
        url: SITE.url,
        email: LINKS.email,
        image: absoluteUrl('/images/profile/hero-320@2x.jpg'),
        sameAs: [LINKS.github, LINKS.linkedin, LINKS.urjcProfile, LINKS.orcid, LINKS.googleScholar],
        worksFor: {
          '@type': 'CollegeOrUniversity',
          name: 'Universidad Rey Juan Carlos',
          url: 'https://www.urjc.es',
        },
        alumniOf: {
          '@type': 'EducationalOrganization',
          name: 'Universidad Rey Juan Carlos',
          url: 'https://www.urjc.es',
        },
        affiliation: {
          '@type': 'EducationalOrganization',
          name: 'Universidad Politécnica de Madrid',
          alternateName: 'UPM',
          url: LINKS.upm,
        },
        hasCredential: [
          {
            '@type': 'EducationalOccupationalCredential',
            name: 'Oxford Test of English Advanced - CEFR C1',
            credentialCategory: 'Language certificate',
            educationalLevel: 'CEFR C1',
            dateCreated: '2026-09-04',
            recognizedBy: {
              '@type': 'Organization',
              name: 'Oxford University Press',
              url: 'https://www.oxfordtestofenglish.com',
            },
          },
          {
            '@type': 'EducationalOccupationalCredential',
            name: "Bachelor's Degree in Telematics Engineering",
            credentialCategory: 'degree',
            dateCreated: '2026-01',
            recognizedBy: {
              '@type': 'EducationalOrganization',
              name: 'Universidad Rey Juan Carlos',
              url: 'https://www.urjc.es',
            },
          },
        ],
        knowsLanguage: ['es', 'en'],
        award: ['Distinguished Artifact Award — IEEE VISSOFT 2025 (Code-XR)'],
        knowsAbout: [
          'TypeScript',
          'React',
          'Next.js',
          'Node.js',
          'WebXR',
          'Software Engineering',
          'Data Visualization',
          'Azure',
          'Machine Learning',
          'Big Data',
          'Cloud Infrastructure',
          'Linux',
          'Prompt Engineering',
          'Model Context Protocol (MCP)',
        ],
      },
      {
        '@type': 'WebSite',
        '@id': `${SITE.url}/#website`,
        url: SITE.url,
        name: SITE.name,
        description: allBundles[defaultLocale].messages.meta.description,
        publisher: {
          '@id': `${SITE.url}/#person`,
        },
        inLanguage: [...locales],
      },
    ],
  }
}

export function buildProjectJsonLd(
  project: Project,
  locale: Locale,
  image: string,
): Record<string, unknown> {
  const url = getRouteUrl(`/projects/${project.slug}`, locale)
  const { title, summary: description } = getProjectText(project, locale, allBundles[locale].projects)
  const type = project.slug === 'code-xr' ? 'SoftwareApplication' : 'CreativeWork'

  const work = {
    '@type': type,
    '@id': `${url}#project`,
    name: title,
    description,
    url,
    image: absoluteUrl(image),
    author: {
      '@id': `${SITE.url}/#person`,
      '@type': 'Person',
      name: SITE.author,
    },
    inLanguage: locale,
    sameAs: [project.repoUrl, project.demoUrl].filter(Boolean),
    ...(project.slug === 'code-xr'
      ? {
          applicationCategory: 'DeveloperApplication',
          operatingSystem: 'Visual Studio Code',
          downloadUrl: LINKS.codeXrMarketplace,
          citation: LINKS.codeXrDoi,
          award: 'Distinguished Artifact Award, IEEE VISSOFT 2025',
        }
      : {}),
  }

  // Google shows this path in place of the address
  const breadcrumb = {
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: SITE.author, item: getRouteUrl('/', locale) },
      { '@type': 'ListItem', position: 2, name: title, item: url },
    ],
  }

  return {
    '@context': 'https://schema.org',
    '@graph': [work, breadcrumb],
  }
}
