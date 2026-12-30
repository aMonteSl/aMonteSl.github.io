import { MetadataRoute } from 'next'
import { FOSDEM_TALK } from '@/content/talk'
import { getProjects } from '@/features/projects'
import { absoluteUrl, LAST_MODIFIED } from '@/lib/seo'
import { defaultLocale, locales, localizePath, type Locale } from '@/i18n'

export const dynamic = 'force-static'

function localizedEntry(
  pathname: string,
  locale: Locale,
  priority: number,
  changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency'],
): MetadataRoute.Sitemap[number] {
  return {
    url: absoluteUrl(localizePath(pathname, locale)),
    lastModified: LAST_MODIFIED,
    changeFrequency,
    priority,
    alternates: {
      languages: {
        ...Object.fromEntries(locales.map((other) => [other, absoluteUrl(localizePath(pathname, other))])),
        'x-default': absoluteUrl(localizePath(pathname, defaultLocale)),
      },
    },
  }
}

export default function sitemap(): MetadataRoute.Sitemap {
  const staticPages = locales.flatMap((locale) => [
    localizedEntry('/', locale, 1, 'monthly'),
    localizedEntry('/uses', locale, 0.5, 'monthly'),
    localizedEntry(FOSDEM_TALK.path, locale, 0.7, 'monthly'),
  ])

  const projectPages = getProjects().flatMap((project) =>
    locales.map((locale) =>
      localizedEntry(`/projects/${project.slug}`, locale, 0.7, 'monthly'),
    ),
  )

  return [...staticPages, ...projectPages]
}
