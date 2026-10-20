// Camera math and camera persistence for the component canvas. Item positions on the freeform canvas are saved
// separately, in freeform-store.ts.

export type Camera = { x: number; y: number; z: number }

/** A size, or a box in world coordinates when it has an origin. A freeform world can extend left of or above 0. */
export type Bounds = { x?: number; y?: number; width: number; height: number }

export const MIN_ZOOM = 0.04
export const MAX_ZOOM = 3
export const DEFAULT_CAMERA: Camera = { x: 48, y: 48, z: 1 }

const STORAGE_KEY = "agentsystem-web:component-canvas"
const STORAGE_VERSION = 1
const MAX_STORED_LENGTH = 4096
// How much of the world must stay on screen, so the view can never be lost entirely.
const KEEP_VISIBLE = 120

export function clampZoom(z: number) {
  return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, z))
}

function isCamera(value: unknown): value is Camera {
  if (!value || typeof value !== "object") return false
  const { x, y, z } = value as Record<string, unknown>
  return [x, y, z].every((n) => typeof n === "number" && Number.isFinite(n)) && (z as number) > 0
}

/** Keeps the zoom in range and at least a strip of the world inside the viewport. */
export function clampCamera(camera: Camera, world: Bounds, viewport: Bounds): Camera {
  const z = clampZoom(camera.z)
  const w = world.width * z
  const h = world.height * z
  const ox = (world.x ?? 0) * z
  const oy = (world.y ?? 0) * z
  const keepX = Math.min(KEEP_VISIBLE, w)
  const keepY = Math.min(KEEP_VISIBLE, h)
  // Clamp where the world's box lands on screen, then shift back by its origin.
  return {
    z,
    x: Math.min(viewport.width - keepX, Math.max(keepX - w, camera.x + ox)) - ox,
    y: Math.min(viewport.height - keepY, Math.max(keepY - h, camera.y + oy)) - oy,
  }
}

/** Zooms by a factor around a point in viewport coordinates, so that point stays under the cursor. */
export function zoomAround(camera: Camera, factor: number, px: number, py: number): Camera {
  const z = clampZoom(camera.z * factor)
  const k = z / camera.z
  return { z, x: px - (px - camera.x) * k, y: py - (py - camera.y) * k }
}

/** The camera that shows the whole world inside the viewport, less the padding and the space kept clear below. */
export function fitCamera(world: Bounds, viewport: Bounds, padding = 48, bottomInset = 0): Camera {
  if (world.width <= 0 || world.height <= 0) return DEFAULT_CAMERA
  const availW = Math.max(1, viewport.width - padding * 2)
  const availH = Math.max(1, viewport.height - padding * 2 - bottomInset)
  const z = clampZoom(Math.min(availW / world.width, availH / world.height, 1))
  return {
    z,
    x: (viewport.width - world.width * z) / 2 - (world.x ?? 0) * z,
    y: padding + (availH - world.height * z) / 2 - (world.y ?? 0) * z,
  }
}

type Stored = { v: typeof STORAGE_VERSION; cameras: Record<string, Camera> }

function readStore(): Stored {
  const empty: Stored = { v: STORAGE_VERSION, cameras: {} }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw || raw.length > MAX_STORED_LENGTH) return empty
    const parsed = JSON.parse(raw) as unknown
    if (!parsed || typeof parsed !== "object") return empty
    const { v, cameras } = parsed as { v?: unknown; cameras?: unknown }
    // Version 1 is the only format so far. Anything else, older or unknown, falls back to defaults.
    if (v !== STORAGE_VERSION || !cameras || typeof cameras !== "object") return empty
    const valid: Record<string, Camera> = {}
    for (const [key, value] of Object.entries(cameras as Record<string, unknown>)) {
      if (isCamera(value)) valid[key] = { x: value.x, y: value.y, z: clampZoom(value.z) }
    }
    return { v: STORAGE_VERSION, cameras: valid }
  } catch {
    return empty
  }
}

export function loadCamera(scope: string): Camera | null {
  return readStore().cameras[scope] ?? null
}

export function saveCamera(scope: string, camera: Camera) {
  try {
    const store = readStore()
    store.cameras[scope] = {
      x: Math.round(camera.x * 10) / 10,
      y: Math.round(camera.y * 10) / 10,
      z: Math.round(camera.z * 1000) / 1000,
    }
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store))
  } catch {
    // Storage is unavailable or full: the camera simply is not remembered.
  }
}
