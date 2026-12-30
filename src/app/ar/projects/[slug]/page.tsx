import { ProjectPage, projectMetadata, projectParams, type ProjectPageProps } from '@/app/_pages/project'
import { ArShell } from '@/components/common/shells/ar'

export const generateStaticParams = projectParams

export const generateMetadata = (props: ProjectPageProps) => projectMetadata('ar', props)

export default function Page({ params }: ProjectPageProps) {
  return <ProjectPage locale="ar" Shell={ArShell} params={params} />
}
