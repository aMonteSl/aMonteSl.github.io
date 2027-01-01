'use client'

import { useSyncExternalStore } from 'react'

/** Madrid date of the build, see next.config.ts */
const BUILD_YEAR = Number(process.env.NEXT_PUBLIC_BUILD_DATE?.slice(0, 4))

const subscribe = () => () => {}

/**
 * The visitor's year, starting from the build's. The year must not be read while rendering: a page built
 * in December and opened in January would not match, and React would throw it away and draw it again,
 * replaying the entrance of the home.
 */
export function useCurrentYear(): number {
  return useSyncExternalStore(
    subscribe,
    () => new Date().getFullYear(),
    () => BUILD_YEAR,
  )
}
