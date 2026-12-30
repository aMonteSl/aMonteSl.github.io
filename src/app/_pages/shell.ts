import type { ComponentType } from 'react'
import type { LocalizedShellProps } from '@/components/common/LocalizedShell'

/**
 * One of components/common/shells. Each route imports only its own and hands it over: importing them
 * together here would make every page download all the languages.
 */
export type LocaleShell = ComponentType<Omit<LocalizedShellProps, 'bundle'>>
