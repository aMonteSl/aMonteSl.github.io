import type { Metadata } from 'next'
import { EnShell } from '@/components/common/shells/en'
import { TalkPage } from '@/app/_pages/talk'
import { buildTalkMetadata } from '@/lib/seo'

export const metadata: Metadata = buildTalkMetadata('en')

export default function Page() {
  return <TalkPage locale="en" Shell={EnShell} />
}
