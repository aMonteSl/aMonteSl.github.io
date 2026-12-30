import type { Metadata } from 'next'
import { EsShell } from '@/components/common/shells/es'
import { TalkPage } from '@/app/_pages/talk'
import { buildTalkMetadata } from '@/lib/seo'

export const metadata: Metadata = buildTalkMetadata('es')

export default function Page() {
  return <TalkPage locale="es" Shell={EsShell} />
}
