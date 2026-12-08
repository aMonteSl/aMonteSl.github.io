'use client'

import { useMemo } from 'react'
import { FrameGallery } from '@/components/ui/FrameGallery'
import { ActionLink, ArrowGlyph, Chapter, ChipList } from '@/components/ui/sheet'
import { localizePath, useLocale, useTranslations } from '@/i18n'
import { LINKS, PLACEHOLDER_IMAGE } from '@/lib/constants'
import { marketplaceStats } from '@/content/marketplaceStats.generated'
import { getLocalizedProjects, getProjectBySlug } from './data'
import { getLocalizedProjectDetail } from './detail'

type LocalizedListProject = ReturnType<typeof getLocalizedProjects>[number]

/** Gallery frames shown on the featured project: the first image plus a few telling views */
const FEATURED_FRAMES = 4

function FeaturedProject({ project }: { project: LocalizedListProject }) {
  const t = useTranslations('projects')
  const { locale } = useLocale()
  const source = getProjectBySlug(project.slug)
  const release = source ? getLocalizedProjectDetail(source, locale).release : undefined
  const downloadsValue = marketplaceStats.codeXr.displayDownloads.replace('+', '')
  const downloads = t('downloads', { count: locale === 'es' ? `+${downloadsValue}` : `${downloadsValue}+` })
  const detailHref = localizePath(`/projects/${project.slug}`, locale)

  const facts = [
    { label: t('quickFacts.period'), value: project.period },
    release && { label: t('latestRelease'), value: `v${release.version}` },
    { label: 'Marketplace', value: downloads },
    { label: t('publication'), value: t('publicationVenue') },
  ].filter(Boolean) as Array<{ label: string; value: string }>

  return (
    <article data-reveal aria-labelledby={`project-${project.slug}`}>
      <FrameGallery
        images={project.imagePaths.slice(0, FEATURED_FRAMES)}
        title={project.title}
        groupLabel={t('gallery')}
        stamp={`${t('award')} · VISSOFT 2025`}
      />

      <div className="mt-8">
        <p className="label">
          {project.type ? t(`types.${project.type}`) : ''}
          {project.status && <span className="text-[var(--success)] normal-case tracking-normal"> · {project.status}</span>}
        </p>
        <h3 id={`project-${project.slug}`} className="display mt-2 text-[clamp(2.4rem,4.6vw,3.6rem)] text-[var(--fg)]">
          {project.title}
        </h3>
        <p className="mt-4 max-w-2xl text-pretty text-[0.975rem] leading-[1.75] text-[var(--fg-muted)]">{project.summary}</p>

        <dl className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-[var(--rule)] bg-[var(--rule)] md:grid-cols-4">
          {facts.map((fact) => (
            <div key={fact.label} className="bg-[var(--bg)] p-4">
              <dt className="label">{fact.label}</dt>
              <dd className="mt-1.5 text-sm leading-snug text-[var(--fg)]">{fact.value}</dd>
            </div>
          ))}
        </dl>

        <ChipList items={project.tags} className="mt-6" />

        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
          <ActionLink variant="solid" href={detailHref}>
            {t('ctaAll')}
          </ActionLink>
          <ActionLink variant="text" href={project.repoUrl} target="_blank" rel="noopener noreferrer" arrow="up-right">
            {t('links.repo')}
          </ActionLink>
          <ActionLink variant="text" href={LINKS.codeXrMarketplace} target="_blank" rel="noopener noreferrer" arrow="up-right">
            {t('links.marketplace')}
          </ActionLink>
          <ActionLink variant="text" href={LINKS.codeXrDoi} target="_blank" rel="noopener noreferrer" arrow="up-right">
            DOI
          </ActionLink>
        </div>
      </div>
    </article>
  )
}

function ProjectCard({ project }: { project: LocalizedListProject }) {
  const t = useTranslations('projects')
  const { locale } = useLocale()
  const cover = project.imagePaths[0]
  const hasImage = cover && cover !== PLACEHOLDER_IMAGE
  const detailHref = localizePath(`/projects/${project.slug}`, locale)

  return (
    <li data-reveal className="dim-item">
      <div className="group relative grid gap-4 rounded-2xl py-6 sm:grid-cols-12 sm:gap-6 lg:-mx-6 lg:px-6 lg:hover:bg-[var(--surface)]">
        <div className="pointer-events-none order-2 sm:order-1 sm:col-span-4">
          <div className="aspect-[16/10] overflow-hidden rounded-xl border border-[var(--rule)] bg-[var(--surface)]">
            {hasImage ? (
              // eslint-disable-next-line @next/next/no-img-element -- static export, images ship pre-optimised
              <img
                src={cover}
                alt=""
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover opacity-80 transition duration-500 group-hover:scale-[1.03] group-hover:opacity-100"
              />
            ) : (
              <span className="display grid h-full w-full place-items-center text-4xl text-[var(--copper)]" aria-hidden="true">
                {project.title.split(' ')[0]}
              </span>
            )}
          </div>
        </div>

        <div className="order-1 sm:order-2 sm:col-span-8">
          <p className="label">
            {project.type ? t(`types.${project.type}`) : ''} · {project.period}
          </p>
          <h3 className="mt-1.5 text-lg font-medium leading-snug text-[var(--fg)]">
            {/* The whole card is the link target, via the stretched pseudo-element */}
            <a
              href={detailHref}
              className="inline-flex items-baseline gap-1.5 transition-colors after:absolute after:inset-0 after:rounded-2xl after:content-[''] group-hover:text-[var(--accent)]"
            >
              {project.title}
              <ArrowGlyph className="text-[0.8em] group-hover:translate-x-1" />
            </a>
          </h3>
          {project.status && <p className="mt-0.5 text-sm text-[var(--accent)]">{project.status}</p>}
          <p className="mt-3 line-clamp-3 text-pretty text-sm leading-relaxed text-[var(--fg-muted)]">{project.summary}</p>
          <ChipList items={project.tags.slice(0, 5)} className="mt-4" />
        </div>
      </div>
    </li>
  )
}

export function FeaturedProjectsSection() {
  const t = useTranslations('projects')
  const { locale } = useLocale()
  const projects = useMemo(() => getLocalizedProjects(locale), [locale])
  const [featured, ...rest] = projects

  return (
    <Chapter id="projects" kicker={t('kicker')} title={t('title')} intro={t('subtitle')}>
      {featured && <FeaturedProject project={featured} />}

      {rest.length > 0 && (
        <div className="mt-16">
          <h3 className="label">{t('moreWork')}</h3>
          <ol className="dim-list mt-2">
            {rest.map((project) => (
              <ProjectCard key={project.slug} project={project} />
            ))}
          </ol>
        </div>
      )}
    </Chapter>
  )
}
