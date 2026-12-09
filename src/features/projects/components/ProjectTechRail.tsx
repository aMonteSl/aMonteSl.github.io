'use client'

import { TechTag } from './TechTag'

interface ProjectTechRailProps {
  title: string
  tech: string[]
}

export function ProjectTechRail({ title, tech }: ProjectTechRailProps) {
  if (tech.length === 0) {
    return null
  }

  return (
    <section className="border-t border-[var(--border)]/60 pt-5">
      <p className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">{title}</p>
      <div className="mt-4 flex flex-wrap gap-x-4 gap-y-3">
        {tech.map((item) => (
          <TechTag key={item} tech={item} />
        ))}
      </div>
    </section>
  )
}
