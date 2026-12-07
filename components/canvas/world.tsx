"use client"

import * as React from "react"

import type { Bounds } from "./camera"
import type { CanvasGroup } from "./types"

const COLUMN_WIDTH = 720
const GAP = 80
// The shape the layout aims for, height over width, so a fit fills a landscape screen.
const TARGET_ASPECT = 0.6

type Placement = { left: number; top: number; width: number }
type Assignment = { count: number; columns: number[] }

/** Picks a column (or two, for a wide group) for each group, from its measured height: the shortest one so far. */
function assignInto(count: number, groups: CanvasGroup[], heights: number[]) {
  const columnBottoms = new Array<number>(count).fill(0)
  const columns = groups.map((group, i) => {
    let column = 0
    if (group.wide && count > 1) {
      let best = Infinity
      for (let c = 0; c < count - 1; c++) {
        const top = Math.max(columnBottoms[c], columnBottoms[c + 1])
        if (top < best) [best, column] = [top, c]
      }
      columnBottoms[column] = columnBottoms[column + 1] = best + heights[i] + GAP
    } else {
      column = columnBottoms.indexOf(Math.min(...columnBottoms))
      columnBottoms[column] += heights[i] + GAP
    }
    return column
  })
  return { columns, height: Math.max(...columnBottoms) - GAP }
}

/** Tries each column count once and keeps the one whose layout is closest to the target shape. */
function assignColumns(groups: CanvasGroup[], heights: number[]): Assignment {
  let best: Assignment & { score: number } = { count: 1, columns: groups.map(() => 0), score: Infinity }
  for (let count = 2; count <= 12; count++) {
    const { columns, height } = assignInto(count, groups, heights)
    const width = count * COLUMN_WIDTH + (count - 1) * GAP
    const score = Math.abs(Math.log(height / width / TARGET_ASPECT))
    if (score < best.score) best = { count, columns, score }
  }
  return best
}

/** Stacks each group in the columns it was given, so a group that grows only moves the groups below it. */
function place(groups: CanvasGroup[], heights: number[], { count, columns }: Assignment) {
  const columnBottoms = new Array<number>(count).fill(0)
  const placements: Placement[] = groups.map((group, i) => {
    const c = columns[i]
    const span = group.wide ? 2 : 1
    const top = Math.max(...columnBottoms.slice(c, c + span))
    for (let k = c; k < c + span; k++) columnBottoms[k] = top + heights[i] + GAP
    return { left: c * (COLUMN_WIDTH + GAP), top, width: span * COLUMN_WIDTH + (span - 1) * GAP }
  })
  return {
    placements,
    width: Math.max(0, ...placements.map((p) => p.left + p.width)),
    height: Math.max(0, Math.max(...columnBottoms) - GAP),
  }
}

type WorldProps = {
  groups: CanvasGroup[]
  muted: string
  onLayout: (bounds: Bounds) => void
}

/**
 * Lays the groups out in columns from their measured size, title and border included. Positions depend only on
 * heights, and heights never depend on positions, so measuring cannot loop.
 */
export const World = React.memo(function World({ groups, muted, onLayout }: WorldProps) {
  const [heights, setHeights] = React.useState<(number | null)[]>(() => groups.map(() => null))
  const [assignment, setAssignment] = React.useState<Assignment | null>(null)
  const nodes = React.useRef<(HTMLDivElement | null)[]>([])

  React.useEffect(() => {
    const observer = new ResizeObserver((entries) => {
      setHeights((previous) => {
        let next = previous
        for (const entry of entries) {
          const index = Number((entry.target as HTMLElement).dataset.groupIndex)
          const height = entry.borderBoxSize?.[0]?.blockSize ?? (entry.target as HTMLElement).offsetHeight
          if (next[index] !== height) {
            if (next === previous) next = [...previous]
            next[index] = height
          }
        }
        return next
      })
    })
    nodes.current.forEach((node) => node && observer.observe(node))
    return () => observer.disconnect()
  }, [groups])

  const measured = heights.every((h): h is number => h !== null)
  // Columns are picked once, from the first full measurement; later size changes only restack within them.
  if (measured && !assignment) setAssignment(assignColumns(groups, heights))
  const layout = measured && assignment ? place(groups, heights, assignment) : null

  React.useEffect(() => {
    if (layout) onLayout({ width: layout.width, height: layout.height })
  }, [layout?.width, layout?.height, onLayout]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      {groups.map((group, i) => {
        const placement = layout?.placements[i]
        const width = group.wide ? COLUMN_WIDTH * 2 + GAP : COLUMN_WIDTH
        return (
          <div
            key={group.title}
            ref={(node) => {
              nodes.current[i] = node
            }}
            data-group-index={i}
            data-canvas-empty=""
            className="pointer-events-auto absolute"
            style={{
              left: placement?.left ?? 0,
              top: placement?.top ?? 0,
              width,
              visibility: placement ? "visible" : "hidden",
            }}
          >
            <GroupFrame group={group} muted={muted} />
          </div>
        )
      })}
    </>
  )
})

function GroupFrame({ group, muted }: { group: CanvasGroup; muted: string }) {
  const columns = Math.min(group.columns ?? 3, group.examples.length)
  const id = `canvas-group-${group.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`
  return (
    <section aria-labelledby={id} data-canvas-empty="">
      <h2
        id={id}
        data-canvas-empty=""
        style={{ color: muted, fontSize: 13, fontWeight: 500, lineHeight: "16px", margin: "0 0 8px" }}
      >
        {group.title}
      </h2>
      <div
        data-canvas-empty=""
        style={{
          padding: 32,
          borderRadius: 16,
          border: `1px dashed color-mix(in oklab, ${muted} 25%, transparent)`,
          display: "grid",
          gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
          columnGap: 40,
          rowGap: 36,
          alignItems: "start",
        }}
      >
        {group.examples.map((example) => (
          <figure
            key={example.label}
            data-canvas-empty=""
            style={{
              margin: 0,
              minWidth: 0,
              display: "flex",
              flexDirection: "column",
              gap: 12,
              gridColumn: example.full ? "1 / -1" : undefined,
            }}
          >
            <figcaption data-canvas-empty="" style={{ color: muted, fontSize: 12, lineHeight: "16px" }}>
              {example.label}
            </figcaption>
            <div style={{ minWidth: 0 }}>{example.node}</div>
          </figure>
        ))}
      </div>
    </section>
  )
}
