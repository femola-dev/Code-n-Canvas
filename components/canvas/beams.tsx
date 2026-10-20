"use client"

import * as React from "react"

import { builds } from "./builds"
import { useBuildsTheme } from "./builds-frame"
import { type Flow, flows } from "./flows"
import { systems } from "./systems"

// Flows between builds, drawn under them in world coordinates: a track with an arrowhead, and a short pulse of
// light that travels it toward the next build. The light leaves a build only once it has arrived there, so it runs
// through each journey in order, then the cycle repeats. Strokes keep their screen width at every zoom.

export type Box = { x: number; y: number; width: number; height: number }
export type BeamsHandle = { preview: (id: string, box: Box) => void }

// How fast the light travels, in world px per second, and how long the canvas rests between cycles.
const SPEED = 2600
const REST_MS = 1400
// The pulse's length along a track, in world px.
const PULSE = 360
const ARROW = 44

type Geometry = { d: string; length: number; mid: { x: number; y: number }; arrow: string }

const buildSystem = new Map(builds.map((build) => [build.id, build.system]))

type Point = { x: number; y: number }
type Side = "left" | "right" | "top" | "bottom"
type Route = { flow: Flow; a: Box; b: Box; out: Side; in: Side }

// Ports on one side of a build sit this far apart at most, and a channel keeps this much clear of builds and of
// other channels.
const PORT_SPACING = 140
const CLEARANCE = 32
const CHANNEL_STEP = 28
const CORNER = 36

function cubicPoint(p: number[], t: number): Point {
  const u = 1 - t
  return {
    x: u * u * u * p[0] + 3 * u * u * t * p[2] + 3 * u * t * t * p[4] + t * t * t * p[6],
    y: u * u * u * p[1] + 3 * u * u * t * p[3] + 3 * u * t * t * p[5] + t * t * t * p[7],
  }
}

function arrowAt(tip: Point, from: Point) {
  const n = Math.hypot(tip.x - from.x, tip.y - from.y) || 1
  const ux = (tip.x - from.x) / n
  const uy = (tip.y - from.y) / n
  const back = { x: tip.x - ux * ARROW, y: tip.y - uy * ARROW }
  return `M ${tip.x} ${tip.y} L ${back.x - uy * ARROW * 0.5} ${back.y + ux * ARROW * 0.5} L ${back.x + uy * ARROW * 0.5} ${back.y - ux * ARROW * 0.5} Z`
}

/** Builds whose rows overlap connect side to side; otherwise the connector leaves the top or bottom. */
function sides(a: Box, b: Box): { out: Side; in: Side } {
  const rowsOverlap = a.y < b.y + b.height && b.y < a.y + a.height
  if (rowsOverlap && b.x >= a.x + a.width) return { out: "right", in: "left" }
  if (rowsOverlap && b.x + b.width <= a.x) return { out: "left", in: "right" }
  return b.y + b.height / 2 >= a.y + a.height / 2 ? { out: "bottom", in: "top" } : { out: "top", in: "bottom" }
}

/** Spreads the connectors that share a side of a build into separate ports, in the order of their other ends. */
function ports(routes: Route[]) {
  const groups = new Map<string, { flow: string; end: "out" | "in"; box: Box; side: Side; key: number }[]>()
  for (const route of routes) {
    for (const end of ["out", "in"] as const) {
      const box = end === "out" ? route.a : route.b
      const other = end === "out" ? route.b : route.a
      const side = route[end]
      const horizontal = side === "top" || side === "bottom"
      const key = horizontal ? other.x + other.width / 2 : other.y + other.height / 2
      const id = `${end === "out" ? route.flow.from : route.flow.to}:${side}`
      groups.set(id, [...(groups.get(id) ?? []), { flow: route.flow.id, end, box, side, key }])
    }
  }
  const at = new Map<string, Point>()
  for (const group of groups.values()) {
    group.sort((p, q) => p.key - q.key)
    group.forEach(({ flow, end, box, side }, i) => {
      const horizontal = side === "top" || side === "bottom"
      const length = horizontal ? box.width : box.height
      const spacing = Math.min(PORT_SPACING, (length * 0.6) / group.length)
      const along = (horizontal ? box.x : box.y) + length / 2 + (i - (group.length - 1) / 2) * spacing
      const point =
        side === "left" ? { x: box.x, y: along } :
        side === "right" ? { x: box.x + box.width, y: along } :
        side === "top" ? { x: along, y: box.y } :
        { x: along, y: box.y + box.height }
      at.set(`${flow}:${end}`, point)
    })
  }
  return at
}

