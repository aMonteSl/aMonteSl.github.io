'use client'

import { useEffect, type RefObject } from 'react'
import { whenIdle } from '@/lib/idle'
import { hasKeyboardFocus, useReducedMotion } from '@/lib/motion'

/** The line is drawn down to this share of the screen; what is below has not been reached yet */
const TIP_SHARE = 0.78
/** Going back up, the line is only taken back from here down: the rows being read stay */
const RETREAT_SHARE = 0.92
/** Distance from the top of a row to its commit (`--node` in journeyLog.css) */
const NODE_PROPERTY = '--node'

/**
 * Draws the log as the visitor scrolls down: each `[data-row]` uncovers its slice of the graph
 * (`--drawn`) and shows its commit when the line gets to it. Going back up, the line is taken back as
 * its rows leave through the bottom of the screen.
 *
 * The HTML is served complete. Rows are only hidden here, below the line. The state lives in the DOM
 * because it changes on every frame of the scroll.
 */
export function useDrawOnScroll(listRef: RefObject<HTMLElement | null>) {
  const isReduced = useReducedMotion(true)

  useEffect(() => {
    const list = listRef.current
    if (!list || isReduced) return

    let frame = 0
    let lastScrollY = window.scrollY
    /** How much is drawn of the first unfinished row, in px */
    let drawn = 0
    let tipRow: HTMLElement | undefined

    /** Read each time: the filter takes rows away and brings them back, finished */
    const getRows = () => [...list.children] as HTMLElement[]
    /** The row the line is in; past the last one when it is complete */
    const findTip = (rows: HTMLElement[]) => {
      const index = rows.findIndex((row) => row.dataset.row !== '')
      return index < 0 ? rows.length : index
    }

    const finish = (row: HTMLElement) => {
      row.dataset.row = ''
      row.style.removeProperty('--drawn')
    }

    const paint = (row: HTMLElement) => {
      const node = parseFloat(getComputedStyle(row).getPropertyValue(NODE_PROPERTY)) || 0
      row.dataset.row = drawn > 0 && drawn >= node ? 'reached' : 'pending'
      if (drawn > 0) row.style.setProperty('--drawn', `${drawn}px`)
      else row.style.removeProperty('--drawn')
    }

    /** Takes the line back to `limit`, a height on the screen; returns the row it ends in */
    const retreat = (rows: HTMLElement[], index: number, limit: number) => {
      if (index < rows.length) drawn = Math.min(drawn, Math.max(0, limit - rows[index].getBoundingClientRect().top))
      while (index > 0) {
        const row = rows[index - 1]
        const { top, bottom } = row.getBoundingClientRect()
        if (bottom <= limit || hasKeyboardFocus(row)) break
        if (index < rows.length) {
          drawn = 0
          paint(rows[index])
        }
        index--
        drawn = Math.max(0, limit - top)
      }
      return index
    }

    const advance = (rows: HTMLElement[], index: number, tip: number) => {
      for (; index < rows.length; index++) {
        const { top, height } = rows[index].getBoundingClientRect()
        drawn = Math.max(drawn, tip - top)
        if (drawn < height) break
        finish(rows[index])
        drawn = 0
      }
      return index
    }

    const draw = () => {
      frame = 0
      const isGoingUp = window.scrollY < lastScrollY
      lastScrollY = window.scrollY

      const rows = getRows()
      let index = findTip(rows)
      // The filter took away the row the line was in
      if (rows[index] !== tipRow) drawn = 0
      if (isGoingUp) index = retreat(rows, index, window.innerHeight * RETREAT_SHARE)
      index = advance(rows, index, window.innerHeight * TIP_SHARE)

      tipRow = rows[index]
      if (!tipRow) {
        delete list.dataset.drawing
        return
      }
      paint(tipRow)
      const tip = tipRow.getBoundingClientRect().top + drawn - list.getBoundingClientRect().top
      list.style.setProperty('--tip', `${tip}px`)
      list.dataset.drawing = String(tip > 0)
    }
    const schedule = () => {
      frame ||= requestAnimationFrame(draw)
    }

    /** Tabbing can land on a commit the line has not reached: show everything down to it */
    const revealFocused = ({ target }: FocusEvent) => {
      const row = target instanceof Element ? target.closest<HTMLElement>('[data-row]') : null
      const rows = getRows()
      const index = row ? rows.indexOf(row) : -1
      if (index < findTip(rows)) return
      rows.slice(0, index + 1).forEach(finish)
      drawn = 0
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
      getRows().forEach((row) => {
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
      getRows().forEach(finish)
    }
  }, [listRef, isReduced])
}
