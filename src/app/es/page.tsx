import type { Metadata } from 'next'
import { HomePage } from '@/app/_pages/home'
import { EsShell } from '@/components/common/shells/es'
import { buildHomeMetadata } from '@/lib/seo'

export const metadata: Metadata = buildHomeMetadata('es')

export default function Page() {
  return <HomePage locale="es" Shell={EsShell} />
}
