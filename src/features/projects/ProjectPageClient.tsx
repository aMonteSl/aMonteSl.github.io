'use client'

import { useMemo, useState } from 'react'
import { ActionLink, Label } from '@/components/ui/sheet'
import { FrameGallery } from '@/components/ui/FrameGallery'
import { localizeHash, localizePath, useLocale, useTranslations } from '@/i18n'
import { PageBar } from '@/features/navigation'
import { useScrollReveal } from '@/lib/hooks/useScrollReveal'
import { cn } from '@/lib/utils'
import { getProjects } from './data'
import {
  buildProjectDetailLinks,
  getAdjacentProjects,
  getLocalizedProjectDetail,
  getProjectDoi,
  type LocalizedProjectRelease,
  type LocalizedProjectReleaseFeature,
} from './detail'
import type { Project } from './types'
import { getLocalizedProjectTitle, getProjectImagePaths } from './types'

/** youtu.be/<id> and youtube.com/watch?v=<id> both reduce to the embeddable id. */
function getYoutubeId(url: string): string | null {
  const match = /(?:youtu\.be\/|[?&]v=|\/embed\/)([A-Za-z0-9_-]{6,})/.exec(url)
  return match?.[1] ?? null
}

function BlockHeading({ index, children, id }: { index: string; children: React.ReactNode; id: string }) {
  return (
    <div className="col-span-12 lg:col-span-3">
      <h2 id={id} className="label lg:sticky lg:top-24">
        <span className="text-[var(--accent)]">{index}</span>
        <span className="mx-2 text-[var(--fg-faint)]">/</span>
        {children}
      </h2>
    </div>
  )
}

