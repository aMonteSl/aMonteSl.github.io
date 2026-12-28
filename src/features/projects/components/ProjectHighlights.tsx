import { revealByParts, revealPart } from '@/lib/motion'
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
    <ProjectDetailSection title={title} layout="above">
      <ul className="grid gap-8 lg:grid-cols-3 lg:gap-x-10">
        {highlights.map((highlight, index) => {
          const [label, text] = splitLabel(highlight)
          return (
            <li key={highlight} {...revealByParts(index * 0.12)} className="border-l border-[var(--copper)]/55 pl-5 sm:pl-6">
              <div {...revealPart('fade', 1)}>
                {label && <h3 className="mb-2 text-xl font-semibold tracking-[-0.02em] text-[var(--accent)] sm:text-2xl">{label}</h3>}
                <p className="max-w-[46rem] text-base leading-[1.7] text-[var(--fg)] lg:text-[1.0625rem]">{text}</p>
              </div>
            </li>
          )
        })}
      </ul>
    </ProjectDetailSection>
  )
}
