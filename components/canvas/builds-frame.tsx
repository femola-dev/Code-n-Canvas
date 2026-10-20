"use client"

import * as React from "react"
import { createPortal } from "react-dom"

import { builds } from "./builds"
import { systemOrder, systems } from "./systems"
import type { CanvasGroup, SystemId } from "./types"

// Builds from different systems share one canvas, but a system's styles must not reach another's markup. So each
// build renders, in React, under its own system's providers, which live outside the zoomed world in a host scoped
// to that system; a portal then places its markup into a slot on the canvas that carries the same scope. Menus and
// dialogs open in the host, at screen size, with the right tokens.

type SlotContextValue = { register: (index: number, node: HTMLElement | null) => void; dark: boolean }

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

function BuildSlot({ index, system }: { index: number; system: SystemId }) {
  const { register, dark } = React.useContext(SlotContext)
  const ref = React.useCallback((node: HTMLDivElement | null) => register(index, node), [register, index])
  const { className, background } = systems[system]
  return (
    <div
      ref={ref}
      className={className}
      data-theme={dark ? "dark" : undefined}
      // A system's base can give its scope a full-screen height, as Quartz does for <body>.
      style={{ minHeight: 0, background, borderRadius: 12, overflow: "hidden" }}
    />
  )
}

/** One group per build, titled with the build's name and labelled with the system it uses. */
export const buildGroups: CanvasGroup[] = builds.map((build, index) => ({
  title: build.title,
  wide: build.wide,
  columns: 1,
  examples: [{ label: systems[build.system].name, node: <BuildSlot index={index} system={build.system} /> }],
}))

export function BuildsFrame({ dark, children }: { dark: boolean; children: React.ReactNode }) {
  const [slots, setSlots] = React.useState<(HTMLElement | null)[]>([])
  const register = React.useCallback((index: number, node: HTMLElement | null) => {
    setSlots((previous) => {
      if (previous[index] === node) return previous
      const next = [...previous]
      next[index] = node
      return next
    })
  }, [])
  const value = React.useMemo(() => ({ register, dark }), [register, dark])

  return (
    <SlotContext.Provider value={value}>
      {children}
      {systemOrder.map((system) => {
        const mine = builds.flatMap((build, index) => (build.system === system ? [{ build, index }] : []))
        if (mine.length === 0) return null
        const { className, PortalProvider, catalog } = systems[system]
        const { Providers } = catalog
        return (
          <div key={system} className={className} data-theme={dark ? "dark" : undefined} style={hostStyle}>
            <PortalProvider>
              <Providers>
                {mine.map(({ build, index }) => {
                  const slot = slots[index]
                  return slot ? createPortal(build.node, slot, String(index)) : null
                })}
              </Providers>
            </PortalProvider>
          </div>
        )
      })}
    </SlotContext.Provider>
  )
}
