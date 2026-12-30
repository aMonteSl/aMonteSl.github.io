import type { Metadata } from 'next'
import { FrShell } from '@/components/common/shells/fr'
import { UsesPageClient } from '@/features/uses'
import { buildUsesMetadata } from '@/lib/seo'

export const metadata: Metadata = buildUsesMetadata('fr')

export default function Page() {
  return (
    <FrShell>
      <UsesPageClient />
    </FrShell>
  )
}
