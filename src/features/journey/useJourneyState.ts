'use client'

import { useCallback, useMemo, useState } from 'react'
import { useLocale, useTranslations } from '@/i18n'
import { CURRENT_ROLE_ID, JOURNEY_ENTRIES } from '@/content/journey'
import { createJourneyFormat } from './journeyFormat'
import { buildJourneyItems, type JourneyItem } from './journeyItems'
import { buildJourneyLog } from './journeyRows'
import { LANE_ORDER } from './timelineConfig'
import type { JourneyLane } from './types'
import { useJourneyToday } from './useJourneyToday'

function toggled<T>(current: Set<T>, value: T): Set<T> {
  const next = new Set(current)
  if (!next.delete(value)) next.add(value)
  return next
}

/** State of the journey: the rows of the log, their texts, the lane filter and which rows are open */
export function useJourneyState() {
  const t = useTranslations('journey')
  const { locale } = useLocale()
  const today = useJourneyToday()
  const [visibleLanes, setVisibleLanes] = useState<Set<JourneyLane>>(() => new Set(LANE_ORDER))
  // The current role starts open: it is what most visitors look for, and it shows that rows open
  const [openRows, setOpenRows] = useState<Set<string>>(() => new Set([CURRENT_ROLE_ID]))

  const format = useMemo(() => createJourneyFormat(locale), [locale])
  const items = useMemo(() => buildJourneyItems(JOURNEY_ENTRIES, today), [today])
  const rows = useMemo(
    () => buildJourneyLog(items.filter((item) => visibleLanes.has(item.lane)), today),
    [items, visibleLanes, today],
  )

  const toggleLane = useCallback((lane: JourneyLane) => setVisibleLanes((current) => toggled(current, lane)), [])
  const toggleRow = useCallback((id: string) => setOpenRows((current) => toggled(current, id)), [])

  return {
    todayLabel: format.date(today),
    rows,
    format,
    lanes: LANE_ORDER.filter((lane) => visibleLanes.has(lane)),
    visibleLanes,
    toggleLane,
    openRows,
    toggleRow,
    getTitle: (item: JourneyItem) => t(`entries.${item.id}.role`),
    getOrganization: (item: JourneyItem) => t(`entries.${item.id}.org`),
    getDescription: (item: JourneyItem) => t(`entries.${item.id}.desc`),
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
