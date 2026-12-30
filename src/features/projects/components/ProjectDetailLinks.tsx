'use client'

import { ArrowRightIcon, ExternalLinkIcon, GitHubIcon } from '@/components/ui'
import { cn } from '@/lib/utils'
import type { ProjectDetailLink } from '../detail'

interface ProjectDetailLinksProps {
  links: ProjectDetailLink[]
  className?: string
}

export function ProjectDetailLinks({ links, className }: ProjectDetailLinksProps) {
  if (links.length === 0) {
    return null
  }

  return (
    <div className={cn('grid grid-cols-2 gap-x-6 sm:grid-cols-3 lg:grid-cols-2', className)}>
      {links.map((link) => (
        <a
          key={`${link.kind}-${link.url}`}
          href={link.url}
          target={link.kind === 'talk' ? undefined : '_blank'}
          rel={link.kind === 'talk' ? undefined : 'noreferrer noopener'}
          className="inline-flex min-h-11 items-center gap-2.5 border-t border-[var(--copper)]/30 py-2 text-sm font-medium text-[var(--fg)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
        >
          {link.kind === 'repo' ? (
            <GitHubIcon className="h-4 w-4 shrink-0 text-[var(--accent)]" />
          ) : link.kind === 'talk' ? (
            <ArrowRightIcon className="points-forward h-4 w-4 shrink-0 text-[var(--accent)]" />
          ) : (
            <ExternalLinkIcon className="h-4 w-4 shrink-0 text-[var(--accent)]" />
          )}
          <span className="min-w-0 flex-1 truncate">{link.label}</span>
        </a>
      ))}
    </div>
  )
}
