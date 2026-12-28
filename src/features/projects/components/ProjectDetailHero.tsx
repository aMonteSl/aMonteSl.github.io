'use client'

import { ImageCarousel, MetaLine } from '@/components/ui'
import { imageFrame } from '@/lib/motion'
import type { ProjectDetailLink } from '../detail'
import { ProjectDetailLinks } from './ProjectDetailLinks'
import { ProjectName } from './ProjectName'

interface ProjectDetailHeroProps {
  slug: string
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

export function ProjectDetailHero({ slug, title, summary, images, typeLabel, status, badges = [], period, links, doi }: ProjectDetailHeroProps) {
  return (
    <section className="@container pb-10 pt-6 sm:pb-14 sm:pt-8 lg:pb-20">
      <ProjectName title={title} />

      <div className="mt-7 grid gap-7 lg:mt-9 lg:grid-cols-[minmax(0,8fr)_minmax(0,4fr)] lg:gap-10 xl:gap-12">
        {/* Edge to edge on phones. From lg up it is as tall as the first screen has left, and stays while a longer text goes by */}
        <div {...imageFrame(slug)} className="min-w-0 max-sm:-mx-4 lg:sticky lg:top-24 lg:self-start">
          <ImageCarousel
            images={images}
            alt={title}
            interval={8000}
            aspectRatio="aspect-[5/4] sm:aspect-[16/10] landscape:max-lg:aspect-[21/9] lg:aspect-auto lg:h-[max(24rem,calc(81svh-10.5rem))]"
            objectFit="contain"
            ambient
            showProgress
            showCounter
            showDots={images.length > 1}
            showArrows={images.length > 1}
            enableLightbox
            className="w-full bg-black/42 max-sm:rounded-none"
          />
        </div>

        <div className="hero-enter flex min-w-0 flex-col [animation-delay:180ms]">
          <MetaLine>
            {typeLabel && <span>{typeLabel}</span>}
            {status && <span className="text-[var(--success)]">{status}</span>}
            {badges.map((badge) => (
              <span key={badge}>{badge}</span>
            ))}
            {!status && <span>{period}</span>}
          </MetaLine>

          <p className="mt-5 text-pretty text-base leading-relaxed text-[var(--fg-muted)] xl:text-[1.0625rem]">{summary}</p>

          <div className="mt-6 lg:mt-auto lg:pt-6">
            {doi && (
              <a
                href={doi.url}
                target="_blank"
                rel="noreferrer noopener"
                className="mb-3 inline-flex min-h-9 w-fit max-w-full items-center break-all text-sm text-[var(--fg-muted)] underline decoration-[var(--copper)] underline-offset-4 transition-colors hover:text-[var(--accent)] pointer-coarse:min-h-11"
              >
                DOI {doi.code}
              </a>
            )}
            <ProjectDetailLinks links={links} />
          </div>
        </div>
      </div>
    </section>
  )
}