function ReleaseFeature({ feature, position }: { feature: LocalizedProjectReleaseFeature; position: number }) {
  const t = useTranslations('projects')
  const [isPlaying, setIsPlaying] = useState(false)
  const videoId = feature.videoUrl ? getYoutubeId(feature.videoUrl) : null

  return (
    <li className="grid grid-cols-12 gap-x-4 gap-y-4 border-b border-[var(--rule)] py-8 sm:gap-x-6">
      <span className="col-span-2 font-mono text-xs text-[var(--fg-faint)] sm:col-span-1">{String(position).padStart(2, '0')}</span>
      <div className="col-span-10 sm:col-span-11 lg:col-span-6">
        <h3 className="text-xl font-medium leading-snug text-[var(--fg)] sm:text-2xl">{feature.title}</h3>
        <p className="mt-3 text-pretty text-[0.95rem] leading-relaxed text-[var(--fg-muted)]">{feature.description}</p>
        {feature.bullets.length > 0 && (
          <ul className="mt-4 space-y-2">
            {feature.bullets.map((bullet) => (
              <li key={bullet} className="flex gap-3 text-sm leading-relaxed text-[var(--fg-muted)]">
                <span className="mt-[0.6em] h-px w-3 shrink-0 bg-[var(--copper)]" aria-hidden="true" />
                {bullet}
              </li>
            ))}
          </ul>
        )}
        <div className="mt-5 flex flex-wrap gap-x-6">
          {videoId && !isPlaying && (
            <button
              type="button"
              onClick={() => setIsPlaying(true)}
              className="inline-flex min-h-11 items-center gap-2 font-mono text-[0.75rem] uppercase tracking-[0.08em] text-[var(--accent)] hover:text-[var(--fg)]"
            >
              <span aria-hidden="true">▶</span> {t('release.watch')}
            </button>
          )}
          {feature.docsUrl && (
            <ActionLink variant="text" href={feature.docsUrl} target="_blank" rel="noopener noreferrer" arrow="up-right">
              {t('release.docs')}
            </ActionLink>
          )}
        </div>
      </div>
      {videoId && isPlaying && (
        <div className="col-span-12 lg:col-span-5">
          <div className="aspect-video border border-[var(--rule)] bg-black">
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1`}
              title={feature.title}
              allow="autoplay; encrypted-media; picture-in-picture"
              allowFullScreen
              className="h-full w-full"
            />
          </div>
          <div className="mt-2 flex justify-between gap-4">
            <button type="button" onClick={() => setIsPlaying(false)} className="label min-h-11 hover:text-[var(--accent)]">
              × {t('release.close')}
            </button>
            {feature.videoUrl && (
              <ActionLink variant="text" href={feature.videoUrl} target="_blank" rel="noopener noreferrer" arrow="up-right">
                {t('release.youtube')}
              </ActionLink>
            )}
          </div>
        </div>
      )}
    </li>
  )
}

function ReleaseBlock({ release }: { release: LocalizedProjectRelease }) {
  const t = useTranslations('projects')

  return (
    <section data-reveal aria-labelledby="release-title" className="grid grid-cols-12 gap-x-4 gap-y-6 border-t border-[var(--rule-strong)] pt-5 sm:gap-x-6">
      <BlockHeading index="§02" id="release-title">{release.title}</BlockHeading>
      <div className="col-span-12 lg:col-span-9">
        <p className="display text-[clamp(2.25rem,4.5vw,4rem)] text-[var(--fg)]">{release.codename ?? `v${release.version}`}</p>
        <p className="label mt-3">v{release.version} — {release.date}</p>
        <p className="mt-6 max-w-3xl text-pretty text-base leading-relaxed text-[var(--fg-muted)] sm:text-lg">{release.intro}</p>
        <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2">
          {release.tutorialUrl && (
            <ActionLink variant="line" href={release.tutorialUrl} target="_blank" rel="noopener noreferrer" arrow="up-right">
              {t('release.tutorial')}
            </ActionLink>
          )}
          {release.writtenTutorialUrl && (
            <ActionLink variant="text" href={release.writtenTutorialUrl} target="_blank" rel="noopener noreferrer" arrow="up-right">
              {t('release.writtenTutorial')}
            </ActionLink>
          )}
        </div>
        <ol className="mt-10 border-t border-[var(--rule)]">
          {release.features.map((feature, index) => (
            <ReleaseFeature key={feature.id} feature={feature} position={index + 1} />
          ))}
        </ol>
      </div>
    </section>
  )
}

export function ProjectPageClient({ project }: { project: Project }) {
  const t = useTranslations('projects')
  const { locale } = useLocale()
  useScrollReveal()

  const projects = useMemo(() => getProjects(), [])
  const { prev, next } = getAdjacentProjects(project.slug, projects)
  const content = getLocalizedProjectDetail(project, locale)
  const title = getLocalizedProjectTitle(project, locale)
  const images = getProjectImagePaths(project)
  const hasImages = !images[0]?.endsWith('placeholder.svg')
  const doi = getProjectDoi(project)
  const typeLabel = project.type ? t(`types.${project.type}`) : undefined
  const links = buildProjectDetailLinks(project, {
    repo: t('links.repo'),
    web: t('links.web'),
    marketplace: t('links.marketplace'),
    doi: t('links.doi'),
    ieee: t('links.ieee'),
    award: t('links.award'),
    certificate: t('links.certificate'),
  })
  const position = projects.findIndex((item) => item.slug === project.slug) + 1
  const narrative = content.detailSummary.split('\n').filter(Boolean)

  const facts = [
    typeLabel && { label: t('quickFacts.type'), value: typeLabel },
    { label: t('quickFacts.period'), value: project.period },
    content.status && { label: t('quickFacts.status'), value: content.status },
    doi && { label: t('publication'), value: doi.venue },
  ].filter(Boolean) as Array<{ label: string; value: string }>

  const sectionIndex = content.release ? 3 : 2

  return (
    <>
      <PageBar
        backHref={localizeHash('#projects', locale)}
        backLabel={t('back')}
        title={
          <>
            <span className="text-[var(--accent)]">{t('caseFile')} {String(position).padStart(2, '0')}</span>
            <span className="mx-2 text-[var(--fg-faint)]">—</span>
            {title}
          </>
        }
      />

      <article className="mx-auto w-full max-w-[90rem] px-gutter pb-24 pt-10 sm:pt-14">
        {/* Title block */}
        <header className="grid grid-cols-12 gap-x-4 gap-y-8 sm:gap-x-6">
          <div className="rise col-span-12 lg:col-span-8">
            <Label as="p">
              <span className="text-[var(--accent)]">{t('caseFile')} {String(position).padStart(2, '0')}</span>
              {typeLabel && <><span className="mx-2 text-[var(--fg-faint)]">/</span>{typeLabel}</>}
            </Label>
            <h1 className="display mt-5 text-balance text-[clamp(3.25rem,9vw,8.5rem)] text-[var(--fg)]">{title}</h1>
          </div>
          <div className="rise col-span-12 flex flex-col justify-end [animation-delay:120ms] lg:col-span-4">
            <p className="text-pretty text-base leading-relaxed text-[var(--fg-muted)]">{content.summary}</p>
            {content.badges && content.badges.length > 0 && (
              <p className="mt-4 font-mono text-[0.7rem] uppercase tracking-[0.05em] text-[var(--accent)]">{content.badges.join(' / ')}</p>
            )}
          </div>
        </header>

        <div className="mt-12 grid grid-cols-12 gap-x-4 gap-y-10 sm:gap-x-6 lg:mt-16">
          <div className="rise col-span-12 [animation-delay:180ms] lg:col-span-8">
            {hasImages ? (
              <FrameGallery images={images} title={title} groupLabel={t('gallery')} priority />
            ) : (
              <div className="crop-marks grid aspect-[16/10] place-items-center bg-[var(--surface)]">
                <span className="display text-[clamp(4rem,12vw,10rem)] text-[var(--copper)]" aria-hidden="true">
                  {title.split(' ')[0]}
                </span>
              </div>
            )}
          </div>

          <aside className="rise col-span-12 [animation-delay:240ms] lg:col-span-4">
            <dl className="border-t border-[var(--rule-strong)]">
              {facts.map((fact) => (
                <div key={fact.label} className="grid grid-cols-[7.5rem_minmax(0,1fr)] gap-4 border-b border-[var(--rule)] py-3">
                  <dt className="label">{fact.label}</dt>
                  <dd className="text-sm text-[var(--fg)]">{fact.value}</dd>
                </div>
              ))}
              {doi && (
                <div className="grid grid-cols-[7.5rem_minmax(0,1fr)] gap-4 border-b border-[var(--rule)] py-3">
                  <dt className="label">DOI</dt>
                  <dd className="font-mono text-xs text-[var(--fg)]">
                    <a href={doi.url} target="_blank" rel="noopener noreferrer" className="ink-link break-all">{doi.code}</a>
                  </dd>
                </div>
              )}
            </dl>

            {links.length > 0 && (
              <>
                <p className="label mt-8">{t('linksTitle')}</p>
                <ul className="mt-2">
                  {links.map((link) => (
                    <li key={link.url} className="border-b border-[var(--rule)]">
                      <a
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group flex min-h-11 items-center justify-between gap-3 text-sm text-[var(--fg)] transition-colors hover:text-[var(--accent)]"
                      >
                        {link.label}
                        <span className="text-[var(--fg-faint)] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[var(--accent)]" aria-hidden="true">↗</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </aside>
        </div>

        <div className="mt-20 space-y-20 sm:mt-28 sm:space-y-28">
          {/* Narrative + role */}
          <section data-reveal aria-labelledby="narrative-title" className="grid grid-cols-12 gap-x-4 gap-y-6 border-t border-[var(--rule-strong)] pt-5 sm:gap-x-6">
            <BlockHeading index="§01" id="narrative-title">{t('detail.summaryTitle')}</BlockHeading>
            <div className="col-span-12 lg:col-span-9">
              <div className="space-y-5 text-pretty text-[1.02rem] leading-relaxed text-[var(--fg-muted)] [&>p:first-child]:text-[var(--fg)] md:columns-2 md:gap-10 md:space-y-0 md:[&>p+p]:mt-5">
                {narrative.map((paragraph) => (
                  <p key={paragraph.slice(0, 32)}>{paragraph}</p>
                ))}
              </div>
              <div className="mt-12 border-l border-[var(--copper)] pl-6">
                <h3 className="label">{t('role')}</h3>
                <p className="mt-3 max-w-3xl text-pretty text-base leading-relaxed text-[var(--fg)]">{content.role}</p>
                {project.supervisorName && project.supervisorUrl && (
                  <a href={project.supervisorUrl} target="_blank" rel="noopener noreferrer" className="ink-link mt-3 inline-block text-sm text-[var(--fg-muted)]">
                    {project.supervisorName} ↗
                  </a>
                )}
              </div>
            </div>
          </section>

          {content.release && <ReleaseBlock release={content.release} />}

          {content.milestones.length > 0 && (
            <section data-reveal aria-labelledby="milestones-title" className="grid grid-cols-12 gap-x-4 gap-y-6 border-t border-[var(--rule-strong)] pt-5 sm:gap-x-6">
              <BlockHeading index={`§${String(sectionIndex).padStart(2, '0')}`} id="milestones-title">{t('detail.milestones')}</BlockHeading>
              <ol className="col-span-12 lg:col-span-9">
                {content.milestones.map((milestone) => (
                  <li key={milestone.version} className="grid grid-cols-12 gap-x-4 gap-y-2 border-b border-[var(--rule)] py-6 sm:gap-x-6">
                    <div className="col-span-12 sm:col-span-3">
                      <p className="display text-4xl text-[var(--accent)]">v{milestone.version}</p>
                      <p className="label mt-1">{milestone.date}</p>
                    </div>
                    <div className="col-span-12 sm:col-span-9">
                      <h3 className="text-lg font-medium text-[var(--fg)]">{milestone.title}</h3>
                      <p className="mt-2 text-pretty text-[0.95rem] leading-relaxed text-[var(--fg-muted)]">{milestone.description}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          )}

          <section data-reveal aria-labelledby="tech-title" className="grid grid-cols-12 gap-x-4 gap-y-6 border-t border-[var(--rule-strong)] pt-5 sm:gap-x-6">
            <BlockHeading index={`§${String(sectionIndex + (content.milestones.length > 0 ? 1 : 0)).padStart(2, '0')}`} id="tech-title">
              {t('tech')}
            </BlockHeading>
            <ul className="col-span-12 flex flex-wrap gap-x-8 gap-y-3 lg:col-span-9">
              {project.tech.map((tech) => (
                <li key={tech} className="display text-[clamp(1.6rem,2.6vw,2.4rem)] text-[var(--fg)]">{tech}</li>
              ))}
            </ul>
          </section>
        </div>

        {/* Previous / next */}
        <nav aria-label={t('navigation.label')} className="mt-24 grid grid-cols-2 border-t border-[var(--rule-strong)]">
          {[prev, next].map((item, index) =>
            item ? (
              <a
                key={item.slug}
                href={localizePath(`/projects/${item.slug}`, locale)}
                className={cn('group flex flex-col gap-2 py-6', index === 1 ? 'items-end border-l border-[var(--rule)] pl-4 text-right' : 'pr-4')}
              >
                <span className="label">{index === 0 ? `← ${t('navigation.prev')}` : `${t('navigation.next')} →`}</span>
                <span className="display text-[clamp(1.6rem,3.6vw,3rem)] text-[var(--fg)] transition-colors group-hover:text-[var(--accent)]">
                  {getLocalizedProjectTitle(item, locale)}
                </span>
              </a>
            ) : (
              <span key={index} className={cn(index === 1 && 'border-l border-[var(--rule)]')} />
            )
          )}
        </nav>
      </article>
    </>
  )
}
