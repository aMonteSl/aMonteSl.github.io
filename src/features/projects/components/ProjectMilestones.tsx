import type { CSSProperties } from 'react'
import { revealByParts, revealPart } from '@/lib/motion'
import type { LocalizedProjectMilestone } from '../types'
import { ProjectDetailSection } from './ProjectDetailSection'

interface ProjectMilestonesProps {
  title: string
  milestones: LocalizedProjectMilestone[]
}

/** Some milestones are stages, not versions: only numbers take the "v" */
const milestoneLabel = (version: string) => (/^\d/.test(version) ? `v${version}` : version)

export function ProjectMilestones({ title, milestones }: ProjectMilestonesProps) {
  if (milestones.length === 0) {
    return null
  }

  return (
    <ProjectDetailSection title={title} layout="above">
      <ol
        className="lg:grid lg:grid-cols-[repeat(var(--milestones),minmax(0,1fr))]"
        style={{ '--milestones': milestones.length } as CSSProperties}
      >
        {milestones.map((milestone, index) => (
          <li
            key={milestone.version}
            {...revealByParts(index * 0.12)}
            className="relative pb-9 ps-7 last:pb-0 lg:pb-0 lg:ps-0 lg:pe-8 lg:pt-9"
          >
            {/* Down the side on phones and tablets, up to the next dot; across the top from there up */}
            {index < milestones.length - 1 && (
              <span className="absolute bottom-0 start-[5px] top-3 w-px bg-[var(--copper)]/55 lg:hidden" aria-hidden="true" />
            )}
            <span {...revealPart('draw')} className="milestone-line absolute inset-x-0 top-[5px] h-px max-lg:hidden" aria-hidden="true" />
            <span
              {...revealPart('light', 1)}
              className="absolute start-0 top-2.5 size-[11px] rounded-full bg-[var(--accent)] shadow-[0_0_0_5px_var(--bg)] lg:top-0"
              aria-hidden="true"
            />
            <div {...revealPart('fade', 2)}>
              <p className="text-2xl font-semibold leading-tight tracking-[-0.03em] text-[var(--fg)] sm:text-3xl xl:text-4xl">
                {milestoneLabel(milestone.version)}
              </p>
              <p className="mt-1.5 text-sm font-medium text-[var(--accent)]">{milestone.date}</p>
              <h3 className="mt-4 text-base font-semibold leading-snug text-[var(--fg)] lg:text-lg">{milestone.title}</h3>
              <p className="mt-2 max-w-[38rem] text-sm leading-relaxed text-[var(--fg-muted)]">{milestone.description}</p>
            </div>
          </li>
        ))}
      </ol>
    </ProjectDetailSection>
  )
}
