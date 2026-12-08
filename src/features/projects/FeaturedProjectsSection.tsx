'use client'

import { useMemo } from 'react'
import { FrameGallery } from '@/components/ui/FrameGallery'
import { ActionLink, Label, SheetSection } from '@/components/ui/sheet'
import { localizePath, useLocale, useTranslations } from '@/i18n'
import { LINKS, PLACEHOLDER_IMAGE } from '@/lib/constants'
import { marketplaceStats } from '@/content/marketplaceStats.generated'
import { cn } from '@/lib/utils'
import { getLocalizedProjects, getProjectBySlug } from './data'
import { getLocalizedProjectDetail } from './detail'

type LocalizedListProject = ReturnType<typeof getLocalizedProjects>[number]

/** Gallery frames shown on the case file: the first image plus a few telling views */
const CASE_FILE_FRAMES = 4

function SlashList({ items, className }: { items: string[]; className?: string }) {
  return (
    <ul className={cn('flex flex-wrap gap-x-2.5 gap-y-1 font-mono text-[0.7rem] uppercase tracking-[0.05em] text-[var(--fg-soft)]', className)}>
      {items.map((item, index) => (
        <li key={item} className="flex items-center gap-2.5">
          {index > 0 && <span className="text-[var(--copper)]" aria-hidden="true">/</span>}
          {item}
        </li>
      ))}
    </ul>
  )
}

function CaseFile({ project }: { project: LocalizedListProject }) {
  const t = useTranslations('projects')
  const { locale } = useLocale()
  const source = getProjectBySlug(project.slug)
  const release = source ? getLocalizedProjectDetail(source, locale).release : undefined
  const downloadsValue = marketplaceStats.codeXr.displayDownloads.replace('+', '')
  const downloads = t('downloads', { count: locale === 'es' ? `+${downloadsValue}` : `${downloadsValue}+` })
  const detailHref = localizePath(`/projects/${project.slug}`, locale)

  const facts = [
    { label: t('quickFacts.type'), value: project.type ? t(`types.${project.type}`) : '—' },
    { label: t('quickFacts.period'), value: project.period },
    release && { label: t('latestRelease'), value: `v${release.version} — ${release.codename ?? release.date}` },
    { label: 'Marketplace', value: downloads },
    { label: t('publication'), value: t('publicationVenue') },
  ].filter(Boolean) as Array<{ label: string; value: string }>

  return (
    <article data-reveal className="grid grid-cols-12 gap-x-4 gap-y-10 sm:gap-x-6" aria-labelledby={`project-${project.slug}`}>
      <div className="col-span-12 lg:col-span-7">
        <FrameGallery
          images={project.imagePaths.slice(0, CASE_FILE_FRAMES)}
          title={project.title}
          groupLabel={t('gallery')}
          stamp={`${t('award')} · VISSOFT 2025`}
        />
      </div>

      <div className="col-span-12 flex flex-col lg:col-span-5 lg:pl-6">
        <Label>
          <span className="text-[var(--accent)]">{t('caseFile')} 01</span>
          <span className="mx-2 text-[var(--fg-faint)]">/</span>
          {project.status}
        </Label>
        <h3 id={`project-${project.slug}`} className="display mt-4 text-[clamp(3.5rem,7vw,6rem)] text-[var(--fg)]">
          {project.title}
        </h3>
        <p className="mt-6 text-pretty text-[0.975rem] leading-relaxed text-[var(--fg-muted)]">{project.summary}</p>

        <dl className="mt-8 border-t border-[var(--rule-strong)]">
          {facts.map((fact) => (
            <div key={fact.label} className="grid grid-cols-[8.5rem_minmax(0,1fr)] gap-4 border-b border-[var(--rule)] py-2.5">
              <dt className="label">{fact.label}</dt>
              <dd className="text-sm text-[var(--fg)]">{fact.value}</dd>
            </div>
          ))}
          <div className="grid grid-cols-[8.5rem_minmax(0,1fr)] gap-4 border-b border-[var(--rule)] py-2.5">
            <dt className="label">DOI</dt>
            <dd className="font-mono text-xs text-[var(--fg)]">
              <a href={LINKS.codeXrDoi} target="_blank" rel="noopener noreferrer" className="ink-link break-all">
                10.1109/VISSOFT67405.2025.00034
              </a>
            </dd>
          </div>
        </dl>

        <SlashList items={project.tags} className="mt-6" />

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
        </div>
      </div>
    </article>
  )
}

