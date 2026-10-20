"use client"

import * as React from "react"
import { MaximizeIcon, MinusIcon, MoonIcon, PlusIcon, RotateCcwIcon, SunIcon } from "lucide-react"
import { useTheme } from "next-themes"

import { Button } from "@/components/ui/button"

import { BuildsFrame, buildGroups } from "./builds-frame"
import {
  type Bounds,
  type Camera,
  DEFAULT_CAMERA,
  clampCamera,
  fitCamera,
  loadCamera,
  saveCamera,
  zoomAround,
} from "./camera"
import { systemOrder, systems } from "./systems"
import type { CanvasGroup, SpaceId, SystemId } from "./types"
import { World } from "./world"

type FrameProps = { dark: boolean; children: React.ReactNode }

/**
 * One canvas the switcher can show. Frame wraps the viewport with whatever the content needs: a system's scope and
 * providers, or the hosts that give each build its own system. The providers' portal containers sit beside the
 * viewport, outside the transformed world, so overlays keep their real size and position.
 */
type Space = { name: string; background: string; muted: string; groups: CanvasGroup[]; Frame: (props: FrameProps) => React.ReactNode }

function systemSpace(id: SystemId): Space {
  const { name, className, background, muted, PortalProvider, catalog } = systems[id]
  const { Providers } = catalog
  return {
    name,
    background,
    muted,
    groups: Object.values<CanvasGroup[]>(catalog.groups).flat(),
    Frame: ({ dark, children }) => (
      <div className={`${className} h-full`} style={{ minHeight: 0 }} data-theme={dark ? "dark" : undefined}>
        <PortalProvider>
          <Providers>{children}</Providers>
        </PortalProvider>
      </div>
    ),
  }
}

const spaces: Record<SpaceId, Space> = {
  glaze: systemSpace("glaze"),
  lime: systemSpace("lime"),
  quartz: systemSpace("quartz"),
  builds: { name: "Builds", background: "var(--background)", muted: "var(--muted-foreground)", groups: buildGroups, Frame: BuildsFrame },
}

const spaceOrder: SpaceId[] = [...systemOrder, "builds"]

// Space kept clear under the content when fitting, so the system switcher never covers a group.
const SWITCHER_INSET = 72
const PAN_STEP = 64
const ZOOM_STEP = 1.25

const subscribeNever = () => () => {}

export function ComponentCanvas() {
  const [space, setSpace] = React.useState<SpaceId>("glaze")
  const { resolvedTheme, setTheme } = useTheme()
  // The theme is only known on the client; the server and the first client render both draw light.
  const mounted = React.useSyncExternalStore(subscribeNever, () => true, () => false)
  const dark = mounted && resolvedTheme === "dark"

  return (
    <div className="fixed inset-0 overflow-hidden bg-background text-foreground">
      <SpaceCanvas key={space} id={space} dark={dark} onToggleTheme={() => setTheme(dark ? "light" : "dark")} />
      <SpaceSwitcher value={space} onChange={setSpace} />
    </div>
  )
}

