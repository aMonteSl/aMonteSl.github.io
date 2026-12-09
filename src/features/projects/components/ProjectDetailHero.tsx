'use client'

import { ImageCarousel } from '@/components/ui'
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
    <section className="grid gap-7 lg:grid-cols-[minmax(0,1.06fr)_minmax(22rem,0.78fr)] lg:gap-12">
      <div className="min-w-0">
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
          className="border border-[var(--border)]/50 bg-black/42 shadow-[0_40px_80px_-50px_rgba(0,0,0,0.9)]"
        />
      </div>

      <div className="flex min-w-0 flex-col lg:py-2">
        <ul className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--fg-muted)]/80">
          {[
            ...(typeLabel ? [{ label: typeLabel, accent: true }] : []),
            ...(status ? [{ label: status, live: true }] : []),
            ...badges.map((label) => ({ label })),
            ...(!status ? [{ label: period }] : []),
          ].map((item: { label: string; accent?: boolean; live?: boolean }) => (
            <li key={item.label} className="flex items-center">
              <span className={item.accent ? 'text-[var(--accent)]' : item.live ? 'inline-flex items-center gap-1.5' : undefined}>
                {item.live && <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[var(--success)] shadow-[0_0_8px_rgba(111,198,160,0.6)]" />}
                {item.label}
              </span>
            </li>
          ))}
        </ul>

        <h1 className="mt-5 text-3xl font-semibold tracking-[-0.03em] text-[var(--fg)] sm:text-4xl">
          {title}
        </h1>

        <p className="mt-4 text-[15px] leading-relaxed text-[var(--fg-muted)]">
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

        <ProjectDetailLinks links={links} className="mt-6 lg:mt-auto lg:pt-6" />
      </div>
    </section>
  )
}
