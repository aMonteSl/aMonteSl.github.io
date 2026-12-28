import { revealOnScroll } from '@/lib/motion'
import { ProjectDetailSection } from './ProjectDetailSection'
import { getTechIcon } from './TechTag'

interface ProjectTechRailProps {
  title: string
  tech: string[]
}

export function ProjectTechRail({ title, tech }: ProjectTechRailProps) {
  if (tech.length === 0) {
    return null
  }

  return (
    <ProjectDetailSection title={title}>
      <ul {...revealOnScroll()} className="flex flex-wrap gap-2 sm:gap-2.5">
        {tech.map((item) => {
          const Icon = getTechIcon(item)
          return (
            <li
              key={item}
              className="inline-flex items-center gap-2.5 rounded-full border border-[var(--copper)]/35 bg-[var(--surface)]/60 px-4 py-2.5 text-sm font-medium text-[var(--fg)] sm:text-base"
              translate="no"
            >
              <Icon className="size-4 shrink-0 text-[var(--accent)] sm:size-5" aria-hidden="true" />
              {item}
            </li>
          )
        })}
      </ul>
    </ProjectDetailSection>
  )
}
