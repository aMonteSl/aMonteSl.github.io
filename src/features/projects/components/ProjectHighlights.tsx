import { revealByParts, revealPart } from '@/lib/motion'
import { cn } from '@/lib/utils'
import { ProjectDetailSection } from './ProjectDetailSection'

interface ProjectHighlightsProps {
  title: string
  highlights: string[]
}

/** Some points name what they are about before an arrow ("Problem -> Static dashboards…") */
function splitLabel(highlight: string): [label: string | undefined, text: string] {
  const [label, ...text] = highlight.split(' -> ')
  return text.length > 0 ? [label, text.join(' -> ')] : [undefined, highlight]
}

export function ProjectHighlights({ title, highlights }: ProjectHighlightsProps) {
  if (highlights.length === 0) {
    return null
  }

  return (
    <ProjectDetailSection title={title}>
      <ul className="divide-y divide-[var(--copper)]/30">
        {highlights.map((highlight, index) => {
          const [label, text] = splitLabel(highlight)
          return (
            <li key={highlight} {...revealByParts(index * 0.12)} className="py-6 first:pt-0 last:pb-0 sm:py-7">
              <div
                {...revealPart('fade', 1)}
                className={cn(label && 'gap-x-8 sm:grid sm:grid-cols-[8rem_minmax(0,1fr)] sm:items-baseline xl:grid-cols-[10rem_minmax(0,1fr)]')}
              >
                {label && <h3 className="mb-1.5 text-lg font-semibold tracking-[-0.02em] text-[var(--accent)] sm:mb-0 sm:text-xl">{label}</h3>}
                <p className="max-w-[46rem] text-base leading-[1.7] text-[var(--fg)] lg:text-lg lg:leading-[1.65]">{text}</p>
              </div>
            </li>
          )
        })}
      </ul>
    </ProjectDetailSection>
  )
}
