'use client'

import { useCallback, useMemo, useState, type PointerEvent } from 'react'
import { useLocale, useTranslations } from '@/i18n'
import { JOURNEY_ENTRIES, TIMELINE_END, TIMELINE_START } from '@/content/journey'
import { createJourneyFormat } from './journeyFormat'
import { buildJourneyItems, type JourneyItem } from './journeyItems'
import { LANE_ORDER } from './timelineConfig'
import { getVisibleTimelineYears, getYearState } from './timelineMath'
import type { JourneyLane } from './types'
import { useJourneyToday } from './useJourneyToday'

/** What the visitor points at: an entry, or one of its milestones */
export interface JourneyTarget {
  entryId: string
  milestoneId?: string
}

function isSameTarget(a: JourneyTarget | null, b: JourneyTarget): boolean {
  return a?.entryId === b.entryId && a.milestoneId === b.milestoneId
}

/**
 * State shared by every view of the journey: the items placed in time, their texts, the lane
 * filter, the open year and what is hovered or selected.
 */
export function useJourneyState() {
  const t = useTranslations('journey')
  const { locale } = useLocale()
  const today = useJourneyToday()
  const [hovered, setHovered] = useState<JourneyTarget | null>(null)
  const [selected, setSelected] = useState<JourneyTarget | null>(null)
  const [openYear, setOpenYear] = useState<number | null>(null)
  const [visibleLanes, setVisibleLanes] = useState<Set<JourneyLane>>(() => new Set(LANE_ORDER))

  const format = useMemo(() => createJourneyFormat(locale), [locale])
  const items = useMemo(() => buildJourneyItems(JOURNEY_ENTRIES, today), [today])
  const years = useMemo(
    () => getVisibleTimelineYears(JOURNEY_ENTRIES, today, TIMELINE_START, TIMELINE_END)
      .map((year) => getYearState(year, JOURNEY_ENTRIES, today)),
    [today],
  )

  // Hover previews; leaving goes back to the selection
  const active = hovered ?? selected
  const activeItem = active ? items.find((item) => item.id === active.entryId) ?? null : null
  const activeMilestone = activeItem?.milestones.find((milestone) => milestone.id === active?.milestoneId) ?? null

  const toggleLane = useCallback((lane: JourneyLane) => {
    setVisibleLanes((current) => {
      const next = new Set(current)
      if (!next.delete(lane)) next.add(lane)
      return next
    })
  }, [])

  const clearSelection = useCallback(() => {
    setHovered(null)
    setSelected(null)
  }, [])

  const showYear = useCallback((year: number) => {
    setOpenYear(year)
    clearSelection()
  }, [clearSelection])

  const showAllYears = useCallback(() => {
    setOpenYear(null)
    setHovered(null)
    // The open entry is still on the map; a milestone may not be, so it closes
    setSelected((current) => (current?.milestoneId ? null : current))
  }, [])

  /** Hovered or selected itself: an entry is not active because of one of its milestones */
  const isActive = (target: JourneyTarget) => isSameTarget(hovered, target) || isSameTarget(selected, target)

  /** Props of the button that opens a target. Touch never hovers: it selects on tap. */
  const getTargetProps = (target: JourneyTarget) => {
    const hover = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return
      setHovered((current) => (isSameTarget(current, target) ? current : target))
    }

    return {
      onPointerEnter: hover,
      onPointerMove: hover,
      onPointerLeave: () => setHovered((current) => (isSameTarget(current, target) ? null : current)),
      onClick: () => setSelected((current) => (isSameTarget(current, target) ? null : target)),
      'aria-pressed': isSameTarget(selected, target),
    }
  }

  return {
    today,
    todayLabel: format.date(today),
    years,
    items,
    format,
    visibleLanes,
    toggleLane,
    openYear,
    showYear,
    showAllYears,
    selected,
    activeItem,
    activeMilestone,
    clearSelection,
    isActive,
    getTargetProps,
    getTitle: (item: JourneyItem) => t(`entries.${item.id}.role`),
    getMilestoneLabel: (item: JourneyItem, milestoneId: string) => t(`entries.${item.id}.highlights.${milestoneId}`),
    /** An entry that has not started yet shows its start date instead of a period */
    getPeriod: (item: JourneyItem) => (
      item.status === 'upcoming'
        ? t('startsOn', { date: format.date(item.start) })
        : format.period(item.entry, t('present'))
    ),
  }
}

export type JourneyState = ReturnType<typeof useJourneyState>
