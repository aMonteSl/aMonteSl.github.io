import type { CSSProperties } from 'react'
import { cn } from '@/lib/utils'
import type { JourneyItem } from './journeyItems'
import type { LogRow } from './journeyRows'
import { LANE_STYLES } from './timelineConfig'
import type { JourneyLane } from './types'

interface JourneyGraphProps {
  row: LogRow
  /** Visible lanes, left to right after the trunk */
  lanes: JourneyLane[]
  /** Entry whose branch stands out while it is pointed at */
  tracedId: string | null
}

/** Slice of the graph that belongs to one row. The shapes are in journeyLog.css. */
export function JourneyGraph({ row, lanes, tracedId }: JourneyGraphProps) {
  const branch = (item: JourneyItem) => ({
    'data-traced': tracedId === null ? undefined : tracedId === item.id,
    style: { '--column': lanes.indexOf(item.lane) + 1, '--color': LANE_STYLES[item.lane].hex } as CSSProperties,
  })

  return (
    <div className="journey-graph" aria-hidden="true">
      <span
        className={cn(
          'journey-line',
          row.kind === 'today' && 'journey-line-down',
          row.kind === 'root' && 'journey-line-up',
          row.isPlanned && 'journey-line-planned',
        )}
      />
      {row.through.map((item) => <span key={item.id} className="journey-line" {...branch(item)} />)}

      {row.kind === 'today' && (
        <>
          {row.ongoing.map((item) => (
            <span key={item.id} className="contents">
              <span className="journey-line journey-line-down" {...branch(item)} />
              <span className="journey-node journey-node-live" {...branch(item)} />
            </span>
          ))}
          <span className="journey-node journey-node-head" />
        </>
      )}

      {row.kind === 'entry' && (
        <>
          {!row.item.isPoint && <span className="journey-line journey-line-up" {...branch(row.item)} />}
          {row.item.isPoint && row.item.status === 'completed' && <Curve side="merge" {...branch(row.item)} />}
          <Curve side="fork" isPlanned={row.item.status === 'upcoming'} {...branch(row.item)} />
          <span
            className={cn('journey-node', row.item.status === 'upcoming' && 'journey-node-planned')}
            {...branch(row.item)}
          />
        </>
      )}

      {row.kind === 'milestone' && (
        <>
          <span className="journey-line" {...branch(row.item)} />
          <span className="journey-node journey-node-small" {...branch(row.item)} />
        </>
      )}

      {row.kind === 'end' && (
        <>
          <span className="journey-line journey-line-after-bend" {...branch(row.item)} />
          <Curve side="end" {...branch(row.item)} />
          <span className="journey-node journey-node-merge" />
        </>
      )}

      {row.kind === 'root' && <span className="journey-node journey-node-head" />}
    </div>
  )
}

interface CurveProps {
  /**
   * `fork`: below the commit, the branch leaves the trunk. `end`: below a merge, the branch comes
   * back. `merge`: above a one-day event, which leaves and comes back in the same row.
   */
  side: 'fork' | 'end' | 'merge'
  isPlanned?: boolean
  style: CSSProperties
}

/** Joins a branch and the trunk. It stretches to the distance between them without thickening. */
function Curve({ side, isPlanned, ...props }: CurveProps) {
  const d = side === 'fork' ? 'M100 0C100 55 0 45 0 100' : 'M100 100C100 45 0 55 0 0'

  return (
    <svg
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      className={`journey-curve journey-curve-${side}`}
      {...props}
    >
      <path d={d} vectorEffect="non-scaling-stroke" strokeDasharray={isPlanned ? '3 5' : undefined} />
    </svg>
  )
}
