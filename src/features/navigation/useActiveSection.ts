'use client'

import { useEffect, useState } from 'react'

/**
 * Id of the section currently crossing the reading line (a third of the viewport
 * from the top), plus the overall scroll progress (0-1).
 */
export function useActiveSection(ids: readonly string[]) {
  const [active, setActive] = useState(ids[0])
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    let frame = 0

    const update = () => {
      frame = 0
      const line = window.innerHeight / 3
      let current = ids[0]

      for (const id of ids) {
        const element = document.getElementById(id)
        if (element && element.getBoundingClientRect().top <= line) {
          current = id
        }
      }

      const max = document.documentElement.scrollHeight - window.innerHeight
      setActive(current)
      setProgress(max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0)
    }

    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)

    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [ids])

  return { active, progress }
}
