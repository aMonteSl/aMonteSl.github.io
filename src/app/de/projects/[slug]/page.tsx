import { ProjectPage, projectMetadata, projectParams, type ProjectPageProps } from '@/app/_pages/project'
import { DeShell } from '@/components/common/shells/de'

export const generateStaticParams = projectParams

export const generateMetadata = (props: ProjectPageProps) => projectMetadata('de', props)

export default function Page({ params }: ProjectPageProps) {
  return <ProjectPage locale="de" Shell={DeShell} params={params} />
}
