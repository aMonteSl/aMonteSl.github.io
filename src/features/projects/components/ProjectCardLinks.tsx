'use client'

import Link from 'next/link'
import { ArrowRightIcon, ExternalLinkIcon } from '@/components/ui'
import { cn } from '@/lib/utils'

export interface ProjectCardLink {
  href: string
  label: string
  external?: boolean
  primary?: boolean
  /** Internal links only: runs right before the page changes */
  onNavigate?: () => void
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
    <div className={cn('flex flex-wrap items-center gap-x-5 gap-y-1', className)}>
      {links.map((link) => {
        const classes = cn(
          'inline-flex min-h-10 items-center justify-center gap-1.5 text-sm font-semibold transition-colors pointer-coarse:min-h-11',
          link.primary
            ? 'rounded-lg bg-[var(--accent)] px-4 py-1.5 text-[#120d0b] hover:bg-[var(--fg)]'
            : 'text-[var(--fg-muted)] hover:text-[var(--accent)]'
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
            onNavigate={link.onNavigate}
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
