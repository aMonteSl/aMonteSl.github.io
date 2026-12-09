'use client'

import type { LocalizedProjectMilestone } from '../types'

interface ProjectMilestonesProps {
  title: string
  milestones: LocalizedProjectMilestone[]
}

export function ProjectMilestones({ title, milestones }: ProjectMilestonesProps) {
  if (milestones.length === 0) {
    return null
  }

  return (
    <section className="min-h-0 border-t border-[var(--border)]/60 pt-5">
      <p className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">{title}</p>
      <ol className="relative mt-5 space-y-5 before:absolute before:bottom-1 before:left-[3.5px] before:top-1.5 before:w-px before:bg-[var(--border)] before:content-['']">
        {milestones.map((milestone) => (
          <li key={milestone.version} className="group relative pl-6">
            <span
              aria-hidden="true"
              className="absolute left-0 top-[5px] h-2 w-2 rotate-45 border border-[var(--accent)]/80 bg-[var(--bg)] transition-colors duration-300 group-hover:bg-[var(--accent)]"
            />
            <p className="flex flex-wrap items-baseline gap-x-2.5 text-xs">
              <span className="font-semibold tabular-nums text-[var(--accent)]">v{milestone.version}</span>
              <span className="text-[var(--fg-muted)]/70">{milestone.date}</span>
            </p>
            <h3 className="mt-1 text-sm font-semibold leading-snug text-[var(--fg)]">{milestone.title}</h3>
            <p className="mt-1 text-xs leading-relaxed text-[var(--fg-muted)]">{milestone.description}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}
