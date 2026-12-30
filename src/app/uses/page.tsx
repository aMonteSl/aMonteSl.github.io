import type { Metadata } from 'next'
import { EnShell } from '@/components/common/shells/en'
import { UsesPageClient } from '@/features/uses'
import { buildUsesMetadata } from '@/lib/seo'

export const metadata: Metadata = buildUsesMetadata('en')

export default function Page() {
  return (
    <EnShell>
      <UsesPageClient />
    </EnShell>
  )
}
