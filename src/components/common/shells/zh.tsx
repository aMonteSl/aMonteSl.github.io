'use client'

import { zhBundle } from '@/i18n/bundles/zh'
import { LocalizedShell, type LocalizedShellProps } from '../LocalizedShell'

export function ZhShell(props: Omit<LocalizedShellProps, 'bundle'>) {
  return <LocalizedShell bundle={zhBundle} {...props} />
}
