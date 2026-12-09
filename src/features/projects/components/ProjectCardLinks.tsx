'use client'

import Link from 'next/link'
import { ArrowRightIcon, ExternalLinkIcon } from '@/components/ui'
import { cn } from '@/lib/utils'

export interface ProjectCardLink {
  href: string
  label: string
  external?: boolean
  primary?: boolean
}

interface ProjectCardLinksProps {
  links: ProjectCardLink[]
  className?: string
}

export function ProjectCardLinks({ links, className }: ProjectCardLinksProps) {
  if (links.length === 0) {
    return null
  }

  return (
    <div className={cn('flex flex-wrap items-center gap-2', className)}>
      {links.map((link) => {
        const classes = cn(
          'inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-[background-color,border-color,color,box-shadow] duration-300 ease-[var(--ease)] pointer-coarse:min-h-11 [&_svg]:transition-transform [&_svg]:duration-300 hover:[&_svg]:translate-x-0.5',
          link.primary
            ? 'border-[var(--accent)]/40 bg-[var(--accent)] text-[#120d0b] shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] hover:bg-[var(--fg)] hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_8px_24px_-12px_rgba(220,162,147,0.55)]'
            : 'border-[var(--border)]/70 bg-black/14 text-[var(--fg-muted)] hover:border-[var(--accent)]/35 hover:bg-[var(--surface-strong)]/70 hover:text-[var(--fg)]'
        )
        const icon = link.external ? (
          <ExternalLinkIcon className="h-3.5 w-3.5" aria-hidden />
        ) : (
          <ArrowRightIcon className="h-3.5 w-3.5" aria-hidden />
        )

        if (link.external) {
          return (
            <a
              key={`${link.label}-${link.href}`}
              href={link.href}
              target="_blank"
              rel="noreferrer noopener"
              className={classes}
              onClick={(event) => event.stopPropagation()}
            >
              <span>{link.label}</span>
              {icon}
            </a>
          )
        }

        return (
          <Link
            key={`${link.label}-${link.href}`}
            href={link.href}
            className={classes}
            onClick={(event) => event.stopPropagation()}
          >
            <span>{link.label}</span>
            {icon}
          </Link>
        )
      })}
    </div>
  )
}
