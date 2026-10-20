"use client"

import * as React from "react"
import { MaximizeIcon, MinusIcon, MoonIcon, PlusIcon, RotateCcwIcon, SunIcon } from "lucide-react"
import { useTheme } from "next-themes"

import { Button } from "@/components/ui/button"

import { builds } from "./builds"
import { BuildsFrame } from "./builds-frame"
import { FreeformWorld } from "./freeform"
import { ZOOM_STEP, useCamera, useCameraGestures } from "./use-camera"
import { systemOrder, systems } from "./systems"
import type { CanvasGroup, SpaceId, SystemId } from "./types"
import { World } from "./world"

type FrameProps = { dark: boolean; children: React.ReactNode }

/**
 * One canvas the switcher can show. A catalog lays its groups out by itself and cannot be rearranged; the freeform
 * Builds canvas keeps each build where it is placed and moves it by its handle. Frame wraps the viewport with
 * whatever the content needs: a system's scope and providers, or the hosts that give each build its own system. The
 * providers' portal containers sit beside the viewport, outside the transformed world, so overlays keep their real
 * size and position.
 */
type Space = { name: string; background: string; muted: string; Frame: (props: FrameProps) => React.ReactNode } & (
  | { layout: "catalog"; groups: CanvasGroup[] }
  | { layout: "freeform" }
)

function systemSpace(id: SystemId): Space {
  const { name, className, background, muted, PortalProvider, catalog } = systems[id]
  const { Providers } = catalog
  return {
    name,
    background,
    muted,
    layout: "catalog",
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
  builds: { name: "Builds", background: "var(--background)", muted: "var(--muted-foreground)", layout: "freeform", Frame: BuildsFrame },
}

const spaceOrder: SpaceId[] = [...systemOrder, "builds"]

// Space kept clear under the content when fitting, so the system switcher never covers a group.
const SWITCHER_INSET = 72
const PAN_STEP = 64

const subscribeNever = () => () => {}

export function ComponentCanvas() {
  const [space, setSpace] = React.useState<SpaceId>("glaze")
  const { resolvedTheme, setTheme } = useTheme()
  // The theme is only known on the client; the server and the first client render both draw light.
  const mounted = React.useSyncExternalStore(subscribeNever, () => true, () => false)
  const dark = mounted && resolvedTheme === "dark"

  // While the canvas is open, a sideways trackpad swipe must not take the page back in history.
  React.useEffect(() => {
    const { documentElement: html, body } = document
    const previous = [html.style.overscrollBehaviorX, body.style.overscrollBehaviorX]
    html.style.overscrollBehaviorX = "none"
    body.style.overscrollBehaviorX = "none"
    return () => {
      html.style.overscrollBehaviorX = previous[0]
      body.style.overscrollBehaviorX = previous[1]
    }
  }, [])

  return (
    <div className="fixed inset-0 overflow-hidden bg-background text-foreground">
      <SpaceCanvas key={space} id={space} dark={dark} onToggleTheme={() => setTheme(dark ? "light" : "dark")} />
      <SpaceSwitcher value={space} onChange={setSpace} />
    </div>
  )
}

function SpaceCanvas({ id, dark, onToggleTheme }: { id: SpaceId; dark: boolean; onToggleTheme: () => void }) {
  const space = spaces[id]
  const { name, background, muted, Frame } = space
  const freeform = space.layout === "freeform"
  const empty = freeform ? builds.length === 0 : space.groups.length === 0

  const viewportRef = React.useRef<HTMLDivElement>(null)
  const worldRef = React.useRef<HTMLDivElement>(null)
  const readoutRef = React.useRef<HTMLSpanElement>(null)
  const refs = React.useMemo(() => ({ viewport: viewportRef, world: worldRef, readout: readoutRef }), [])
  const camera = useCamera(id, refs, SWITCHER_INSET)
  useCameraGestures(viewportRef, camera, { spacePan: freeform })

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
      const c = camera.get()
      if (dx || dy) camera.animateTo({ ...c, x: c.x + dx, y: c.y + dy })
    }
    viewport.addEventListener("focusin", onFocusIn)
    return () => viewport.removeEventListener("focusin", onFocusIn)
  }, [camera])

  function onKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    // Canvas keys apply only while the canvas itself has focus, never to the controls inside a preview.
    if (event.target !== event.currentTarget || event.metaKey || event.ctrlKey || event.altKey) return
    const step = event.shiftKey ? PAN_STEP * 4 : PAN_STEP
    const { x, y, z } = camera.get()
    const moves: Record<string, () => void> = {
      ArrowLeft: () => camera.animateTo({ x: x + step, y, z }),
      ArrowRight: () => camera.animateTo({ x: x - step, y, z }),
      ArrowUp: () => camera.animateTo({ x, y: y + step, z }),
      ArrowDown: () => camera.animateTo({ x, y: y - step, z }),
      "+": () => camera.zoomBy(ZOOM_STEP),
      "=": () => camera.zoomBy(ZOOM_STEP),
      "-": () => camera.zoomBy(1 / ZOOM_STEP),
      "0": camera.reset,
      "1": camera.fit,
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
          aria-label={
            freeform
              ? `${name}. Arrow keys pan, plus and minus zoom, 1 fits all, 0 resets. Hold Space and drag to pan from anywhere.`
              : `${name} components. Arrow keys pan, plus and minus zoom, 1 fits all, 0 resets.`
          }
          onKeyDown={onKeyDown}
          onScroll={(event) => {
            // Focusing a control can scroll this box natively; the camera is the only thing that moves the canvas.
            event.currentTarget.scrollTop = 0
            event.currentTarget.scrollLeft = 0
          }}
          className="relative h-full w-full overflow-hidden overscroll-x-none outline-none focus-visible:shadow-[inset_0_0_0_2px_currentColor]"
          style={{ background }}
        >
          <div
            data-canvas-empty=""
            className={`absolute inset-0 touch-none ${freeform ? "cursor-default" : "cursor-grab active:cursor-grabbing"}`}
          />
          <div
            ref={worldRef}
            // While the camera moves, previews ignore the pointer so nothing under it restyles mid-gesture.
            className="pointer-events-none absolute top-0 left-0 origin-top-left [&[data-moving]>*]:pointer-events-none"
          >
            {!empty && (space.layout === "freeform" ? <FreeformWorld camera={camera} muted={muted} /> : <World groups={space.groups} muted={muted} onLayout={camera.onLayout} />)}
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
        <Button variant="ghost" size="icon-sm" aria-label="Zoom out" onClick={() => camera.zoomBy(1 / ZOOM_STEP)}>
          <MinusIcon />
        </Button>
        <span ref={readoutRef} className="w-12 text-center text-xs tabular-nums text-muted-foreground">
          100%
        </span>
        <Button variant="ghost" size="icon-sm" aria-label="Zoom in" onClick={() => camera.zoomBy(ZOOM_STEP)}>
          <PlusIcon />
        </Button>
        <span className="mx-1 h-4 w-px bg-border" aria-hidden />
        <Button variant="ghost" size="icon-sm" aria-label="Fit all components" onClick={camera.fit}>
          <MaximizeIcon />
        </Button>
        <Button variant="ghost" size="icon-sm" aria-label="Reset view" onClick={camera.reset}>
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
