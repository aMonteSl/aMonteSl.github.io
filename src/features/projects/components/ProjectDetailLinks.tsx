'use client'

import { ExternalLinkIcon, GitHubIcon } from '@/components/ui'
import { cn } from '@/lib/utils'
import type { ProjectDetailLink } from '../detail'

interface ProjectDetailLinksProps {
  links: ProjectDetailLink[]
  className?: string
}

/** Every outbound link as a ruled row: name on the left, a small arrow that moves on hover */
export function ProjectDetailLinks({ links, className }: ProjectDetailLinksProps) {
  if (links.length === 0) {
    return null
  }

  return (
    <ul className={cn('grid border-t border-[var(--border)]/60 sm:grid-cols-2 sm:gap-x-6', className)}>
      {links.map((link) => (
        <li key={`${link.kind}-${link.url}`} className="border-b border-[var(--border)]/45">
          <a
            href={link.url}
            target="_blank"
            rel="noreferrer noopener"
            className="group flex min-h-11 items-center gap-3 py-2 text-sm font-medium text-[var(--fg-muted)] transition-colors duration-300 hover:text-[var(--fg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]/60"
          >
            <span aria-hidden="true" className="flex w-4 shrink-0 justify-center">
              {link.kind === 'repo' ? (
                <GitHubIcon className="h-4 w-4 text-[var(--fg-muted)]/70 transition-colors group-hover:text-[var(--accent)]" />
              ) : (
                <span className="h-1.5 w-1.5 rotate-45 bg-[var(--accent)]/60 transition-colors group-hover:bg-[var(--accent)]" />
              )}
            </span>
            <span className="min-w-0 flex-1 truncate transition-transform duration-300 ease-[var(--ease)] group-hover:translate-x-0.5">{link.label}</span>
            <ExternalLinkIcon className="h-3.5 w-3.5 shrink-0 text-[var(--fg-muted)]/45 transition-[color,transform] duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[var(--accent)]" />
          </a>
        </li>
      ))}
    </ul>
  )
}
