import type { Metadata } from 'next'
import { ArShell } from '@/components/common/shells/ar'
import { TalkPage } from '@/app/_pages/talk'
import { buildTalkMetadata } from '@/lib/seo'

export const metadata: Metadata = buildTalkMetadata('ar')

export default function Page() {
  return <TalkPage locale="ar" Shell={ArShell} />
}
