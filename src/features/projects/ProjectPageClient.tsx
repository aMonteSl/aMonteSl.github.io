'use client'

import { useEffect, useMemo } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  ArrowLeftIcon,
  Badge,
  ChevronLeftIcon,
  ChevronRightIcon,
} from '@/components/ui'
import { LanguageSwitcher } from '@/features/language'
import { whenIdle } from '@/lib/idle'
import { animateOnBack, liftImage, passImage, type Side } from '@/lib/motion'
import { localizeHash, localizePath, useLocale, useTranslations } from '@/i18n'
import { getProjects } from './data'
import {
  buildProjectDetailLinks,
  getAdjacentProjects,
  getLocalizedProjectDetail,
  getProjectDoi,
  getTypeBadgeVariant,
} from './detail'
import { ProjectDetailHero } from './components/ProjectDetailHero'
import { ProjectDetailLayout } from './components/ProjectDetailLayout'
import { ProjectDetailSummary } from './components/ProjectDetailSummary'
import { ProjectDetailFooter } from './components/ProjectDetailFooter'
import { splitProjectTitle } from './components/ProjectName'
import { ProjectNextPanel } from './components/ProjectNextPanel'
import { ProjectHighlights } from './components/ProjectHighlights'
import { ProjectMilestones } from './components/ProjectMilestones'
import { ProjectReleaseHighlights } from './components/ProjectReleaseHighlights'
import { ProjectTechRail } from './components/ProjectTechRail'
import type { Project } from './types'
import { getLocalizedProjectPeriod, getLocalizedProjectTitle, getProjectImagePaths } from './types'

/** Set when a project is opened from the panel at the end of another: going back returns the picture there */
let openedFromPanel: { from: string; to: string } | null = null

interface ProjectPageClientProps {
  project: Project
}

