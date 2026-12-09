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
    <div className={cn('flex flex-wrap items-center gap-x-3 gap-y-1', className)}>
      {links.map((link) => {
        const classes = cn(
          'inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-[background-color,border-color,color,box-shadow] duration-300 ease-[var(--ease)] pointer-coarse:min-h-11 [&_svg]:transition-transform [&_svg]:duration-300 hover:[&_svg]:translate-x-0.5',
          link.primary
            ? 'border-[var(--accent)]/40 bg-[var(--accent)] text-[#120d0b] shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] hover:bg-[var(--fg)] hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_8px_24px_-12px_rgba(220,162,147,0.55)]'
            : "relative border-transparent px-1.5 text-[var(--fg-muted)] after:absolute after:inset-x-1.5 after:bottom-2 after:h-px after:origin-left after:scale-x-0 after:bg-[var(--accent)] after:transition-transform after:duration-300 after:content-[''] hover:text-[var(--fg)] hover:after:scale-x-100"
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
