import type { Metadata } from 'next'
import { HomePage } from '@/app/_pages/home'
import { ZhShell } from '@/components/common/shells/zh'
import { buildHomeMetadata } from '@/lib/seo'

export const metadata: Metadata = buildHomeMetadata('zh')

export default function Page() {
  return <HomePage locale="zh" Shell={ZhShell} />
}