function SpaceCanvas({ id, dark, onToggleTheme }: { id: SpaceId; dark: boolean; onToggleTheme: () => void }) {
  const { name, background, muted, groups, Frame } = spaces[id]
  const empty = groups.length === 0

  const viewportRef = React.useRef<HTMLDivElement>(null)
  const worldRef = React.useRef<HTMLDivElement>(null)
  // The saved camera is read once layout settles, on the client, so the server and first client render agree.
  const cameraRef = React.useRef<Camera>(DEFAULT_CAMERA)
  const boundsRef = React.useRef<Bounds | null>(null)
  const placedRef = React.useRef(false)
  const frameRef = React.useRef<number | null>(null)
  const saveTimer = React.useRef<number | null>(null)
  const [zoom, setZoom] = React.useState(DEFAULT_CAMERA.z)

  const viewportSize = React.useCallback((): Bounds => {
    const el = viewportRef.current
    return { width: el?.clientWidth ?? 0, height: el?.clientHeight ?? 0 }
  }, [])

  // Writes the transform at most once per frame.
  const render = React.useCallback(() => {
    if (frameRef.current !== null) return
    frameRef.current = requestAnimationFrame(() => {
      frameRef.current = null
      const { x, y, z } = cameraRef.current
      if (worldRef.current) worldRef.current.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${z})`
      setZoom(z)
    })
  }, [])

  const setCamera = React.useCallback(
    (next: Camera) => {
      const bounds = boundsRef.current
      cameraRef.current = bounds ? clampCamera(next, bounds, viewportSize()) : next
      render()
      if (saveTimer.current !== null) window.clearTimeout(saveTimer.current)
      saveTimer.current = window.setTimeout(() => saveCamera(id, cameraRef.current), 250)
    },
    [render, id, viewportSize],
  )

  const fit = React.useCallback(() => {
    if (boundsRef.current) setCamera(fitCamera(boundsRef.current, viewportSize(), 48, SWITCHER_INSET))
  }, [setCamera, viewportSize])

  const reset = React.useCallback(() => setCamera(DEFAULT_CAMERA), [setCamera])

  const zoomBy = React.useCallback(
    (factor: number) => {
      const { width, height } = viewportSize()
      setCamera(zoomAround(cameraRef.current, factor, width / 2, height / 2))
    },
    [setCamera, viewportSize],
  )

  // The first complete layout places the camera: the saved one if there is one, else a fit. Later layout changes,
  // such as a group that expands, only update the bounds; the camera stays where the person left it.
  const onLayout = React.useCallback(
    (bounds: Bounds) => {
      boundsRef.current = bounds
      if (placedRef.current) return
      placedRef.current = true
      const saved = loadCamera(id)
      if (saved) setCamera(saved)
      else setCamera(fitCamera(bounds, viewportSize(), 48, SWITCHER_INSET))
    },
    [setCamera, id, viewportSize],
  )

  React.useEffect(() => {
    render()
    return () => {
      if (frameRef.current !== null) cancelAnimationFrame(frameRef.current)
      frameRef.current = null
      if (saveTimer.current !== null) {
        window.clearTimeout(saveTimer.current)
        saveTimer.current = null
        saveCamera(id, cameraRef.current)
      }
    }
  }, [render, id])

  useCameraGestures(viewportRef, cameraRef, setCamera)

  // Brings a focused preview control into view when keyboard focus lands outside the visible area. A native
  // listener, because a build's markup is portaled in: React's focus events follow its providers, not the canvas.
  React.useEffect(() => {
    const viewport = viewportRef.current
    if (!viewport) return
    const onFocusIn = (event: FocusEvent) => {
      const focused = event.target
      if (!(focused instanceof Element) || focused === viewport || !worldRef.current?.contains(focused)) return
      // Focus scrolls the viewport natively before this runs; undo that first so the measurement is the camera's.
      viewport.scrollTop = 0
      viewport.scrollLeft = 0
      const target = focused.getBoundingClientRect()
      const view = viewport.getBoundingClientRect()
      const margin = 48
      let dx = 0
      let dy = 0
      if (target.left < view.left + margin) dx = view.left + margin - target.left
      else if (target.right > view.right - margin) dx = Math.max(view.right - margin - target.right, view.left + margin - target.left)
      if (target.top < view.top + margin) dy = view.top + margin - target.top
      else if (target.bottom > view.bottom - margin - SWITCHER_INSET)
        dy = Math.max(view.bottom - margin - SWITCHER_INSET - target.bottom, view.top + margin - target.top)
      if (dx || dy) setCamera({ ...cameraRef.current, x: cameraRef.current.x + dx, y: cameraRef.current.y + dy })
    }
    viewport.addEventListener("focusin", onFocusIn)
    return () => viewport.removeEventListener("focusin", onFocusIn)
  }, [setCamera])

  function onKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    // Canvas keys apply only while the canvas itself has focus, never to the controls inside a preview.
    if (event.target !== event.currentTarget || event.metaKey || event.ctrlKey || event.altKey) return
    const step = event.shiftKey ? PAN_STEP * 4 : PAN_STEP
    const { x, y, z } = cameraRef.current
    const moves: Record<string, () => void> = {
      ArrowLeft: () => setCamera({ x: x + step, y, z }),
      ArrowRight: () => setCamera({ x: x - step, y, z }),
      ArrowUp: () => setCamera({ x, y: y + step, z }),
      ArrowDown: () => setCamera({ x, y: y - step, z }),
      "+": () => zoomBy(ZOOM_STEP),
      "=": () => zoomBy(ZOOM_STEP),
      "-": () => zoomBy(1 / ZOOM_STEP),
      "0": reset,
      "1": fit,
    }
    const move = moves[event.key]
    if (move) {
      event.preventDefault()
      move()
    }
  }

  return (
    <div className="absolute inset-0">
      <Frame dark={dark}>
        <div
          ref={viewportRef}
          tabIndex={0}
          role="region"
          aria-roledescription="canvas"
          aria-label={`${name}${id === "builds" ? "" : " components"}. Arrow keys pan, plus and minus zoom, 1 fits all, 0 resets.`}
          onKeyDown={onKeyDown}
          onScroll={(event) => {
            // Focusing a control can scroll this box natively; the camera is the only thing that moves the canvas.
            event.currentTarget.scrollTop = 0
            event.currentTarget.scrollLeft = 0
          }}
          className="relative h-full w-full overflow-hidden outline-none focus-visible:shadow-[inset_0_0_0_2px_currentColor]"
          style={{ background }}
        >
          <div data-canvas-empty="" className="absolute inset-0 cursor-grab touch-none active:cursor-grabbing" />
          <div ref={worldRef} className="pointer-events-none absolute top-0 left-0 origin-top-left">
            {!empty && <World groups={groups} muted={muted} onLayout={onLayout} />}
          </div>
          {empty && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-6 pb-24">
              <div className="flex max-w-sm flex-col gap-2 text-center">
                <h2 className="text-base font-semibold text-foreground">No builds yet</h2>
                <p className="text-sm text-muted-foreground">
                  Add a screen to <code className="font-mono text-foreground">components/canvas/builds.tsx</code> and
                  it shows here, in the design system it uses.
                </p>
              </div>
            </div>
          )}
        </div>
      </Frame>

      <div className="absolute top-3 right-3 z-10 flex items-center gap-1 rounded-lg border border-border bg-background p-1 shadow-sm">
        <Button variant="ghost" size="icon-sm" aria-label="Zoom out" onClick={() => zoomBy(1 / ZOOM_STEP)}>
          <MinusIcon />
        </Button>
        <span className="w-12 text-center text-xs tabular-nums text-muted-foreground" aria-live="polite">
          {Math.round(zoom * 100)}%
        </span>
        <Button variant="ghost" size="icon-sm" aria-label="Zoom in" onClick={() => zoomBy(ZOOM_STEP)}>
          <PlusIcon />
        </Button>
        <span className="mx-1 h-4 w-px bg-border" aria-hidden />
        <Button variant="ghost" size="icon-sm" aria-label="Fit all components" onClick={fit}>
          <MaximizeIcon />
        </Button>
        <Button variant="ghost" size="icon-sm" aria-label="Reset view" onClick={reset}>
          <RotateCcwIcon />
        </Button>
        <span className="mx-1 h-4 w-px bg-border" aria-hidden />
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
          onClick={onToggleTheme}
        >
          {dark ? <SunIcon /> : <MoonIcon />}
        </Button>
      </div>
    </div>
  )
}

type Pointer = { x: number; y: number }

/** True when the target, or a box between it and the canvas, can still scroll natively in that direction. */
function scrollsNatively(target: EventTarget | null, dx: number, dy: number, boundary: HTMLElement) {
  for (let el = target instanceof Element ? target : null; el && el !== boundary; el = el.parentElement) {
    const style = getComputedStyle(el)
    const canY = /(auto|scroll)/.test(style.overflowY) && el.scrollHeight > el.clientHeight
    const canX = /(auto|scroll)/.test(style.overflowX) && el.scrollWidth > el.clientWidth
    if (canY && ((dy > 0 && el.scrollTop + el.clientHeight < el.scrollHeight - 1) || (dy < 0 && el.scrollTop > 0))) return true
    if (canX && ((dx > 0 && el.scrollLeft + el.clientWidth < el.scrollWidth - 1) || (dx < 0 && el.scrollLeft > 0))) return true
  }
  return false
}

function wheelDelta(event: WheelEvent, page: number) {
  const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? page : 1
  return { dx: event.deltaX * unit, dy: event.deltaY * unit }
}

/**
 * Wheel and trackpad pan, ctrl or pinch zooms around the cursor; a drag that starts on empty canvas pans, and two
 * touches pinch. Previews keep their own gestures: a drag on a control is never taken, and a wheel over a box that
 * can scroll scrolls it.
 */
function useCameraGestures(
  viewportRef: React.RefObject<HTMLDivElement | null>,
  cameraRef: React.RefObject<Camera>,
  setCamera: (camera: Camera) => void,
) {
  React.useEffect(() => {
    const viewport = viewportRef.current
    if (!viewport) return
    const pointers = new Map<number, Pointer>()
    let last: { center: Pointer; distance: number } | null = null

    const local = (x: number, y: number) => {
      const rect = viewport.getBoundingClientRect()
      return { x: x - rect.left, y: y - rect.top }
    }

    const snapshot = () => {
      const points = [...pointers.values()]
      if (points.length === 0) return null
      const center = {
        x: points.reduce((s, p) => s + p.x, 0) / points.length,
        y: points.reduce((s, p) => s + p.y, 0) / points.length,
      }
      const distance = points.length > 1 ? Math.hypot(points[0].x - points[1].x, points[0].y - points[1].y) : 0
      return { center, distance }
    }

    const onWheel = (event: WheelEvent) => {
      const zooming = event.ctrlKey || event.metaKey
      let { dx, dy } = wheelDelta(event, viewport.clientHeight)
      if (!zooming && scrollsNatively(event.target, dx, dy, viewport)) return
      event.preventDefault()
      const camera = cameraRef.current
      if (zooming) {
        const amount = Math.max(-100, Math.min(100, dy))
        const point = local(event.clientX, event.clientY)
        setCamera(zoomAround(camera, 2 ** (-amount / 200), point.x, point.y))
        return
      }
      if (event.shiftKey && !dx) [dx, dy] = [dy, 0]
      setCamera({ ...camera, x: camera.x - dx, y: camera.y - dy })
    }

    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as HTMLElement
      const onEmpty = target.closest("[data-canvas-empty]") === target
      const midGesture = pointers.size > 0 && event.pointerType === "touch"
      if (!(event.button === 1 || (event.button === 0 && onEmpty) || midGesture)) return
      event.preventDefault()
      try {
        viewport.setPointerCapture(event.pointerId)
      } catch {
        return
      }
      pointers.set(event.pointerId, local(event.clientX, event.clientY))
      last = snapshot()
    }

    const onPointerMove = (event: PointerEvent) => {
      if (!pointers.has(event.pointerId)) return
      pointers.set(event.pointerId, local(event.clientX, event.clientY))
      const next = snapshot()
      if (!next || !last) return
      let camera = cameraRef.current
      if (pointers.size > 1 && last.distance > 0 && next.distance > 0) {
        camera = zoomAround(camera, next.distance / last.distance, next.center.x, next.center.y)
      }
      camera = { ...camera, x: camera.x + next.center.x - last.center.x, y: camera.y + next.center.y - last.center.y }
      last = next
      setCamera(camera)
    }

    const release = (event: PointerEvent) => {
      if (!pointers.delete(event.pointerId)) return
      if (viewport.hasPointerCapture(event.pointerId)) viewport.releasePointerCapture(event.pointerId)
      // The fingers left carry on from where they are, so lifting one does not jump the canvas.
      last = snapshot()
    }

    const releaseAll = () => {
      for (const id of pointers.keys()) {
        if (viewport.hasPointerCapture(id)) viewport.releasePointerCapture(id)
      }
      pointers.clear()
      last = null
    }

    const onVisibility = () => {
      if (document.hidden) releaseAll()
    }

    viewport.addEventListener("wheel", onWheel, { passive: false })
    viewport.addEventListener("pointerdown", onPointerDown)
    viewport.addEventListener("pointermove", onPointerMove)
    viewport.addEventListener("pointerup", release)
    viewport.addEventListener("pointercancel", release)
    viewport.addEventListener("lostpointercapture", release)
    window.addEventListener("blur", releaseAll)
    document.addEventListener("visibilitychange", onVisibility)
    return () => {
      releaseAll()
      viewport.removeEventListener("wheel", onWheel)
      viewport.removeEventListener("pointerdown", onPointerDown)
      viewport.removeEventListener("pointermove", onPointerMove)
      viewport.removeEventListener("pointerup", release)
      viewport.removeEventListener("pointercancel", release)
      viewport.removeEventListener("lostpointercapture", release)
      window.removeEventListener("blur", releaseAll)
      document.removeEventListener("visibilitychange", onVisibility)
    }
  }, [viewportRef, cameraRef, setCamera])
}

function SpaceSwitcher({ value, onChange }: { value: SpaceId; onChange: (space: SpaceId) => void }) {
  const refs = React.useRef<Record<SpaceId, HTMLButtonElement | null>>({ glaze: null, lime: null, quartz: null, builds: null })

  function onKeyDown(event: React.KeyboardEvent) {
    const step = event.key === "ArrowRight" || event.key === "ArrowDown" ? 1 : event.key === "ArrowLeft" || event.key === "ArrowUp" ? -1 : 0
    if (!step) return
    event.preventDefault()
    const next = spaceOrder[(spaceOrder.indexOf(value) + step + spaceOrder.length) % spaceOrder.length]
    onChange(next)
    refs.current[next]?.focus()
  }

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-5 z-10 flex justify-center px-4">
      <div
        role="radiogroup"
        aria-label="Canvas"
        onKeyDown={onKeyDown}
        className="pointer-events-auto flex items-center gap-1 rounded-full border border-border bg-background p-1 shadow-lg"
      >
        {spaceOrder.map((id) => {
          const checked = id === value
          return (
            <button
              key={id}
              ref={(node) => {
                refs.current[id] = node
              }}
              type="button"
              role="radio"
              aria-checked={checked}
              tabIndex={checked ? 0 : -1}
              onClick={() => onChange(id)}
              className={`rounded-full px-5 py-2 text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background ${
                checked ? "bg-foreground text-background" : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              {spaces[id].name}
            </button>
          )
        })}
      </div>
    </div>
  )
}
