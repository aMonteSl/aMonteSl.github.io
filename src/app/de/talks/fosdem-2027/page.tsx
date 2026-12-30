import type { Metadata } from 'next'
import { DeShell } from '@/components/common/shells/de'
import { TalkPage } from '@/app/_pages/talk'
import { buildTalkMetadata } from '@/lib/seo'

export const metadata: Metadata = buildTalkMetadata('de')

export default function Page() {
  return <TalkPage locale="de" Shell={DeShell} />
}
