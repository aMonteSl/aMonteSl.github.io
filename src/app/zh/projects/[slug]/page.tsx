import { ProjectPage, projectMetadata, projectParams, type ProjectPageProps } from '@/app/_pages/project'
import { ZhShell } from '@/components/common/shells/zh'

export const generateStaticParams = projectParams

export const generateMetadata = (props: ProjectPageProps) => projectMetadata('zh', props)

export default function Page({ params }: ProjectPageProps) {
  return <ProjectPage locale="zh" Shell={ZhShell} params={params} />
}