function hitsBox(y: number, x1: number, x2: number, boxes: Box[]) {
  const [left, right] = x1 < x2 ? [x1, x2] : [x2, x1]
  return boxes.some((box) => y > box.y - CLEARANCE && y < box.y + box.height + CLEARANCE && right > box.x - CLEARANCE && left < box.x + box.width + CLEARANCE)
}

/** A path through right-angled points, with rounded corners. */
function orthogonal(points: Point[]) {
  let d = `M ${points[0].x} ${points[0].y}`
  for (let i = 1; i < points.length - 1; i++) {
    const [prev, at, next] = [points[i - 1], points[i], points[i + 1]]
    const r = Math.min(CORNER, Math.hypot(at.x - prev.x, at.y - prev.y) / 2, Math.hypot(next.x - at.x, next.y - at.y) / 2)
    const inX = Math.sign(at.x - prev.x)
    const inY = Math.sign(at.y - prev.y)
    const outX = Math.sign(next.x - at.x)
    const outY = Math.sign(next.y - at.y)
    d += ` L ${at.x - inX * r} ${at.y - inY * r} Q ${at.x} ${at.y} ${at.x + outX * r} ${at.y + outY * r}`
  }
  const last = points[points.length - 1]
  return `${d} L ${last.x} ${last.y}`
}

/**
 * Routes every flow so no two connectors share a stretch and none crosses a build. Side-to-side steps curve through
 * the gap between their builds. Steps between rows leave the top or bottom and run sideways at the first height
 * that is clear of every build and of every other connector's sideways run, then turn into the next build.
 */
function routeAll(boxes: Map<string, Box>): Map<string, Geometry> {
  const routes: Route[] = flows.flatMap((flow) => {
    const a = boxes.get(flow.from)
    const b = boxes.get(flow.to)
    return a && b && flow.from !== flow.to ? [{ flow, a, b, ...sides(a, b) }] : []
  })
  const at = ports(routes)
  const all = [...boxes.values()]
  const channels: { y: number; x1: number; x2: number }[] = []
  const result = new Map<string, Geometry>()
  // Longer runs claim their channel first, so short hops keep the heights closest to their builds.
  const order = [...routes].sort((p, q) => Math.abs(q.b.x - q.a.x) - Math.abs(p.b.x - p.a.x))
  for (const route of order) {
    const start = at.get(`${route.flow.id}:out`)!
    const end = at.get(`${route.flow.id}:in`)!
    if (route.out === "left" || route.out === "right") {
      const dir = route.out === "right" ? 1 : -1
      const pull = Math.max(80, Math.abs(end.x - start.x) * 0.5)
      const p = [start.x, start.y, start.x + dir * pull, start.y, end.x - dir * pull, end.y, end.x, end.y]
      let length = 0
      let last = cubicPoint(p, 0)
      for (let i = 1; i <= 24; i++) {
        const next = cubicPoint(p, i / 24)
        length += Math.hypot(next.x - last.x, next.y - last.y)
        last = next
      }
      result.set(route.flow.id, {
        d: `M ${p[0]} ${p[1]} C ${p[2]} ${p[3]}, ${p[4]} ${p[5]}, ${p[6]} ${p[7]}`,
        length,
        mid: cubicPoint(p, 0.5),
        arrow: arrowAt(end, { x: p[4], y: p[5] }),
      })
      continue
    }
    const dir = route.out === "bottom" ? 1 : -1
    let points: Point[]
    if (Math.abs(start.x - end.x) < 1) {
      points = [start, end]
    } else {
      // The first clear height past the source, stepping toward the target.
      let y = start.y + dir * (CLEARANCE + CHANNEL_STEP)
      const limit = end.y - dir * (CLEARANCE + CHANNEL_STEP)
      const blocked = (h: number) =>
        hitsBox(h, start.x, end.x, all) ||
        channels.some((c) => Math.abs(c.y - h) < CHANNEL_STEP && Math.max(c.x1, c.x2) > Math.min(start.x, end.x) && Math.min(c.x1, c.x2) < Math.max(start.x, end.x))
      for (let tries = 0; tries < 200 && blocked(y) && (limit - y) * dir > 0; tries++) y += dir * CHANNEL_STEP
      channels.push({ y, x1: start.x, x2: end.x })
      points = [start, { x: start.x, y }, { x: end.x, y }, end]
    }
    let length = 0
    for (let i = 1; i < points.length; i++) length += Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y)
    const midRun = points.length === 4 ? { x: (points[1].x + points[2].x) / 2, y: points[1].y } : { x: (start.x + end.x) / 2, y: (start.y + end.y) / 2 }
    result.set(route.flow.id, { d: orthogonal(points), length, mid: midRun, arrow: arrowAt(end, points[points.length - 2]) })
  }
  return result
}