function WorkRow({ project, position }: { project: LocalizedListProject; position: number }) {
  const t = useTranslations('projects')
  const { locale } = useLocale()
  const cover = project.imagePaths[0]
  const hasImage = cover && cover !== PLACEHOLDER_IMAGE
  const detailHref = localizePath(`/projects/${project.slug}`, locale)

  return (
    <li data-reveal className="group relative border-b border-[var(--rule)]">
      <div className="grid grid-cols-12 items-start gap-x-4 gap-y-3 py-7 sm:gap-x-6 sm:py-9">
        <span className="col-span-2 pt-2 font-mono text-xs text-[var(--fg-faint)] transition-colors group-hover:text-[var(--accent)] sm:col-span-1">
          {String(position).padStart(2, '0')}
        </span>

        <div className="col-span-10 sm:col-span-7 lg:col-span-6">
          <h4 className="display text-[clamp(2rem,4.2vw,3.5rem)] text-[var(--fg)] transition-colors group-hover:text-[var(--accent)]">
            {/* The whole row is the link target, via the stretched pseudo-element */}
            <a href={detailHref} className="after:absolute after:inset-0 after:content-['']">
              {project.title}
            </a>
          </h4>
          <p className="mt-3 line-clamp-3 max-w-2xl text-pretty text-sm leading-relaxed text-[var(--fg-muted)]">{project.summary}</p>
          <SlashList items={project.tags.slice(0, 5)} className="mt-4" />
        </div>

        <div className="col-span-10 col-start-3 flex flex-col gap-1 sm:col-span-4 sm:col-start-auto lg:col-span-2">
          <Label>{project.type ? t(`types.${project.type}`) : ''}</Label>
          <span className="text-sm text-[var(--fg)]">{project.period}</span>
          {project.status && <span className="text-xs text-[var(--accent)]">{project.status}</span>}
        </div>

        <div className="pointer-events-none col-span-12 hidden lg:col-span-3 lg:block">
          <div className="aspect-[4/3] overflow-hidden border border-[var(--rule)] bg-[var(--surface)]">
            {hasImage ? (
              // eslint-disable-next-line @next/next/no-img-element -- static export, images ship pre-optimised
              <img
                src={cover}
                alt=""
                loading="lazy"
                decoding="async"
                className="pointer-events-none h-full w-full object-cover opacity-70 grayscale transition duration-500 group-hover:scale-[1.03] group-hover:opacity-100 group-hover:grayscale-0"
              />
            ) : (
              <span className="display grid h-full w-full place-items-center text-5xl text-[var(--copper)]" aria-hidden="true">
                {project.title.split(' ')[0]}
              </span>
            )}
          </div>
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
    <SheetSection id="projects" index="02" kicker={t('kicker')} title={t('title')} intro={t('subtitle')}>
      {featured && <CaseFile project={featured} />}

      {rest.length > 0 && (
        <div className="mt-24 sm:mt-28">
          <div className="flex items-baseline justify-between border-b border-[var(--rule-strong)] pb-3">
            <Label as="h3">{t('moreWork')}</Label>
            <Label>{String(rest.length).padStart(2, '0')}</Label>
          </div>
          <ol>
            {rest.map((project, index) => (
              <WorkRow key={project.slug} project={project} position={index + 2} />
            ))}
          </ol>
        </div>
      )}
    </SheetSection>
  )
}
