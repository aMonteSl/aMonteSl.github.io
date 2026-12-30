import type { Metadata } from 'next'
import { FrShell } from '@/components/common/shells/fr'
import { TalkPage } from '@/app/_pages/talk'
import { buildTalkMetadata } from '@/lib/seo'

export const metadata: Metadata = buildTalkMetadata('fr')

export default function Page() {
  return <TalkPage locale="fr" Shell={FrShell} />
}
