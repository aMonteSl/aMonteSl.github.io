'use client'

import { useEffect, type RefObject } from 'react'
import { whenIdle } from '@/lib/idle'
import { useReducedMotion } from '@/lib/motion'

/** The line is drawn down to this share of the screen; what is below has not been reached yet */
const TIP_SHARE = 0.78
/** Distance from the top of a row to its commit (`--node` in journeyLog.css) */
const NODE_PROPERTY = '--node'

/**
 * Draws the log as the visitor scrolls down: each `[data-row]` uncovers its slice of the graph
 * (`--drawn`) and shows its commit when the line gets to it.
 *
 * The HTML is served complete. Rows are only hidden here, below the line, and once drawn they
 * stay drawn. The state lives in the DOM because it changes on every frame of the scroll.
 */
export function useDrawOnScroll(listRef: RefObject<HTMLElement | null>) {
  const isReduced = useReducedMotion(true)

  useEffect(() => {
    const list = listRef.current
    if (!list || isReduced) return

    let pending = [...list.querySelectorAll<HTMLElement>('[data-row]')]
    let frame = 0

    const finish = (row: HTMLElement) => {
      row.dataset.row = ''
      row.style.removeProperty('--drawn')
    }

    const draw = () => {
      frame = 0
      const tip = window.innerHeight * TIP_SHARE
      // The filter may have taken some rows away
      pending = pending.filter((row) => row.isConnected)

      while (pending.length > 0) {
        const [row] = pending
        const { top, height } = row.getBoundingClientRect()
        const drawn = tip - top
        if (drawn >= height) {
          finish(row)
          pending.shift()
          continue
        }
        if (drawn > 0) {
          row.style.setProperty('--drawn', `${drawn}px`)
          const node = parseFloat(getComputedStyle(row).getPropertyValue(NODE_PROPERTY)) || 0
          if (drawn >= node) row.dataset.row = 'reached'
        }
        break
      }

      if (pending.length === 0) return stop()
      // A row that opened after being drawn can reach below the line: the spark waits at its end
      const drawn = Math.max(tip, pending[0].getBoundingClientRect().top) - list.getBoundingClientRect().top
      list.style.setProperty('--tip', `${drawn}px`)
      list.dataset.drawing = String(tip > list.getBoundingClientRect().top)
    }
    const schedule = () => {
      frame ||= requestAnimationFrame(draw)
    }

    /** Tabbing can land on a commit the line has not reached: show everything down to it */
    const revealFocused = ({ target }: FocusEvent) => {
      const row = target instanceof Element ? target.closest<HTMLElement>('[data-row]') : null
      const index = row ? pending.indexOf(row) : -1
      if (index >= 0) pending.splice(0, index + 1).forEach(finish)
    }

    // Rows also move when one of them opens or the filter takes some away
    const resize = new ResizeObserver(schedule)

    const stop = () => {
      cancelAnimationFrame(frame)
      resize.disconnect()
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      list.removeEventListener('focusin', revealFocused)
      delete list.dataset.drawing
    }

    const start = () => {
      pending.forEach((row) => {
        row.dataset.row = 'pending'
      })
      window.addEventListener('scroll', schedule, { passive: true })
      window.addEventListener('resize', schedule)
      resize.observe(list)
      list.addEventListener('focusin', revealFocused)
      draw()
    }

    // Hiding the rows restyles the whole log. Far below the screen it can wait until the page has come in
    const isFar = list.getBoundingClientRect().top > window.innerHeight * 2
    const cancelStart = isFar ? whenIdle(start) : start()

    return () => {
      cancelStart?.()
      stop()
      pending.forEach(finish)
    }
  }, [listRef, isReduced])
}
