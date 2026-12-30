import { ProjectPage, projectMetadata, projectParams, type ProjectPageProps } from '@/app/_pages/project'
import { HiShell } from '@/components/common/shells/hi'

export const generateStaticParams = projectParams

export const generateMetadata = (props: ProjectPageProps) => projectMetadata('hi', props)

export default function Page({ params }: ProjectPageProps) {
  return <ProjectPage locale="hi" Shell={HiShell} params={params} />
}
