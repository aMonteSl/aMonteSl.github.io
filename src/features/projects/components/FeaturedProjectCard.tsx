'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { ImageCarousel } from '@/components/ui'
import { LINKS } from '@/lib/constants'
import { imageFrame, liftImage, revealOnScroll } from '@/lib/motion'
import { localizePath, useLocale, useTranslations } from '@/i18n'
import { TechTag } from './TechTag'
import { ProjectCardLinks, type ProjectCardLink } from './ProjectCardLinks'
import { ProjectCardMeta } from './ProjectCardMeta'

interface FeaturedProjectCardProps {
  slug: string
  title: string
  summary: string
  tags: string[]
  images: string[]
  period?: string
  status?: string
  badges?: string[]
  typeLabel?: string
}

export function FeaturedProjectCard({
  slug,
  title,
  summary,
  tags,
  images,
  period,
  status,
  badges,
  typeLabel,
}: FeaturedProjectCardProps) {
  const router = useRouter()
  const t = useTranslations('projects')
  const { locale } = useLocale()
  const detailHref = localizePath(`/projects/${slug}`, locale)

  useEffect(() => {
    router.prefetch(detailHref)
  }, [detailHref, router])

  const links: ProjectCardLink[] = [
    { href: detailHref, label: t('ctaAll'), primary: true, onNavigate: () => liftImage(slug) },
    { href: LINKS.codeXrRepo, label: t('links.repo'), external: true },
    { href: LINKS.codeXrMarketplace, label: t('links.marketplace'), external: true },
    { href: LINKS.codeXrDoi, label: t('links.doi'), external: true },
    { href: LINKS.codeXrAward, label: t('links.award'), external: true },
    { href: LINKS.codeXrAwardCertificate, label: t('links.certificate'), external: true },
    { href: LINKS.codeXrDocs, label: t('links.web'), external: true },
  ]

  return (
    <article
      {...revealOnScroll(0.1)}
      onClick={() => {
        liftImage(slug)
        router.push(detailHref)
      }}
      onPointerEnter={() => router.prefetch(detailHref)}
      onFocus={() => router.prefetch(detailHref)}
      className="group isolate flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-[var(--border)]/75 bg-[color-mix(in_srgb,var(--surface)_55%,var(--bg))] transition-colors duration-300 hover:border-[var(--accent)]/35 hover:bg-[color-mix(in_srgb,var(--surface-strong)_64%,var(--bg))] max-sm:rounded-none max-sm:border-x-0 lg:min-h-[calc(100svh-3rem)]"
    >
      <div {...imageFrame(slug)} className="min-w-0 border-b border-[var(--border)]/55 sm:p-4 lg:flex lg:flex-1">
        <ImageCarousel
          images={images}
          alt={title}
          interval={10500}
          aspectRatio="aspect-[5/4] sm:aspect-[16/10] lg:aspect-auto lg:min-h-[max(20rem,46svh)]"
          showProgress
          showCounter
          showDots={images.length > 1}
          showArrows={images.length > 1}
          arrowSize="sm"
          rounded={false}
          objectFit="cover"
          enableLightbox
          className="w-full overflow-hidden border-[var(--border)]/45 bg-black/35 sm:rounded-xl sm:border"
        />
      </div>

      <div className="grid min-w-0 grid-cols-1 gap-x-10 p-5 sm:p-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:px-7">
        <div className="@container min-w-0">
          <ProjectCardMeta period={status ? undefined : period} status={status} badges={badges} typeLabel={typeLabel} index={0} featured />

          <h3 className="mt-5 whitespace-nowrap text-[min(24cqw,9rem)] font-semibold leading-none tracking-[-0.045em] text-[var(--fg)] transition-colors group-hover:text-[var(--accent)] lg:mt-4">
            {title}
          </h3>

          <a
            href={LINKS.codeXrDoi}
            target="_blank"
            rel="noreferrer noopener"
            className="mt-5 inline-flex min-h-9 w-fit pointer-coarse:min-h-11 max-w-full items-center break-all rounded-full border border-[var(--accent)]/24 bg-black/16 px-3 py-1 text-[11px] font-mono text-[var(--fg-muted)] transition-colors hover:border-[var(--accent)]/45 hover:text-[var(--fg)] lg:mt-4"
            onClick={(event) => event.stopPropagation()}
          >
            DOI 10.1109/VISSOFT67405.2025.00034
          </a>
        </div>

        <div className="flex min-w-0 flex-col max-lg:mt-4">
          <p className="line-clamp-6 text-sm leading-relaxed text-[var(--fg-muted)] sm:line-clamp-none sm:text-base lg:line-clamp-4">
            {summary}
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-1.5 lg:mt-4">
            {tags.slice(0, 6).map((tag) => (
              <TechTag key={tag} tech={tag} />
            ))}
          </div>

          <div className="mt-5 border-t border-[var(--border)]/60 pt-4 lg:mt-auto">
            <ProjectCardLinks links={links} />
          </div>
        </div>
      </div>
    </article>
  )
}