export function ProjectPageClient({ project }: ProjectPageClientProps) {
  const t = useTranslations('projects')
  const { locale } = useLocale()
  const router = useRouter()
  const projects = useMemo(() => getProjects(), [])
  const { prev, next } = getAdjacentProjects(project.slug, projects)
  const content = getLocalizedProjectDetail(project, locale)
  const title = getLocalizedProjectTitle(project, locale)
  const [name, rest] = splitProjectTitle(title)
  const period = getLocalizedProjectPeriod(project, locale)
  const galleryImages = getProjectImagePaths(project)
  const detailLinks = buildProjectDetailLinks(project, {
    repo: t('links.repo'),
    web: t('links.web'),
    marketplace: t('links.marketplace'),
    doi: t('links.doi'),
    ieee: t('links.ieee'),
    award: t('links.award'),
    certificate: t('links.certificate'),
  })
  const doi = getProjectDoi(project)
  const typeLabel = project.type ? t(`types.${project.type}`) : undefined

  useEffect(() => {
    router.prefetch(localizePath('/', locale))
    projects.forEach((item) => {
      if (item.slug !== project.slug) {
        router.prefetch(localizePath(`/projects/${item.slug}`, locale))
      }
    })
  }, [locale, project.slug, projects, router])

  // Back and forward buttons: the image returns to where it came from, or the page is turned
  useEffect(() => {
    // By slug: the page's project arrives from the server, it is not the same object as the one in the list
    const position = projects.findIndex((item) => item.slug === project.slug)
    const toProject = (target: Project, side: Side) => (seenAtY: number) => {
      const cameFromItsPanel = openedFromPanel?.from === target.slug && openedFromPanel.to === project.slug
      openedFromPanel = null
      if (cameFromItsPanel) liftImage(project.slug, seenAtY)
      else passImage(project.slug, openingImage(target), side, seenAtY)
    }

    return animateOnBack({
      [localizePath('/', locale)]: (seenAtY) => liftImage(project.slug, seenAtY),
      ...Object.fromEntries(
        projects
          .filter((target) => target.slug !== project.slug)
          .map((target) => [
            localizePath(`/projects/${target.slug}`, locale),
            toProject(target, projects.indexOf(target) > position ? 1 : -1),
          ])
      ),
    })
  }, [locale, project.slug, projects])

  // The pictures of the projects next to this one, ready to come in
  useEffect(
    () =>
      whenIdle(() => {
        for (const neighbour of [prev, next]) if (neighbour) new Image().src = openingImage(neighbour).src
      }),
    [prev, next]
  )

  const turnTo = (target: Project, side: Side) => {
    openedFromPanel = null
    passImage(project.slug, openingImage(target), side)
  }

  // The last project leads to the first one
  const following = next ?? projects.find((item) => item.slug !== project.slug)

  const prevTitle = prev ? getLocalizedProjectTitle(prev, locale) : undefined
  const nextTitle = next ? getLocalizedProjectTitle(next, locale) : undefined

  const nav = (
    <nav className="sticky top-0 z-30 border-b border-[var(--border)]/55 bg-[var(--bg)]/82 pt-[env(safe-area-inset-top)] backdrop-blur-xl">
      <div className="mx-auto grid w-full max-w-[110rem] grid-cols-[minmax(max-content,1fr)_minmax(0,auto)_minmax(max-content,1fr)] items-center gap-1.5 px-2 py-2 sm:gap-2 sm:px-5 sm:py-2.5 lg:px-9">
        <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
          <Link
            href={localizeHash('#projects', locale)}
            onNavigate={() => liftImage(project.slug)}
            aria-label={t('back')}
            className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-xl border border-transparent px-2.5 text-sm font-medium text-[var(--fg-muted)] transition-colors hover:border-[var(--border)]/70 hover:bg-[var(--surface)]/55 hover:text-[var(--fg)] sm:min-w-0 sm:justify-start"
          >
            <ArrowLeftIcon className="h-5 w-5 sm:h-4 sm:w-4" />
            <span className="hidden whitespace-nowrap sm:inline">{t('back')}</span>
          </Link>

          {prev && (
            <Link
              href={localizePath(`/projects/${prev.slug}`, locale)}
              onNavigate={() => turnTo(prev, -1)}
              className="inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-xl px-2 text-xs font-medium text-[var(--fg-muted)] transition-colors hover:bg-[var(--surface)]/55 hover:text-[var(--fg)] lg:min-w-0 lg:max-w-44 lg:justify-start lg:px-2.5"
              aria-label={t('navigation.prev')}
              title={prevTitle}
            >
              <ChevronLeftIcon className="h-4 w-4 shrink-0 lg:h-3.5 lg:w-3.5" />
              <span className="hidden truncate lg:inline">{prevTitle}</span>
            </Link>
          )}
        </div>

        <div className="hero-enter min-w-0 text-center">
          <p className="truncate text-sm font-semibold text-[var(--fg)]">
            {/* Phones only have room for the name; the whole title is right below, in the h1 */}
            {name}
            {rest && <span className="max-md:hidden"> — {rest}</span>}
          </p>
          <div className="mt-1 hidden items-center justify-center gap-2 sm:flex">
            {typeLabel && (
              <Badge variant={getTypeBadgeVariant(project.type)} className="px-2 py-0.5 text-[10px]">
                {typeLabel}
              </Badge>
            )}
            <span className="truncate text-[10px] font-medium uppercase tracking-[0.16em] text-[var(--fg-muted)]/70">
              {content.status ?? period}
            </span>
          </div>
        </div>

        <div className="flex min-w-0 items-center gap-1 justify-self-end sm:gap-2">
          {next && (
            <Link
              href={localizePath(`/projects/${next.slug}`, locale)}
              onNavigate={() => turnTo(next, 1)}
              className="inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-xl px-2 text-xs font-medium text-[var(--fg-muted)] transition-colors hover:bg-[var(--surface)]/55 hover:text-[var(--fg)] lg:min-w-0 lg:max-w-44 lg:justify-start lg:px-2.5"
              aria-label={t('navigation.next')}
              title={nextTitle}
            >
              <span className="hidden truncate lg:inline">{nextTitle}</span>
              <ChevronRightIcon className="h-4 w-4 shrink-0 lg:h-3.5 lg:w-3.5" />
            </Link>
          )}
          <LanguageSwitcher compact />
        </div>
      </div>
    </nav>
  )

  return (
    <>
      <ProjectDetailBackground />
      <ProjectDetailLayout
        nav={nav}
        hero={
          <ProjectDetailHero
            slug={project.slug}
            title={title}
            summary={content.summary}
            images={galleryImages}
            typeLabel={typeLabel}
            status={content.status}
            badges={content.badges}
            period={period}
            links={detailLinks}
            doi={doi}
          />
        }
        highlights={<ProjectHighlights title={t('highlights')} highlights={content.highlights} />}
        release={
          content.release ? (
            <ProjectReleaseHighlights
              release={content.release}
              watchLabel={t('release.watch')}
              tutorialLabel={t('release.tutorial')}
              writtenTutorialLabel={t('release.writtenTutorial')}
              closeLabel={t('release.close')}
              youtubeLabel={t('release.youtube')}
              docsLabel={t('release.docs')}
            />
          ) : undefined
        }
        summary={
          <ProjectDetailSummary
            title={t('detail.summaryTitle')}
            body={content.detailSummary}
            roleTitle={t('role')}
            role={content.role}
          />
        }
        milestones={<ProjectMilestones title={t('detail.milestones')} milestones={content.milestones} />}
        tech={<ProjectTechRail title={t('tech')} tech={project.tech} />}
        next={
          following && (
            <ProjectNextPanel
              slug={following.slug}
              title={getLocalizedProjectTitle(following, locale)}
              image={openingImage(following).src}
              href={localizePath(`/projects/${following.slug}`, locale)}
              label={t('navigation.next')}
              onNavigate={() => {
                openedFromPanel = { from: project.slug, to: following.slug }
                liftImage(following.slug)
              }}
            />
          )
        }
        footer={<ProjectDetailFooter />}
      />
    </>
  )
}

/** The picture a project page opens with */
const openingImage = (project: Project) => ({ key: project.slug, src: getProjectImagePaths(project)[0] })

function ProjectDetailBackground() {
  return (
    <div
      className="fixed inset-0 -z-10 pointer-events-none"
      aria-hidden="true"
      style={{
        background: `
          radial-gradient(circle at 18% 22%, rgba(220, 162, 147, 0.035) 0%, transparent 48%),
          radial-gradient(circle at 82% 72%, rgba(210, 182, 161, 0.025) 0%, transparent 52%),
          var(--bg)
        `,
      }}
    />
  )
}
