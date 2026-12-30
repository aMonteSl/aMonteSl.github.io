import type { Metadata } from 'next'
import { HomePage } from '@/app/_pages/home'
import { FrShell } from '@/components/common/shells/fr'
import { buildHomeMetadata } from '@/lib/seo'

export const metadata: Metadata = buildHomeMetadata('fr')

export default function Page() {
  return <HomePage locale="fr" Shell={FrShell} />
}
