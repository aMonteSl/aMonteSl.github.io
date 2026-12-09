'use client'

import { ImageCarousel, StatusPill } from '@/components/ui'
import type { ProjectDetailLink } from '../detail'
import { ProjectDetailLinks } from './ProjectDetailLinks'

interface ProjectDetailHeroProps {
  title: string
  summary: string
  images: string[]
  typeLabel?: string
  status?: string
  badges?: string[]
  period: string
  links: ProjectDetailLink[]
  doi?: {
    code: string
    url: string
    venue: string
  } | null
}

export function ProjectDetailHero({ title, summary, images, typeLabel, status, badges = [], period, links, doi }: ProjectDetailHeroProps) {
  return (
    <section className="grid overflow-hidden rounded-2xl border border-[var(--border)]/70 bg-[var(--surface)]/50 shadow-[inset_0_1px_0_rgba(239,210,188,0.05)] backdrop-blur-sm lg:grid-cols-[minmax(0,1.06fr)_minmax(22rem,0.78fr)]">
      <div className="min-w-0 border-b border-[var(--border)]/55 p-3 sm:p-4 lg:border-b-0 lg:border-r">
        <ImageCarousel
          images={images}
          alt={title}
          interval={8000}
          aspectRatio="aspect-[4/3] sm:aspect-[16/10] landscape:max-lg:aspect-[21/9]"
          objectFit="contain"
          showProgress
          showCounter
          showDots={images.length > 1}
          showArrows={images.length > 1}
          rounded
          enableLightbox
          className="border border-[var(--border)]/45 bg-black/42"
        />
      </div>

      <div className="flex min-w-0 flex-col p-5 sm:p-6 lg:p-7">
        <div className="flex flex-wrap gap-2">
          {typeLabel && <StatusPill tone="xr">{typeLabel}</StatusPill>}
          {status && <StatusPill tone="success">{status}</StatusPill>}
          {badges.map((badge) => (
            <StatusPill key={badge} tone="xr">
              {badge}
            </StatusPill>
          ))}
          {!status && (
            <span className="inline-flex items-center text-xs font-medium text-[var(--fg-muted)]">
              {period}
            </span>
          )}
        </div>

        <h1 className="mt-4 text-2xl font-semibold tracking-[-0.02em] text-[var(--fg)] sm:text-3xl">
          {title}
        </h1>

        <p className="mt-3 text-sm leading-relaxed text-[var(--fg-muted)] sm:text-base lg:text-sm">
          {summary}
        </p>

        {doi && (
          <a
            href={doi.url}
            target="_blank"
            rel="noreferrer noopener"
            className="mt-4 inline-flex min-h-9 w-fit max-w-full items-center break-all font-mono text-[11px] text-[var(--fg-muted)] underline decoration-[var(--accent)]/35 underline-offset-4 transition-colors hover:text-[var(--fg)] hover:decoration-[var(--accent)]"
          >
            DOI {doi.code}
          </a>
        )}

        <ProjectDetailLinks links={links} className="mt-4" />
      </div>
    </section>
  )
}
