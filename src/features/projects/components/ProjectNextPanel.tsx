'use client'

import Image from 'next/image'
import Link from 'next/link'
import { ArrowRightIcon } from '@/components/ui'
import { imageFrame, revealOnScroll } from '@/lib/motion'
import { projectNameSize, splitProjectTitle } from './ProjectName'

interface ProjectNextPanelProps {
  slug: string
  title: string
  /** The one its page opens with, so the picture that travels is already the right one */
  image: string
  href: string
  label: string
  onNavigate: () => void
}

/** End of the page: the next project, whose picture grows into the header of its own page */
export function ProjectNextPanel({ slug, title, image, href, label, onNavigate }: ProjectNextPanelProps) {
  const [name, rest] = splitProjectTitle(title)

  return (
    <Link
      href={href}
      onNavigate={onNavigate}
      {...revealOnScroll()}
      className="group grid items-center gap-6 overflow-hidden rounded-2xl border border-[var(--border)]/75 bg-[var(--surface)]/55 p-4 transition-colors duration-300 hover:border-[var(--accent)]/40 hover:bg-[var(--surface-strong)]/70 sm:p-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-10"
    >
      <div className="@container min-w-0 max-lg:order-1">
        <p className="inline-flex items-center gap-2.5 text-sm font-medium text-[var(--accent)]">
          {label}
          <ArrowRightIcon className="size-4 transition-transform duration-300 group-hover:translate-x-1.5 rtl:group-hover:-translate-x-1.5" />
        </p>
        <p className="mt-2 font-semibold text-[var(--fg)] transition-colors duration-300 group-hover:text-[var(--accent)]">
          <span translate="no" className="project-name block" style={projectNameSize(name)}>
            {name}
          </span>
          {rest && ' '}
          {rest && <span className="mt-2 block text-base font-medium text-[var(--fg-muted)] sm:text-xl">— {rest}</span>}
        </p>
      </div>
      <div {...imageFrame(slug)} className="relative aspect-[16/10] overflow-hidden rounded-xl bg-black/40">
        <Image
          src={image}
          alt=""
          fill
          sizes="(min-width: 1024px) 40vw, 100vw"
          unoptimized
          loading="eager"
          className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
        />
      </div>
    </Link>
  )
}
