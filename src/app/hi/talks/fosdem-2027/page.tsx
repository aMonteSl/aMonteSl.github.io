import type { Metadata } from 'next'
import { HiShell } from '@/components/common/shells/hi'
import { TalkPage } from '@/app/_pages/talk'
import { buildTalkMetadata } from '@/lib/seo'

export const metadata: Metadata = buildTalkMetadata('hi')

export default function Page() {
  return <TalkPage locale="hi" Shell={HiShell} />
}
