import { LitStatement } from '@/components/ui'
import { revealOnScroll } from '@/lib/motion'
import { ProjectDetailSection } from './ProjectDetailSection'

interface ProjectDetailSummaryProps {
  title: string
  body: string
  roleTitle: string
  role: string
}

/** Splits after the first sentence; a version number such as 1.2.0 has no space after its dots */
function splitFirstSentence(text: string): [string, string] {
  const end = text.indexOf('. ')
  return end === -1 ? [text, ''] : [text.slice(0, end + 1), text.slice(end + 2)]
}

export function ProjectDetailSummary({ title, body, roleTitle, role }: ProjectDetailSummaryProps) {
  const [opening, ...paragraphs] = body.split('\n').filter(Boolean)
  const [statement, afterStatement] = splitFirstSentence(opening ?? '')

  return (
    <>
      <ProjectDetailSection title={title}>
        <LitStatement className="text-xl sm:text-3xl xl:text-4xl">{statement}</LitStatement>
        <div className="mt-6 max-w-[46rem] space-y-5 text-base leading-[1.75] text-[var(--fg-muted)] sm:mt-8 lg:text-[1.0625rem]">
          {[afterStatement, ...paragraphs].filter(Boolean).map((paragraph) => (
            <p key={paragraph} {...revealOnScroll()}>
              {paragraph}
            </p>
          ))}
        </div>
      </ProjectDetailSection>

      <ProjectDetailSection title={roleTitle}>
        <p
          {...revealOnScroll()}
          className="max-w-[46rem] text-base leading-[1.75] text-[var(--fg-muted)] lg:text-[1.0625rem]"
        >
          {role}
        </p>
      </ProjectDetailSection>
    </>
  )
}
