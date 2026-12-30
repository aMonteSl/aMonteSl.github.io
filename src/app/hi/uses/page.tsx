import type { Metadata } from 'next'
import { HiShell } from '@/components/common/shells/hi'
import { UsesPageClient } from '@/features/uses'
import { buildUsesMetadata } from '@/lib/seo'

export const metadata: Metadata = buildUsesMetadata('hi')

export default function Page() {
  return (
    <HiShell>
      <UsesPageClient />
    </HiShell>
  )
}
