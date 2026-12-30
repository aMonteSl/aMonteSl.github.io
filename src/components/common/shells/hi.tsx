'use client'

import { hiBundle } from '@/i18n/bundles/hi'
import { LocalizedShell, type LocalizedShellProps } from '../LocalizedShell'

export function HiShell(props: Omit<LocalizedShellProps, 'bundle'>) {
  return <LocalizedShell bundle={hiBundle} {...props} />
}
