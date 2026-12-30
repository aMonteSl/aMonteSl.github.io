import type { Metadata } from 'next'
import { EsShell } from '@/components/common/shells/es'
import { UsesPageClient } from '@/features/uses'
import { buildUsesMetadata } from '@/lib/seo'

export const metadata: Metadata = buildUsesMetadata('es')

export default function Page() {
  return (
    <EsShell>
      <UsesPageClient />
    </EsShell>
  )
}
