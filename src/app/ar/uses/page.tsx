import type { Metadata } from 'next'
import { ArShell } from '@/components/common/shells/ar'
import { UsesPageClient } from '@/features/uses'
import { buildUsesMetadata } from '@/lib/seo'

export const metadata: Metadata = buildUsesMetadata('ar')

export default function Page() {
  return (
    <ArShell>
      <UsesPageClient />
    </ArShell>
  )
}
