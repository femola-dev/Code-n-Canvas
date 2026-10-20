"use client"

import * as React from "react"
import { GripVerticalIcon } from "lucide-react"

import { type BeamsHandle, type Box, FlowBeams } from "./beams"
import type { Bounds } from "./camera"
import { type Build, builds } from "./builds"
import { BuildSlot } from "./builds-frame"
import { type Position, clampPosition, loadPositions, savePositions } from "./freeform-store"
import type { CameraController } from "./use-camera"

// The freeform Builds canvas: every build sits where it was placed, and moves only by its handle. Positions come
// from storage, then the registry, then empty space below the others. The canvas owns each item's wrapper; the
// preview inside is a slot the build is portaled into, so moving an item never re-renders or remounts it.

const DEFAULT_WIDTH = 720
const GAP = 80
// The shape the first automatic placement aims for, height over width, so a fit fills a landscape screen.
const TARGET_ASPECT = 0.6
// Room between the cells of the flow layout, wide enough for connectors to run through without touching a build.
const GRID_GAP_X = 360
const GRID_GAP_Y = 360
const KEY_STEP = 8
const KEY_STEP_LARGE = 48

type Size = { width: number; height: number }

const widthOf = (build: Build) => build.width ?? DEFAULT_WIDTH

// Changes whenever the layout in source does, so a new layout replaces positions saved against the old one.
// The leading tag versions how the layout is computed; bump it when placement rules change.
const LAYOUT_KEY = JSON.stringify(["flow-grid-1", ...builds.map((build) => [build.id, build.grid?.row, build.grid?.column, build.x, build.y, build.width])])

if (process.env.NODE_ENV !== "production") {
  const ids = new Set<string>()
  const titles = new Set<string>()
  for (const build of builds) {
    if (ids.has(build.id)) console.warn(`[builds] Duplicate id "${build.id}": saved positions will collide.`)
    if (titles.has(build.title)) console.warn(`[builds] Duplicate title "${build.title}": copied names will be ambiguous.`)
    ids.add(build.id)
    titles.add(build.title)
  }
}

/** Shelf-packs items left to right from an origin, wrapping rows at a width. */
function pack(items: { id: string; size: Size }[], origin: Position, rowWidth: number) {
  const placed = new Map<string, Position>()
  let x = origin.x
  let y = origin.y
  let rowHeight = 0
  for (const { id, size } of items) {
    if (x > origin.x && x + size.width > origin.x + rowWidth) {
      x = origin.x
      y += rowHeight + GAP
      rowHeight = 0
    }
    placed.set(id, { x, y })
    x += size.width + GAP
    rowHeight = Math.max(rowHeight, size.height)
  }
  return placed
}

function boundsOf(boxes: { position: Position; size: Size }[]): Bounds | null {
  if (boxes.length === 0) return null
  const left = Math.min(...boxes.map((b) => b.position.x))
  const top = Math.min(...boxes.map((b) => b.position.y))
  const right = Math.max(...boxes.map((b) => b.position.x + b.size.width))
  const bottom = Math.max(...boxes.map((b) => b.position.y + b.size.height))
  return { x: left, y: top, width: right - left, height: bottom - top }
}

/** The point of each grid cell: columns as wide as their widest build, rows as tall as their tallest. */
function gridPositions(sizes: Map<string, Size>) {
  const columns = new Map<number, number>()
  const rows = new Map<number, number>()
  for (const build of builds) {
    if (!build.grid) continue
    const size = sizes.get(build.id) ?? { width: widthOf(build), height: 0 }
    columns.set(build.grid.column, Math.max(columns.get(build.grid.column) ?? 0, size.width))
    rows.set(build.grid.row, Math.max(rows.get(build.grid.row) ?? 0, size.height))
  }
  const offsets = (spans: Map<number, number>, gap: number) => {
    const at = new Map<number, number>()
    let next = 0
    for (const index of [...spans.keys()].sort((a, b) => a - b)) {
      at.set(index, next)
      next += spans.get(index)! + gap
    }
    return at
  }
  const x = offsets(columns, GRID_GAP_X)
  const y = offsets(rows, GRID_GAP_Y)
  return new Map(builds.flatMap((build) => (build.grid ? [[build.id, { x: x.get(build.grid.column)!, y: y.get(build.grid.row)! }] as const] : [])))
}

/** Places the builds that have no position yet, without moving any that do: grid builds in their cell, the rest
 * into empty space below everything. */
function placeNew(pending: Build[], placed: Map<string, Position>, sizes: Map<string, Size>) {
  const cells = gridPositions(sizes)
  const result = new Map<string, Position>()
  for (const build of pending) {
    const cell = cells.get(build.id)
    if (cell) result.set(build.id, cell)
  }
  const rest = pending.filter((build) => !result.has(build.id))
  if (rest.length === 0) return result
  const known = new Map([...placed, ...result])
  for (const [id, position] of shelve(rest, known, sizes)) result.set(id, position)
  return result
}

