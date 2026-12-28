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
      <ul {...revealOnScroll()} className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3 xl:grid-cols-4">
        {tech.map((item) => {
          const Icon = getTechIcon(item)
          return (
            <li
              key={item}
              className="flex min-w-0 items-center gap-3 text-base font-medium text-[var(--fg)] sm:text-lg"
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