/** When the light reaches each build: shortest travel time from the builds no flow leads into. */
function schedule(drawn: { flow: Flow; geometry: Geometry }[]) {
  const duration = new Map(drawn.map(({ flow, geometry: g }) => [flow.id, (g.length / SPEED) * 1000]))
  const incoming = new Set(drawn.map(({ flow }) => flow.to))
  const arrival = new Map<string, number>()
  const roots = drawn.map(({ flow }) => flow.from).filter((id) => !incoming.has(id))
  for (const root of roots.length ? roots : drawn.slice(0, 1).map(({ flow }) => flow.from)) arrival.set(root, 0)
  // Relax every flow until nothing improves: a few small journeys, so this settles in a handful of passes.
  for (let pass = 0; pass < drawn.length; pass++) {
    let changed = false
    for (const { flow } of drawn) {
      const start = arrival.get(flow.from)
      if (start === undefined) continue
      const end = start + duration.get(flow.id)!
      if (end < (arrival.get(flow.to) ?? Infinity)) {
        arrival.set(flow.to, end)
        changed = true
      }
    }
    if (!changed) break
  }
  const windows = new Map(drawn.map(({ flow }) => {
    const start = arrival.get(flow.from) ?? 0
    return [flow.id, { start, end: start + duration.get(flow.id)! }]
  }))
  const period = Math.max(0, ...[...windows.values()].map((w) => w.end)) + REST_MS
  return { windows, period }
}

function usePrefersReducedMotion() {
  return React.useSyncExternalStore(
    (notify) => {
      const query = window.matchMedia("(prefers-reduced-motion: reduce)")
      query.addEventListener("change", notify)
      return () => query.removeEventListener("change", notify)
    },
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => true,
  )
}

