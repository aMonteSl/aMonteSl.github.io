import type { Metadata } from 'next'
import { DeShell } from '@/components/common/shells/de'
import { UsesPageClient } from '@/features/uses'
import { buildUsesMetadata } from '@/lib/seo'

export const metadata: Metadata = buildUsesMetadata('de')

export default function Page() {
  return (
    <DeShell>
      <UsesPageClient />
    </DeShell>
  )
}
