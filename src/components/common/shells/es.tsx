'use client'

import { esBundle } from '@/i18n/bundles/es'
import { LocalizedShell, type LocalizedShellProps } from '../LocalizedShell'

export function EsShell(props: Omit<LocalizedShellProps, 'bundle'>) {
  return <LocalizedShell bundle={esBundle} {...props} />
}
