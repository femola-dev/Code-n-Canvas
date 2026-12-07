"use client"

import * as React from "react"

import {
  type Bounds,
  type Camera,
  DEFAULT_CAMERA,
  clampCamera,
  clampZoom,
  fitCamera,
  loadCamera,
  saveCamera,
  zoomAround,
} from "./camera"

// The camera never goes through React state: every move is written straight to the world's transform once per
// frame, so a gesture never re-renders the previews.

// Eased moves approach their target exponentially; this is the time constant in ms, so a move lands in about 3x it.
const EASE_MS = 70
// After the last move, how long the world stays a composited layer with its previews ignoring the pointer.
const IDLE_MS = 160
// One mouse wheel notch, a key press or a button press zooms by this much.
export const ZOOM_STEP = 1.25
// Trackpad pinch: zoom factor per pixel of wheel delta.
const PINCH_SPEED = 0.012
// A trackpad scroll this recent means the wheel events are from a trackpad, even a fast one.
const TRACKPAD_MEMORY_MS = 400

type Motion = { kind: "zoom"; z: number; px: number; py: number } | { kind: "to"; camera: Camera }

export type CameraController = {
  get: () => Camera
  /** Moves at once and cancels any eased move: for drags, pinches and trackpad scrolls, which follow the hand. */
  set: (camera: Camera) => void
  /** Eases toward a camera, for fit and reset. */
  animateTo: (camera: Camera) => void
  /** Eases the zoom around a viewport point, the centre by default. Repeated calls compound on the target. */
  zoomBy: (factor: number, px?: number, py?: number) => void
  fit: () => void
  reset: () => void
  /** Eases just far enough, at the current zoom, to bring a box in world coordinates into view. */
  reveal: (box: Bounds) => void
  /** Called with the world's bounds whenever layout settles. The first call places the camera. */
  onLayout: (bounds: Bounds) => void
}

type Refs = {
  viewport: React.RefObject<HTMLDivElement | null>
  world: React.RefObject<HTMLDivElement | null>
  readout: React.RefObject<HTMLSpanElement | null>
}