export const FlowBeams = React.forwardRef<BeamsHandle, { boxes: Map<string, Box> }>(function FlowBeams({ boxes }, ref) {
  const dark = useBuildsTheme()
  const reducedMotion = usePrefersReducedMotion()
  const svg = React.useRef<SVGSVGElement>(null)
  const partsOf = (id: string) => svg.current?.querySelector(`[data-flow="${CSS.escape(id)}"]`) ?? null

  const drawn = React.useMemo(() => {
    const routed = routeAll(boxes)
    return flows.flatMap((flow) => {
      const geometry = routed.get(flow.id)
      return geometry ? [{ flow, geometry }] : []
    })
  }, [boxes])

  // The light: one animation per pulse, all sharing one period so the hand-offs line up.
  React.useEffect(() => {
    if (reducedMotion || drawn.length === 0) return
    const { windows, period } = schedule(drawn)
    const animations: Animation[] = []
    for (const { flow, geometry: g } of drawn) {
      const window_ = windows.get(flow.id)!
      const pulse = Math.min(0.6, PULSE / Math.max(1, g.length))
      const from = window_.start / period
      const to = window_.end / period
      for (const path of partsOf(flow.id)?.querySelectorAll<SVGPathElement>("[data-pulse]") ?? []) {
        path.style.strokeDasharray = `${pulse} 2`
        animations.push(
          path.animate(
            [
              { offset: 0, strokeDashoffset: pulse, opacity: 0 },
              { offset: from, strokeDashoffset: pulse, opacity: 0 },
              { offset: Math.min(1, from + 0.0001), strokeDashoffset: pulse, opacity: 1 },
              { offset: to, strokeDashoffset: -1, opacity: 1 },
              { offset: Math.min(1, to + 0.0001), strokeDashoffset: -1, opacity: 0 },
              { offset: 1, strokeDashoffset: -1, opacity: 0 },
            ],
            { duration: period, iterations: Infinity },
          ),
        )
      }
    }
    return () => animations.forEach((animation) => animation.cancel())
  }, [drawn, reducedMotion])

  // While a build is dragged, its flows follow it without re-rendering; the light catches up on release.
  React.useImperativeHandle(ref, () => ({
    preview: (id, box) => {
      // Moving one build can change other connectors' ports and channels, so the whole set re-routes.
      const routed = routeAll(new Map([...boxes, [id, box]]))
      for (const flow of flows) {
        const parts = partsOf(flow.id)
        const g = routed.get(flow.id)
        if (!parts || !g) continue
        parts.querySelectorAll("[data-track], [data-pulse]").forEach((path) => path.setAttribute("d", g.d))
        parts.querySelector("[data-arrow]")?.setAttribute("d", g.arrow)
        parts.querySelector("text")?.setAttribute("x", String(g.mid.x))
        parts.querySelector("text")?.setAttribute("y", String(g.mid.y))
      }
    },
  }), [boxes])

  return (
    <svg
      ref={svg}
      aria-hidden
      className="pointer-events-none absolute top-0 left-0 overflow-visible"
      width={1}
      height={1}
      style={{ zIndex: 0 }}
    >
      {drawn.map(({ flow, geometry: g }) => {
        const system = systems[buildSystem.get(flow.from) ?? "lime"]
        return (
          // The system's class gives its beam colour, in the current theme.
          <g key={flow.id} className={system.className} data-theme={dark ? "dark" : undefined} data-flow={flow.id}>
            <path
              data-track=""
              d={g.d}
              fill="none"
              stroke="var(--muted-foreground)"
              strokeOpacity={0.7}
              strokeWidth={2}
              strokeDasharray={flow.kind === "scenario" ? "6 6" : undefined}
              vectorEffect="non-scaling-stroke"
            />
            {!reducedMotion && (
              <>
                {/* Glow, then a darker rim so the light reads on a light page too, then the bright core. */}
                <path data-pulse="" d={g.d} pathLength={1} fill="none" stroke={system.beam} strokeOpacity={0.45} strokeWidth={16} strokeLinecap="round" vectorEffect="non-scaling-stroke" opacity={0} />
                <path data-pulse="" d={g.d} pathLength={1} fill="none" stroke={`color-mix(in oklab, ${system.beam} 55%, var(--foreground))`} strokeWidth={7} strokeLinecap="round" vectorEffect="non-scaling-stroke" opacity={0} />
                <path data-pulse="" d={g.d} pathLength={1} fill="none" stroke={system.beam} strokeWidth={4} strokeLinecap="round" vectorEffect="non-scaling-stroke" opacity={0} />
              </>
            )}
            <path
              data-arrow=""
              d={g.arrow}
              fill="var(--muted-foreground)"
            />
            {flow.label && (
              <text
                x={g.mid.x}
                y={g.mid.y}
                textAnchor="middle"
                dominantBaseline="middle"
                fill="var(--foreground)"
                stroke="var(--background)"
                strokeWidth={8}
                paintOrder="stroke"
                fontSize={22}
                fontWeight={500}
              >
                {flow.label}
              </text>
            )}
          </g>
        )
      })}
    </svg>
  )
})