function shelve(pending: Build[], placed: Map<string, Position>, sizes: Map<string, Size>) {
  const items = pending.map((build) => ({ id: build.id, size: sizes.get(build.id)! }))
  const existing = boundsOf([...placed].map(([id, position]) => ({ position, size: sizes.get(id) ?? { width: 0, height: 0 } })))
  const widest = Math.max(...items.map((item) => item.size.width))
  if (!existing) {
    const area = items.reduce((sum, item) => sum + (item.size.width + GAP) * (item.size.height + GAP), 0)
    return pack(items, { x: 0, y: 0 }, Math.max(widest, Math.sqrt(area / TARGET_ASPECT)))
  }
  // A new row under everything that is already placed.
  const below = { x: existing.x ?? 0, y: (existing.y ?? 0) + existing.height + GAP }
  return pack(items, below, Math.max(widest, existing.width))
}

export function FreeformWorld({ camera, muted }: { camera: CameraController; muted: string }) {
  // Positions are read from storage on the client, after mount, so the server and first client render agree.
  const [positions, setPositions] = React.useState<Map<string, Position> | null>(null)
  const [sizes, setSizes] = React.useState<Map<string, Size>>(() => new Map())
  const [order, setOrder] = React.useState<string[]>([])
  const initialized = React.useRef(false)
  const nodes = React.useRef(new Map<string, HTMLDivElement>())

  // The layout the current positions belong to. Positions are only ever saved under it, so an open page that has
  // not caught up with a new layout cannot save its old positions under the new one.
  const layout = React.useRef<string | null>(null)

  // Loads positions, and loads them again when the layout in source changes, even on a page that is already open.
  React.useEffect(() => {
    layout.current = LAYOUT_KEY
    const ids = new Set(builds.map((build) => build.id))
    const saved = loadPositions(ids, LAYOUT_KEY)
    for (const build of builds) {
      if (!saved.has(build.id) && build.x !== undefined && build.y !== undefined) {
        saved.set(build.id, clampPosition({ x: build.x, y: build.y }))
      }
    }
    // Reading storage is the external system this effect syncs from; it only runs once.
    setPositions(saved) // eslint-disable-line react-hooks/set-state-in-effect
  }, [LAYOUT_KEY]) // eslint-disable-line react-hooks/exhaustive-deps

  // One observer for every item, attached as items mount, so builds added later are measured too.
  const observer = React.useRef<ResizeObserver | null>(null)
  const measure = React.useCallback((id: string, node: HTMLDivElement | null) => {
    const old = nodes.current.get(id)
    if (old === node) return
    if (old) observer.current?.unobserve(old)
    if (node) {
      nodes.current.set(id, node)
      observer.current?.observe(node)
    } else nodes.current.delete(id)
  }, [])
  React.useEffect(() => {
    const instance = new ResizeObserver((entries) => {
      setSizes((previous) => {
        let next = previous
        for (const entry of entries) {
          const target = entry.target as HTMLElement
          const id = target.dataset.buildId!
          const box = entry.borderBoxSize?.[0]
          const size = box ? { width: box.inlineSize, height: box.blockSize } : { width: target.offsetWidth, height: target.offsetHeight }
          const old = previous.get(id)
          if (old && old.width === size.width && old.height === size.height) continue
          if (next === previous) next = new Map(previous)
          next.set(id, size)
        }
        return next
      })
    })
    observer.current = instance
    nodes.current.forEach((node) => instance.observe(node))
    return () => {
      instance.disconnect()
      observer.current = null
    }
  }, [])

  // Builds without a position wait, hidden, until they are measured; then they go into empty space together.
  const pending = positions ? builds.filter((build) => !positions.has(build.id)) : []
  // A grid cell's place depends on every grid build's size, so those all need measuring first.
  const ready =
    pending.length > 0 && pending.every((build) => sizes.has(build.id)) && builds.every((build) => !build.grid || sizes.has(build.id))
  if (positions && ready) {
    const next = new Map(positions)
    for (const [id, position] of placeNew(pending, positions, sizes)) next.set(id, position)
    setPositions(next)
  }

  const waiting = pending.length
  const bounds = React.useMemo(() => {
    if (!positions || waiting > 0) return null
    return boundsOf(builds.map((build) => ({ position: positions.get(build.id)!, size: sizes.get(build.id) ?? { width: widthOf(build), height: 0 } })))
  }, [positions, sizes, waiting])

  // Keeps the camera's bounds current. The first call places the camera; builds added later are revealed instead.
  const placedIds = React.useRef<Set<string>>(new Set())
  React.useEffect(() => {
    if (!positions || !bounds) return
    camera.onLayout(bounds)
    const fresh = builds.filter((build) => !placedIds.current.has(build.id))
    if (initialized.current && fresh.length > 0) {
      const box = boundsOf(fresh.map((build) => ({ position: positions.get(build.id)!, size: sizes.get(build.id)! })))
      if (box) camera.reveal(box)
    }
    placedIds.current = new Set(builds.map((build) => build.id))
    initialized.current = true
    if (layout.current) savePositions(positions, layout.current)
  }, [bounds, positions, sizes, camera])

  const commit = React.useCallback((id: string, position: Position) => {
    setPositions((previous) => {
      if (!previous) return previous
      const next = new Map(previous)
      next.set(id, clampPosition(position))
      return next
    })
  }, [])

  const raise = React.useCallback((id: string) => {
    setOrder((previous) => (previous[previous.length - 1] === id ? previous : [...previous.filter((x) => x !== id), id]))
  }, [])

  // The flows between builds follow every committed position, and the dragged build's live one.
  const beams = React.useRef<BeamsHandle>(null)
  const boxes = React.useMemo(() => {
    const map = new Map<string, Box>()
    if (!positions || waiting > 0) return map
    for (const build of builds) {
      const position = positions.get(build.id)
      const size = sizes.get(build.id)
      if (position && size) map.set(build.id, { ...position, ...size })
    }
    return map
  }, [positions, sizes, waiting])
  const onDragFrame = React.useCallback(
    (id: string, position: Position) => {
      const size = sizes.get(id)
      if (size) beams.current?.preview(id, { ...position, ...size })
    },
    [sizes],
  )

  const instructionsId = React.useId()

  return (
    <>
      <FlowBeams ref={beams} boxes={boxes} />
      <p id={instructionsId} className="sr-only">
        Drag the handle to move this build, or use the arrow keys. Hold Shift with an arrow key to move farther.
      </p>
      {builds.map((build) => {
        const position = positions?.get(build.id)
        return (
          <FreeformItem
            key={build.id}
            build={build}
            position={position}
            zIndex={order.indexOf(build.id) + 1}
            muted={muted}
            camera={camera}
            instructionsId={instructionsId}
            onMeasure={measure}
            onCommit={commit}
            onRaise={raise}
            onDragFrame={onDragFrame}
          />
        )
      })}
    </>
  )
}

