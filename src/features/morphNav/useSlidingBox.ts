'use client'

import { useLayoutEffect, useRef, useState, type RefObject } from 'react'

export interface SlidingBox {
  left: number
  top: number
  width: number
  height: number
}

/**
 * Box of the `[data-nav-item]` called `name` inside a positioned list, to draw one highlight that
 * slides between items instead of one per item. Null until measured.
 */
export function useSlidingBox<T extends HTMLElement>(name: string): [RefObject<T | null>, SlidingBox | null] {
  const listRef = useRef<T>(null)
  const [box, setBox] = useState<SlidingBox | null>(null)

  useLayoutEffect(() => {
    const list = listRef.current
    if (!list) return

    const measure = () => {
      const item = list.querySelector<HTMLElement>(`[data-nav-item="${name}"]`)
      if (!item?.offsetWidth) return
      setBox({ left: item.offsetLeft, top: item.offsetTop, width: item.offsetWidth, height: item.offsetHeight })
    }

    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(list)
    return () => observer.disconnect()
  }, [name])

  return [listRef, box]
}
