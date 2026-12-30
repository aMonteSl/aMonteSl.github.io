import { ProjectPage, projectMetadata, projectParams, type ProjectPageProps } from '@/app/_pages/project'
import { FrShell } from '@/components/common/shells/fr'

export const generateStaticParams = projectParams

export const generateMetadata = (props: ProjectPageProps) => projectMetadata('fr', props)

export default function Page({ params }: ProjectPageProps) {
  return <ProjectPage locale="fr" Shell={FrShell} params={params} />
}