type FreeformItemProps = {
  build: Build
  position: Position | undefined
  zIndex: number
  muted: string
  camera: CameraController
  instructionsId: string
  onMeasure: (id: string, node: HTMLDivElement | null) => void
  onCommit: (id: string, position: Position) => void
  onRaise: (id: string) => void
  onDragFrame: (id: string, position: Position) => void
}

function FreeformItem({ build, position, zIndex, muted, camera, instructionsId, onMeasure, onCommit, onRaise, onDragFrame }: FreeformItemProps) {
  const wrapper = React.useRef<HTMLDivElement | null>(null)
  const drag = React.useRef<{ pointerId: number; startX: number; startY: number; from: Position; to: Position; frame: number | null } | null>(null)
  const x = position?.x ?? 0
  const y = position?.y ?? 0

  const ref = React.useCallback(
    (node: HTMLDivElement | null) => {
      wrapper.current = node
      onMeasure(build.id, node)
    },
    [onMeasure, build.id],
  )

  // During a drag only this wrapper's transform changes, once per frame; the position is committed on release.
  const paint = (to: Position) => {
    if (wrapper.current) wrapper.current.style.transform = `translate3d(${to.x}px, ${to.y}px, 0)`
  }

  const finish = (handle: HTMLElement, pointerId: number) => {
    const active = drag.current
    if (!active || active.pointerId !== pointerId) return
    if (active.frame !== null) cancelAnimationFrame(active.frame)
    drag.current = null
    if (handle.hasPointerCapture(pointerId)) handle.releasePointerCapture(pointerId)
    paint(active.to)
    onCommit(build.id, active.to)
  }

  const onPointerDown = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (event.button !== 0 || !position) return
    event.preventDefault()
    const handle = event.currentTarget
    handle.focus({ preventScroll: true })
    handle.setPointerCapture(event.pointerId)
    onRaise(build.id)
    drag.current = { pointerId: event.pointerId, startX: event.clientX, startY: event.clientY, from: position, to: position, frame: null }
  }

  const onPointerMove = (event: React.PointerEvent<HTMLButtonElement>) => {
    const active = drag.current
    if (!active || active.pointerId !== event.pointerId) return
    // Pointer movement is in screen pixels; the item moves in canvas pixels at the current zoom.
    const { z } = camera.get()
    active.to = clampPosition({ x: active.from.x + (event.clientX - active.startX) / z, y: active.from.y + (event.clientY - active.startY) / z })
    if (active.frame === null) {
      active.frame = requestAnimationFrame(() => {
        active.frame = null
        paint(active.to)
        onDragFrame(build.id, active.to)
      })
    }
  }

  const onKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (!position) return
    const step = event.shiftKey ? KEY_STEP_LARGE : KEY_STEP
    const moves: Record<string, Position> = {
      ArrowLeft: { x: position.x - step, y: position.y },
      ArrowRight: { x: position.x + step, y: position.y },
      ArrowUp: { x: position.x, y: position.y - step },
      ArrowDown: { x: position.x, y: position.y + step },
    }
    const to = moves[event.key]
    if (!to) return
    event.preventDefault()
    onCommit(build.id, to)
  }

  // Abandoned drags, from a lost window or a hidden tab, keep the position reached so far.
  React.useEffect(() => {
    const end = () => {
      const active = drag.current
      const handle = wrapper.current?.querySelector<HTMLElement>("[data-move-handle]")
      if (active && handle) finish(handle, active.pointerId)
    }
    const onVisibility = () => document.hidden && end()
    window.addEventListener("blur", end)
    document.addEventListener("visibilitychange", onVisibility)
    return () => {
      window.removeEventListener("blur", end)
      document.removeEventListener("visibilitychange", onVisibility)
      if (drag.current?.frame != null) cancelAnimationFrame(drag.current.frame)
    }
  })

  return (
    <div
      ref={ref}
      data-build-id={build.id}
      data-freeform-item=""
      className="pointer-events-auto absolute top-0 left-0"
      style={{ width: widthOf(build), transform: `translate3d(${x}px, ${y}px, 0)`, zIndex, visibility: position ? "visible" : "hidden" }}
    >
      <div data-canvas-empty="" className="mb-2 flex h-6 min-w-0 items-center gap-1">
        <button
          type="button"
          data-move-handle=""
          aria-label={`Move ${build.title}`}
          aria-describedby={instructionsId}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={(event) => finish(event.currentTarget, event.pointerId)}
          onPointerCancel={(event) => finish(event.currentTarget, event.pointerId)}
          onLostPointerCapture={(event) => finish(event.currentTarget, event.pointerId)}
          onKeyDown={onKeyDown}
          onFocus={() => onRaise(build.id)}
          className="flex size-6 shrink-0 cursor-default touch-none items-center justify-center rounded-md text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
        >
          <GripVerticalIcon className="size-4" aria-hidden />
        </button>
        <CopyName title={build.title} />
      </div>
      <div
        className="overflow-hidden rounded-xl"
        style={{ boxShadow: `0 0 0 1px color-mix(in oklab, ${muted} 25%, transparent)` }}
      >
        <BuildSlot id={build.id} system={build.system} height={build.height} />
      </div>
    </div>
  )
}