function paint(world: HTMLElement | null, readout: HTMLElement | null, { x, y, z }: Camera) {
  if (world) world.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${z})`
  if (readout) readout.textContent = `${Math.round(z * 100)}%`
}

function setMoving(world: HTMLElement, moving: boolean) {
  if (world.hasAttribute("data-moving") === moving) return
  world.toggleAttribute("data-moving", moving)
  world.style.willChange = moving ? "transform" : ""
}

export function useCamera(scope: string, refs: Refs, bottomInset: number): CameraController {
  const camera = React.useRef<Camera>(DEFAULT_CAMERA)
  const bounds = React.useRef<Bounds | null>(null)
  const motion = React.useRef<Motion | null>(null)
  const frame = React.useRef<number | null>(null)
  const lastTick = React.useRef(0)
  const idleTimer = React.useRef<number | null>(null)
  const saveTimer = React.useRef<number | null>(null)
  const placed = React.useRef(false)

  const controller = React.useMemo<CameraController>(() => {
    const viewportSize = (): Bounds => ({
      width: refs.viewport.current?.clientWidth ?? 0,
      height: refs.viewport.current?.clientHeight ?? 0,
    })
    const clamp = (c: Camera) => (bounds.current ? clampCamera(c, bounds.current, viewportSize()) : c)

    const write = () => paint(refs.world.current, refs.readout.current, camera.current)

    // While moving, the world is its own GPU layer and its previews ignore the pointer, so nothing repaints or
    // re-styles under the cursor. When it settles the layer goes, and the text draws sharp at the new scale.
    const markMoving = () => {
      const world = refs.world.current
      if (!world) return
      setMoving(world, true)
      if (idleTimer.current !== null) window.clearTimeout(idleTimer.current)
      idleTimer.current = window.setTimeout(() => setMoving(world, false), IDLE_MS)
      if (saveTimer.current !== null) window.clearTimeout(saveTimer.current)
      saveTimer.current = window.setTimeout(() => saveCamera(scope, camera.current), 250)
    }

    const tick = (now: number) => {
      frame.current = null
      const dt = lastTick.current ? Math.min(64, now - lastTick.current) : 16
      lastTick.current = now
      const m = motion.current
      if (m) {
        const k = 1 - Math.exp(-dt / EASE_MS)
        const c = camera.current
        if (m.kind === "zoom") {
          const from = Math.log(c.z)
          const to = Math.log(m.z)
          const done = Math.abs(to - from) < 0.002
          const z = done ? m.z : Math.exp(from + (to - from) * k)
          camera.current = clamp(zoomAround(c, z / c.z, m.px, m.py))
          if (done) motion.current = null
        } else {
          const t = m.camera
          const done = Math.abs(t.x - c.x) < 0.5 && Math.abs(t.y - c.y) < 0.5 && Math.abs(Math.log(t.z / c.z)) < 0.002
          camera.current = done
            ? t
            : { x: c.x + (t.x - c.x) * k, y: c.y + (t.y - c.y) * k, z: Math.exp(Math.log(c.z) + Math.log(t.z / c.z) * k) }
          if (done) motion.current = null
        }
        markMoving()
      }
      write()
      if (motion.current) schedule()
      else lastTick.current = 0
    }

    const schedule = () => {
      if (frame.current === null) frame.current = requestAnimationFrame(tick)
    }

    const api: CameraController = {
      get: () => camera.current,
      set: (next) => {
        motion.current = null
        camera.current = clamp(next)
        markMoving()
        schedule()
      },
      animateTo: (next) => {
        motion.current = { kind: "to", camera: clamp(next) }
        schedule()
      },
      zoomBy: (factor, px, py) => {
        const size = viewportSize()
        const current = motion.current?.kind === "zoom" ? motion.current.z : camera.current.z
        motion.current = { kind: "zoom", z: clampZoom(current * factor), px: px ?? size.width / 2, py: py ?? size.height / 2 }
        schedule()
      },
      fit: () => {
        if (bounds.current) api.animateTo(fitCamera(bounds.current, viewportSize(), 48, bottomInset))
      },
      reset: () => api.animateTo(DEFAULT_CAMERA),
      reveal: (box) => {
        const { width, height } = viewportSize()
        const c = camera.current
        const margin = 48
        const left = c.x + (box.x ?? 0) * c.z
        const top = c.y + (box.y ?? 0) * c.z
        const right = left + box.width * c.z
        const bottom = top + box.height * c.z
        // Too big to fit: line up its top-left corner. Otherwise move only as far as needed.
        const dx = left < margin || right - left > width - margin * 2 ? margin - left : right > width - margin ? width - margin - right : 0
        const dy = top < margin || bottom - top > height - margin * 2 - bottomInset ? margin - top : bottom > height - margin - bottomInset ? height - margin - bottomInset - bottom : 0
        if (dx || dy) api.animateTo({ ...c, x: c.x + dx, y: c.y + dy })
      },
      onLayout: (next) => {
        bounds.current = next
        if (placed.current) return
        placed.current = true
        const saved = loadCamera(scope)
        camera.current = clamp(saved ?? fitCamera(next, viewportSize(), 48, bottomInset))
        schedule()
      },
    }
    return api
  }, [scope, refs, bottomInset])

  React.useEffect(() => {
    return () => {
      if (frame.current !== null) cancelAnimationFrame(frame.current)
      frame.current = null
      if (idleTimer.current !== null) window.clearTimeout(idleTimer.current)
      if (saveTimer.current !== null) {
        window.clearTimeout(saveTimer.current)
        saveTimer.current = null
        saveCamera(scope, camera.current)
      }
    }
  }, [scope])

  return controller
}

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

type GestureEvent = UIEvent & { scale: number; clientX: number; clientY: number }

// Focus on any of these keeps Space for the control: typing a space, pressing a button, toggling a switch.
const KEEPS_SPACE =
  'input, textarea, select, button, a[href], summary, [contenteditable=""], [contenteditable="true"], [role="button"], [role="checkbox"], [role="switch"], [role="radio"], [role="tab"], [role="menuitem"], [role="option"], [role="textbox"], [role="combobox"], [role="slider"], [role="spinbutton"]'
// A drag shorter than this is a click, not a pan.
const PAN_THRESHOLD = 3

type GestureOptions = {
  /** Space held with the primary button, like the middle button, pans from anywhere, previews included. */
  spacePan?: boolean
}

/**
 * A mouse wheel zooms around the cursor in eased steps; a trackpad scroll pans and a pinch zooms, both following the
 * fingers; Shift with a mouse wheel pans sideways. A drag that starts on empty canvas, or with the middle button,
 * pans, and two touches pinch. Previews keep their own gestures: a drag on a control is never taken, and a wheel
 * over a box that can still scroll scrolls it. An explicit pan (middle button, or Space with spacePan) wins over
 * previews and item handles, and a pan never ends in a click.
 */
export function useCameraGestures(
  viewportRef: React.RefObject<HTMLDivElement | null>,
  camera: CameraController,
  { spacePan = false }: GestureOptions = {},
) {
  React.useEffect(() => {
    const viewport = viewportRef.current
    if (!viewport) return
    const pointers = new Map<number, { x: number; y: number }>()
    let last: { center: { x: number; y: number }; distance: number } | null = null
    let lastTrackpad = -Infinity
    let gestureStart: { z: number } | null = null
    let spaceHeld = false
    let travelled = 0

    const local = (x: number, y: number) => {
      const rect = viewport.getBoundingClientRect()
      return { x: x - rect.left, y: y - rect.top }
    }

    // Browsers do not say which device sent a wheel event. A mouse notch is a whole line, or a large whole number of
    // pixels on one axis; a trackpad sends small and fractional deltas, often on both axes, in quick runs.
    const isMouseWheel = (event: WheelEvent) => {
      if (event.deltaMode !== 0) return true
      const notch = event.deltaX === 0 && Number.isInteger(event.deltaY) && Math.abs(event.deltaY) >= 50
      if (!notch) lastTrackpad = event.timeStamp
      return notch && event.timeStamp - lastTrackpad > TRACKPAD_MEMORY_MS
    }

    const onWheel = (event: WheelEvent) => {
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? viewport.clientHeight : 1
      let dx = event.deltaX * unit
      let dy = event.deltaY * unit
      const pinch = event.ctrlKey || event.metaKey
      const mouse = isMouseWheel(event)
      if (!pinch && scrollsNatively(event.target, dx, dy, viewport)) return
      event.preventDefault()
      const point = local(event.clientX, event.clientY)
      if (mouse && event.shiftKey && !pinch) {
        const c = camera.get()
        camera.set({ ...c, x: c.x - (dx || dy) })
      } else if (mouse) {
        camera.zoomBy(dy < 0 ? ZOOM_STEP : 1 / ZOOM_STEP, point.x, point.y)
      } else if (pinch) {
        camera.set(zoomAround(camera.get(), Math.exp(-dy * PINCH_SPEED), point.x, point.y))
      } else {
        if (event.shiftKey && !dx) [dx, dy] = [dy, 0]
        const c = camera.get()
        camera.set({ ...c, x: c.x - dx, y: c.y - dy })
      }
    }

    // Safari reports a trackpad pinch as gesture events with a running scale, not as ctrl and wheel.
    const onGestureStart = (event: Event) => {
      event.preventDefault()
      gestureStart = { z: camera.get().z }
    }
    const onGestureChange = (event: Event) => {
      const gesture = event as GestureEvent
      if (!gestureStart) return
      gesture.preventDefault()
      const point = local(gesture.clientX, gesture.clientY)
      const c = camera.get()
      camera.set(zoomAround(c, clampZoom(gestureStart.z * gesture.scale) / c.z, point.x, point.y))
    }
    const onGestureEnd = (event: Event) => {
      event.preventDefault()
      gestureStart = null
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

    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as HTMLElement
      const onEmpty = target.closest("[data-canvas-empty]") === target
      const midGesture = pointers.size > 0 && event.pointerType === "touch"
      const explicit = event.button === 1 || (event.button === 0 && spaceHeld)
      if (!(explicit || (event.button === 0 && onEmpty) || midGesture)) return
      event.preventDefault()
      // An explicit pan owns this press: the preview, item handle or label under it never sees it.
      if (explicit) event.stopPropagation()
      if (pointers.size === 0) travelled = 0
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
      let c = camera.get()
      if (pointers.size > 1 && last.distance > 0 && next.distance > 0) {
        c = zoomAround(c, next.distance / last.distance, next.center.x, next.center.y)
      }
      c = { ...c, x: c.x + next.center.x - last.center.x, y: c.y + next.center.y - last.center.y }
      travelled += Math.hypot(next.center.x - last.center.x, next.center.y - last.center.y)
      last = next
      camera.set(c)
    }

    // A pan that moved ends without a click, so it cannot press a control, copy a name or follow a link.
    const swallowClick = () => {
      const swallow = (event: Event) => {
        event.preventDefault()
        event.stopPropagation()
      }
      window.addEventListener("click", swallow, { capture: true, once: true })
      window.addEventListener("auxclick", swallow, { capture: true, once: true })
      window.setTimeout(() => {
        window.removeEventListener("click", swallow, { capture: true })
        window.removeEventListener("auxclick", swallow, { capture: true })
      }, 50)
    }

    const release = (event: PointerEvent) => {
      if (!pointers.delete(event.pointerId)) return
      if (viewport.hasPointerCapture(event.pointerId)) viewport.releasePointerCapture(event.pointerId)
      if (pointers.size === 0 && travelled > PAN_THRESHOLD) swallowClick()
      // The fingers left carry on from where they are, so lifting one does not jump the canvas.
      last = snapshot()
    }

    // The middle button pans; without this the browser would also start its own autoscroll.
    const onMouseDown = (event: MouseEvent) => {
      if (event.button === 1) event.preventDefault()
    }

    const canArmSpace = () => {
      const active = document.activeElement
      return !active || active === document.body || active === viewport || !active.matches(KEEPS_SPACE)
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (!spacePan || event.code !== "Space" || event.metaKey || event.ctrlKey || event.altKey) return
      if (spaceHeld) {
        event.preventDefault()
        return
      }
      if (event.repeat || !canArmSpace()) return
      spaceHeld = true
      event.preventDefault()
    }
    const onKeyUp = (event: KeyboardEvent) => {
      if (event.code === "Space") spaceHeld = false
    }

    const releaseAll = () => {
      for (const id of pointers.keys()) {
        if (viewport.hasPointerCapture(id)) viewport.releasePointerCapture(id)
      }
      pointers.clear()
      last = null
      gestureStart = null
      spaceHeld = false
    }

    const onVisibility = () => {
      if (document.hidden) releaseAll()
    }

    viewport.addEventListener("wheel", onWheel, { passive: false })
    viewport.addEventListener("gesturestart", onGestureStart)
    viewport.addEventListener("gesturechange", onGestureChange)
    viewport.addEventListener("gestureend", onGestureEnd)
    viewport.addEventListener("pointerdown", onPointerDown)
    viewport.addEventListener("mousedown", onMouseDown)
    window.addEventListener("keydown", onKeyDown)
    window.addEventListener("keyup", onKeyUp)
    viewport.addEventListener("pointermove", onPointerMove)
    viewport.addEventListener("pointerup", release)
    viewport.addEventListener("pointercancel", release)
    viewport.addEventListener("lostpointercapture", release)
    window.addEventListener("blur", releaseAll)
    document.addEventListener("visibilitychange", onVisibility)
    return () => {
      releaseAll()
      viewport.removeEventListener("wheel", onWheel)
      viewport.removeEventListener("gesturestart", onGestureStart)
      viewport.removeEventListener("gesturechange", onGestureChange)
      viewport.removeEventListener("gestureend", onGestureEnd)
      viewport.removeEventListener("pointerdown", onPointerDown)
      viewport.removeEventListener("mousedown", onMouseDown)
      window.removeEventListener("keydown", onKeyDown)
      window.removeEventListener("keyup", onKeyUp)
      viewport.removeEventListener("pointermove", onPointerMove)
      viewport.removeEventListener("pointerup", release)
      viewport.removeEventListener("pointercancel", release)
      viewport.removeEventListener("lostpointercapture", release)
      window.removeEventListener("blur", releaseAll)
      document.removeEventListener("visibilitychange", onVisibility)
    }
  }, [viewportRef, camera, spacePan])
}
