// Saved layout for the freeform Builds canvas: positions only, keyed by each build's stable id. Membership, names
// and sizes always come from the registry in source; storage can never add, hide or rename a build.

export type Position = { x: number; y: number }

const STORAGE_KEY = "agentsystem-web:builds-canvas"
const STORAGE_VERSION = 1
const MAX_STORED_LENGTH = 64 * 1024
const MAX_POSITIONS = 1000
// Positions are kept within this distance of the origin, so a corrupt or runaway value cannot lose an item.
export const POSITION_LIMIT = 100_000
const ID_PATTERN = /^[a-z0-9][a-z0-9-]{0,127}$/

export function clampPosition({ x, y }: Position): Position {
  const clamp = (n: number) => Math.min(POSITION_LIMIT, Math.max(-POSITION_LIMIT, Math.round(n)))
  return { x: clamp(x), y: clamp(y) }
}

function isPosition(value: unknown): value is Position {
  if (!value || typeof value !== "object") return false
  const { x, y } = value as Record<string, unknown>
  return [x, y].every((n) => typeof n === "number" && Number.isFinite(n) && Math.abs(n) <= POSITION_LIMIT)
}

/**
 * The saved positions of current builds. Stale ids, bad values, unknown versions and broken storage are ignored, and
 * so is everything saved against a different layout: when the layout in source changes, it wins.
 */
export function loadPositions(currentIds: Set<string>, layout: string): Map<string, Position> {
  const positions = new Map<string, Position>()
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw || raw.length > MAX_STORED_LENGTH) return positions
    const parsed = JSON.parse(raw) as unknown
    if (!parsed || typeof parsed !== "object") return positions
    const { v, layout: savedLayout, positions: stored } = parsed as { v?: unknown; layout?: unknown; positions?: unknown }
    // Version 1 is the only format so far. Anything else falls back to the registry's placement.
    if (v !== STORAGE_VERSION || savedLayout !== layout || !stored || typeof stored !== "object") return positions
    for (const [id, value] of Object.entries(stored as Record<string, unknown>).slice(0, MAX_POSITIONS)) {
      if (ID_PATTERN.test(id) && currentIds.has(id) && isPosition(value)) positions.set(id, clampPosition(value))
    }
  } catch {
    // Unreadable storage: every build takes its registry or automatic position.
  }
  return positions
}

export function savePositions(positions: Map<string, Position>, layout: string) {
  try {
    const stored: Record<string, Position> = {}
    for (const [id, position] of [...positions].slice(0, MAX_POSITIONS)) {
      if (ID_PATTERN.test(id)) stored[id] = clampPosition(position)
    }
    const raw = JSON.stringify({ v: STORAGE_VERSION, layout, positions: stored })
    if (raw.length <= MAX_STORED_LENGTH) window.localStorage.setItem(STORAGE_KEY, raw)
  } catch {
    // Storage is unavailable or full: positions last until reload.
  }
}
