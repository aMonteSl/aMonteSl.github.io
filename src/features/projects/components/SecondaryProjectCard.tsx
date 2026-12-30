'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { ImageCarousel, MetaLine } from '@/components/ui'
import { imageFrame, liftImage, revealOnScroll } from '@/lib/motion'
import { localizePath, useLocale, useTranslations } from '@/i18n'
import { TechTag } from './TechTag'
import { ProjectCardLinks, type ProjectCardLink } from './ProjectCardLinks'
import { ProjectCardMeta } from './ProjectCardMeta'

interface SecondaryProjectCardProps {
  slug: string
  title: string
  summary: string
  tags: string[]
  images: string[]
  period?: string
  status?: string
  badges?: string[]
  typeLabel?: string
  repoUrl?: string
  demoUrl?: string
  index: number
}

// Two cards per row leave room for more tags than the former three-column grid.
const MAX_TAGS = 5

function hasRealProjectImage(images: string[]) {
  return images.some((image) => !image.includes('/projects/placeholder.svg'))
}

export function SecondaryProjectCard({
  slug,
  title,
  summary,
  tags,
  images,
  period,
  status,
  badges,
  typeLabel,
  repoUrl,
  demoUrl,
  index,
}: SecondaryProjectCardProps) {
  const router = useRouter()
  const t = useTranslations('projects')
  const { locale } = useLocale()
  const detailHref = localizePath(`/projects/${slug}`, locale)
  const hasImage = hasRealProjectImage(images)

  useEffect(() => {
    router.prefetch(detailHref)
  }, [detailHref, router])

  const links: ProjectCardLink[] = [
    { href: detailHref, label: t('ctaAll'), primary: true, onNavigate: () => liftImage(slug) },
    ...(repoUrl ? [{ href: repoUrl, label: t('links.repo'), external: true }] : []),
    ...(demoUrl ? [{ href: demoUrl, label: t('links.web'), external: true }] : []),
  ]

  return (
    <article
      {...revealOnScroll(0.12 + index * 0.05)}
      onClick={() => {
        liftImage(slug)
        router.push(detailHref)
      }}
      onPointerEnter={() => router.prefetch(detailHref)}
      onFocus={() => router.prefetch(detailHref)}
      className="group flex h-full cursor-pointer flex-col overflow-hidden rounded-2xl max-sm:rounded-none max-sm:border-x-0 border lg:row-span-2 lg:grid lg:min-h-[min(calc(100svh-4rem),46rem)] lg:grid-rows-subgrid lg:gap-y-0 border-[var(--border)]/70 bg-[var(--surface)]/48 backdrop-blur-sm transition-colors duration-300 hover:border-[var(--accent)]/35 hover:bg-[var(--surface-strong)]/60"
    >
      <div {...imageFrame(slug)} className="border-b border-[var(--border)]/55 lg:flex">
        {hasImage ? (
          <ImageCarousel
            images={images}
            alt={title}
            interval={10500}
            aspectRatio="aspect-[16/9]"
            className="w-full"
            showProgress={images.length > 1}
            showCounter={false}
            showDots={images.length > 1}
            showArrows={images.length > 1}
            arrowSize="sm"
            rounded={false}
            objectFit="cover"
            enableLightbox
          />
        ) : (
          <div className="relative flex aspect-[16/9] items-center justify-center overflow-hidden bg-black/18">
            <div className="text-center">
              <p className="text-sm font-medium text-[var(--accent)]">
                {typeLabel ?? t('types.academic')}
              </p>
              <p className="mt-2 text-xs text-[var(--fg-muted)]/68">{period}</p>
            </div>
          </div>
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col p-5 sm:p-6 xl:p-7">
        <ProjectCardMeta period={period} status={status} badges={badges} typeLabel={typeLabel} />

        <h3 className="mt-4 text-balance text-2xl font-semibold leading-tight tracking-tight lg:text-[clamp(1.75rem,2.3vw,2.75rem)] text-[var(--fg)] transition-colors group-hover:text-[var(--accent)]">
          {title}
        </h3>

        <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-[var(--fg-muted)] xl:line-clamp-4 xl:text-base">
          {summary}
        </p>

        <MetaLine className="mt-5 text-[var(--fg-soft)]">
          {tags.slice(0, MAX_TAGS).map((tag) => (
            <TechTag key={tag} tech={tag} />
          ))}
          {tags.length > MAX_TAGS && <span>+{tags.length - MAX_TAGS}</span>}
        </MetaLine>

        <div className="mt-auto border-t border-[var(--border)]/55 pt-4 xl:pt-5">
          <ProjectCardLinks links={links} />
        </div>
      </div>
    </article>
  )
}
