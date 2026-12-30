import { ProjectPage, projectMetadata, projectParams, type ProjectPageProps } from '@/app/_pages/project'
import { EsShell } from '@/components/common/shells/es'

export const generateStaticParams = projectParams

export const generateMetadata = (props: ProjectPageProps) => projectMetadata('es', props)

export default function Page({ params }: ProjectPageProps) {
  return <ProjectPage locale="es" Shell={EsShell} params={params} />
}