type CopyState = "idle" | "copied" | "failed"

/** The build's name. Clicking it, or Enter or Space on it, copies the exact name. */
function CopyName({ title }: { title: string }) {
  const [state, setState] = React.useState<CopyState>("idle")
  const timer = React.useRef<number | null>(null)
  const hintId = React.useId()

  React.useEffect(() => () => {
    if (timer.current !== null) window.clearTimeout(timer.current)
  }, [])

  async function copy() {
    if (timer.current !== null) window.clearTimeout(timer.current)
    try {
      if (!navigator.clipboard?.writeText) throw new Error("Clipboard unavailable")
      await navigator.clipboard.writeText(title)
      setState("copied")
      timer.current = window.setTimeout(() => setState("idle"), 1600)
    } catch {
      setState("failed")
    }
  }

  return (
    <span className="group/name flex min-w-0 items-center gap-2">
      <button
        type="button"
        onClick={copy}
        aria-describedby={hintId}
        className="min-w-0 cursor-default truncate rounded-sm bg-transparent p-0 text-left text-[13px] leading-6 font-medium text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
      >
        {title}
      </button>
      <span
        id={hintId}
        data-shown={state === "idle" ? undefined : ""}
        className="shrink-0 text-xs text-muted-foreground opacity-0 transition-opacity group-hover/name:opacity-100 group-focus-within/name:opacity-100 data-shown:opacity-100"
      >
        {state === "failed" ? "Copy failed" : "Click to copy name"}
      </span>
      <span role="status" className="shrink-0 text-xs font-medium text-foreground">
        {state === "copied" ? "Copied" : ""}
      </span>
      {state === "failed" && (
        <input
          readOnly
          value={title}
          aria-label={`Name of ${title}, selected so you can copy it`}
          autoFocus
          onFocus={(event) => event.currentTarget.select()}
          onBlur={() => setState("idle")}
          className="h-6 min-w-40 rounded-md border border-border bg-background px-2 text-xs text-foreground"
        />
      )}
    </span>
  )
}
