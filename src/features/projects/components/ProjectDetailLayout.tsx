import type { ReactNode } from 'react'

interface ProjectDetailLayoutProps {
  nav: ReactNode
  hero: ReactNode
  highlights?: ReactNode
  summary: ReactNode
  release?: ReactNode
  milestones?: ReactNode
  tech: ReactNode
  next?: ReactNode
  footer: ReactNode
}

/** LocalizedShell already renders `main#main-content`, so this is a plain div. */
export function ProjectDetailLayout({ nav, hero, highlights, summary, release, milestones, tech, next, footer }: ProjectDetailLayoutProps) {
  return (
    <div className="relative min-h-dvh">
      {nav}
      <div className="mx-auto w-full max-w-[110rem] px-gutter pb-8 lg:px-12">
        {hero}
        {highlights}
        {summary}
        {tech}
        {release}
        {milestones}
        {next}
        {footer}
      </div>
    </div>
  )
}
