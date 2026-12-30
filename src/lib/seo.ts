import type { Metadata } from 'next'
import { LINKS, SITE } from '@/lib/constants'
import { defaultLocale, localeInfo, locales, localizePath, type Locale } from '@/i18n'
import { allBundles } from '@/i18n/bundles/all'
import { FOSDEM_TALK } from '@/content/talk'
import { getProjectText, type Project } from '@/features/projects'
import { isUpcomingEntry } from '@/features/journey/timelineMath'
import { BUILD_DATE, CURRENT_ROLE_ID, JOURNEY_ENTRIES } from '@/content/journey'

export const OG_IMAGE = '/images/og/portfolio.png'
export const LAST_MODIFIED = '2026-12-07'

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
  image = OG_IMAGE,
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
    title: `Uses | ${SITE.author}`,
    description: allBundles[locale].messages.uses.metaDescription,
  })
}

export function buildTalkMetadata(locale: Locale): Metadata {
  return buildPageMetadata({
    locale,
    pathname: FOSDEM_TALK.path,
    title: `${FOSDEM_TALK.title} | ${FOSDEM_TALK.event}`,
    description: allBundles[locale].messages.talk.metaDescription,
    image: FOSDEM_TALK.image,
    type: 'article',
  })
}

export function buildTalkJsonLd(locale: Locale): Record<string, unknown> {
  const url = getRouteUrl(FOSDEM_TALK.path, locale)
  const { title, subtitle, start, end, room, speakers, image, links, videoUrl } = FOSDEM_TALK
  const venue = {
    '@type': 'Place',
    name: 'Université libre de Bruxelles, Campus du Solbosch',
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Avenue Franklin D. Roosevelt 50',
      postalCode: '1050',
      addressLocality: 'Brussels',
      addressCountry: 'BE',
    },
  }

  return {
    '@context': 'https://schema.org',
    '@type': 'EducationEvent',
    '@id': `${absoluteUrl(localizePath(FOSDEM_TALK.path, defaultLocale))}#event`,
    name: `${title}: ${subtitle}`,
    description: allBundles[locale].messages.talk.metaDescription,
    url,
    image: absoluteUrl(image),
    startDate: start,
    endDate: end,
    eventStatus: 'https://schema.org/EventScheduled',
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    isAccessibleForFree: true,
    location: { ...venue, name: `${venue.name}, ${room}` },
    performer: speakers.map((name) => ({
      '@type': 'Person',
      ...(name === SITE.author ? { '@id': `${SITE.url}/#person`, url: SITE.url } : {}),
      name,
    })),
    organizer: { '@type': 'Organization', name: 'FOSDEM', url: 'https://fosdem.org/' },
    superEvent: {
      '@type': 'Event',
      name: FOSDEM_TALK.event,
      url: 'https://fosdem.org/2027/',
      startDate: '2027-01-30',
      endDate: '2027-01-31',
      location: venue,
    },
    sameAs: [links.programme],
    ...(videoUrl ? { recordedIn: { '@type': 'VideoObject', name: title, url: videoUrl } } : {}),
  }
}

export function buildProjectMetadata(
  project: Project,
  locale: Locale,
  image?: string,
): Metadata {
  const { title, summary: description } = getProjectText(project, locale, allBundles[locale].projects)

  return buildPageMetadata({
    locale,
    pathname: `/projects/${project.slug}`,
    title: `${title} | ${SITE.author}`,
    description,
    image,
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
        image: absoluteUrl('/images/profile/hero-320.jpg'),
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
        description: allBundles[locale].messages.meta.description,
        publisher: {
          '@id': `${SITE.url}/#person`,
        },
        inLanguage: locale,
      },
    ],
  }
}

export function buildProjectJsonLd(
  project: Project,
  locale: Locale,
  image?: string,
): Record<string, unknown> {
  const url = getRouteUrl(`/projects/${project.slug}`, locale)
  const { title, summary: description } = getProjectText(project, locale, allBundles[locale].projects)
  const type = project.slug === 'code-xr' ? 'SoftwareApplication' : 'CreativeWork'

  return {
    '@context': 'https://schema.org',
    '@type': type,
    '@id': `${url}#project`,
    name: title,
    description,
    url,
    image: absoluteUrl(image || OG_IMAGE),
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
}
