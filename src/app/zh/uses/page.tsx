import type { Metadata } from 'next'
import { ZhShell } from '@/components/common/shells/zh'
import { UsesPageClient } from '@/features/uses'
import { buildUsesMetadata } from '@/lib/seo'

export const metadata: Metadata = buildUsesMetadata('zh')

export default function Page() {
  return (
    <ZhShell>
      <UsesPageClient />
    </ZhShell>
  )
}
