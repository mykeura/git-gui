// SPDX-FileCopyrightText: 2026 Miguel Euraque
// SPDX-License-Identifier: MIT
/**
 * Graph primitives: lane → color mapping, the per-row SVG slice, and the
 * windowing hook the page's virtualized list uses. Pure SVG — plain circles
 * for commits (rings for merges, an outer ring at HEAD), cubic curves for
 * lines changing lanes, no images.
 *
 * Lane colors reuse the SDK's PROFILE_SWATCHES (the app's twelve evenly
 * spaced identity hues, already tuned for both themes). Palette index 0 is
 * pinned to the 240° blue slot so the primary branch is always blue.
 */

import { useCallback, useEffect, useRef, useState } from 'react'
import { PROFILE_SWATCHES } from '@hermes/plugin-sdk'

import { GRAPH_PAD_X, GRAPH_COL_MIN, LANE_W, graphWidth } from './lanes'

export const ROW_H = 28

// Geometry lives in lanes.js (pure module) — re-exported for existing callers.
export { GRAPH_COL_MIN, LANE_W, graphWidth }

/** color index → CSS color. Index 0 lands on the 240° blue swatch. */
export const laneColor = i => PROFILE_SWATCHES[(i + 8) % PROFILE_SWATCHES.length]

const laneX = (lane, laneW) => GRAPH_PAD_X + lane * laneW + laneW / 2

/** One edge of a row's SVG slice: a straight pass-through line, or a cubic
 *  curve when the lane changes between rows. `x(lane)` is the caller's
 *  lane → pixel column mapping. */
function renderEdge(e, row, x, mid, rowHeight) {
  const stroke = laneColor(e.color)
  if (e.type === 'pass') {
    return (
      <line key={`p${e.lane}`} x1={x(e.lane)} y1={0} x2={x(e.lane)} y2={rowHeight} stroke={stroke} strokeWidth={2} />
    )
  }
  if (e.type === 'in') {
    const x1 = x(e.fromLane)
    const x2 = x(row.lane)
    return e.fromLane === row.lane
      ? <line key={`i${e.fromLane}`} x1={x1} y1={0} x2={x2} y2={mid} stroke={stroke} strokeWidth={2} />
      : <path key={`i${e.fromLane}`} d={`M ${x1} 0 C ${x1} ${mid}, ${x2} 0, ${x2} ${mid}`} stroke={stroke} strokeWidth={2} fill="none" />
  }
  // out
  const x1 = x(row.lane)
  const x2 = x(e.toLane)
  return e.toLane === row.lane
    ? <line key={`o${e.toLane}`} x1={x1} y1={mid} x2={x2} y2={rowHeight} stroke={stroke} strokeWidth={2} />
    : <path key={`o${e.toLane}`} d={`M ${x1} ${mid} C ${x1} ${rowHeight}, ${x2} ${mid}, ${x2} ${rowHeight}`} stroke={stroke} strokeWidth={2} fill="none" />
}

export function GraphCell({ row, rowHeight = ROW_H, laneWidth = LANE_W, lanes, hasRefs = false, dotR }) {
  const w = GRAPH_PAD_X * 2 + Math.max(1, lanes) * laneWidth
  const mid = rowHeight / 2
  const color = laneColor(row.color)
  const x = l => laneX(l, laneWidth)

  const parts = row.edges.map(e => renderEdge(e, row, x, mid, rowHeight))

  const r = dotR ?? (rowHeight >= 28 ? 4.5 : 3.5)
  const dot = row.isMerge ? (
    <circle cx={x(row.lane)} cy={mid} r={r} fill="var(--ui-bg-editor)" stroke={color} strokeWidth={2} />
  ) : (
    <circle cx={x(row.lane)} cy={mid} r={r} fill={color} />
  )

  return (
    <svg className="gg-cell-graph" width={w} height={rowHeight} aria-hidden="true">
      {hasRefs ? (
        <line x1={0} y1={mid} x2={x(row.lane) - r - 2} y2={mid} stroke={color} strokeWidth={1} opacity={0.5} />
      ) : null}
      {parts}
      {dot}
      {row.isHead ? (
        <circle cx={x(row.lane)} cy={mid} r={r + 3} fill="none" stroke={color} strokeWidth={1.5} opacity={0.55} />
      ) : null}
    </svg>
  )
}

/**
 * Windowing over a fixed-row-height scroll container. Returns the visible row
 * range (+ overscan) and the props to spread on the scroll element. Calls
 * `onNearEnd` while the tail of the list is within `endPad` rows of view.
 */
export function useWindowing({ count, rowHeight, overscan = 10, endPad = 200, onNearEnd }) {
  // Callback ref backed by state: the scroll element mounts after BackendGate
  // clears its loading state, so a []-deps mount effect would see null and
  // never attach the ResizeObserver. Re-run whenever the element changes.
  const [el, setEl] = useState(null)
  const [view, setView] = useState({ top: 0, height: 600 })
  const onNearEndRef = useRef(onNearEnd)

  useEffect(() => {
    onNearEndRef.current = onNearEnd
  })

  useEffect(() => {
    if (!el) return
    const ro = new ResizeObserver(() => {
      setView(v => (v.top === el.scrollTop && v.height === el.clientHeight
        ? v
        : { top: el.scrollTop, height: el.clientHeight }))
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [el])

  const start = Math.max(0, Math.floor(view.top / rowHeight) - overscan)
  const end = Math.min(count, Math.ceil((view.top + view.height) / rowHeight) + overscan)

  useEffect(() => {
    if (count && end >= count - endPad) onNearEndRef.current?.()
  }, [count, end, endPad])

  const onScroll = useCallback(e => {
    // currentTarget is nulled after dispatch — read it synchronously, never
    // inside the state updater (it may run later, during a queued render).
    const top = e.currentTarget.scrollTop
    setView(v => (v.top === top ? v : { ...v, top }))
  }, [])

  const scrollToRow = useCallback(i => {
    el?.scrollTo({ top: Math.max(0, i * rowHeight - 120) })
  }, [el, rowHeight])

  return { ref: setEl, start, end, onScroll, scrollToRow, totalHeight: count * rowHeight }
}
