"use client"

import * as React from "react"
import { createPortal } from "react-dom"

import { builds } from "./builds"
import { systemOrder, systems } from "./systems"
import type { SystemId } from "./types"

// Builds from different systems share one canvas, but a system's styles must not reach another's markup. So each
// build renders, in React, under its own system's providers, which live outside the zoomed world in a host scoped
// to that system; a portal then places its markup into a slot on the canvas that carries the same scope. Menus and
// dialogs open in the host, at screen size, with the right tokens. Moving a slot never remounts the build.

type SlotContextValue = { register: (id: string, node: HTMLElement | null) => void; dark: boolean }

const SlotContext = React.createContext<SlotContextValue>({ register: () => undefined, dark: false })

// The host holds only the portal container; its size and the system's page background stay out of the way.
const hostStyle: React.CSSProperties = {
  position: "absolute",
  top: 0,
  left: 0,
  width: 0,
  height: 0,
  minHeight: 0,
  overflow: "visible",
  background: "transparent",
}

/** Whether the Builds canvas is dark, for canvas-drawn parts that take a system's colours. */
export function useBuildsTheme() {
  return React.useContext(SlotContext).dark
}

/** Where a build's markup lands on the canvas: a box in the build's system scope, at its intended size. */
export function BuildSlot({ id, system, height }: { id: string; system: SystemId; height?: number }) {
  const { register, dark } = React.useContext(SlotContext)
  const ref = React.useCallback((node: HTMLDivElement | null) => register(id, node), [register, id])
  const { className, background } = systems[system]
  return (
    <div
      ref={ref}
      className={className}
      data-theme={dark ? "dark" : undefined}
      // A system's base can give its scope a full-screen height, as Quartz does for <body>.
      style={{ minHeight: 0, height, overflow: height ? "auto" : undefined, background }}
    />
  )
}

export function BuildsFrame({ dark, children }: { dark: boolean; children: React.ReactNode }) {
  const [slots, setSlots] = React.useState<ReadonlyMap<string, HTMLElement>>(new Map())
  const register = React.useCallback((id: string, node: HTMLElement | null) => {
    setSlots((previous) => {
      if ((previous.get(id) ?? null) === node) return previous
      const next = new Map(previous)
      if (node) next.set(id, node)
      else next.delete(id)
      return next
    })
  }, [])
  const value = React.useMemo(() => ({ register, dark }), [register, dark])

  return (
    <SlotContext.Provider value={value}>
      {children}
      {systemOrder.map((system) => {
        const mine = builds.filter((build) => build.system === system)
        if (mine.length === 0) return null
        const { className, PortalProvider, catalog } = systems[system]
        const { Providers } = catalog
        return (
          <div key={system} className={className} data-theme={dark ? "dark" : undefined} style={hostStyle}>
            <PortalProvider>
              <Providers>
                {mine.map((build) => {
                  const slot = slots.get(build.id)
                  return slot ? createPortal(build.node, slot, build.id) : null
                })}
              </Providers>
            </PortalProvider>
          </div>
        )
      })}
    </SlotContext.Provider>
  )
}
