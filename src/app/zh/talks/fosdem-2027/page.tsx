import type { Metadata } from 'next'
import { ZhShell } from '@/components/common/shells/zh'
import { TalkPage } from '@/app/_pages/talk'
import { buildTalkMetadata } from '@/lib/seo'

export const metadata: Metadata = buildTalkMetadata('zh')

export default function Page() {
  return <TalkPage locale="zh" Shell={ZhShell} />
}
