import { ProjectPage, projectMetadata, projectParams, type ProjectPageProps } from '@/app/_pages/project'
import { EnShell } from '@/components/common/shells/en'

export const generateStaticParams = projectParams

export const generateMetadata = (props: ProjectPageProps) => projectMetadata('en', props)

export default function Page({ params }: ProjectPageProps) {
  return <ProjectPage locale="en" Shell={EnShell} params={params} />
}
