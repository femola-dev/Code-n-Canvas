"use client"

import type { ReactNode } from "react"

import { havenverifyBuilds } from "@/components/havenverify/builds"
import { havenverifyGrid } from "@/components/havenverify/flows"

import type { SystemId } from "./types"

/**
 * A screen you built, placed on the freeform Builds canvas.
 *
 * - `id` is stable and never shown: saved positions are keyed by it, so keep it when you rename a build. Lowercase
 *   letters, digits and dashes, unique across all builds.
 * - `title` is the name shown above the preview and copied when you click it. Unique across all builds.
 * - `system` is the design system it is built with: the canvas wraps it in that system's scope and providers, so its
 *   menus, dialogs and toasts keep the system's look.
 * - `width` is the preview's intended width in px (720 by default); `height` fixes its height, and the preview
 *   scrolls inside it. Without a height it is as tall as its content.
 * - `grid` places it in a cell of the flow layout: rows are roles, columns follow the flow. Row heights and column
 *   widths come from the measured builds. `x` and `y` place it at an exact point instead. Without either it goes into
 *   empty space below the others. Once you move a build, the position you dragged it to wins, until the layout in
 *   source changes.
 */
export type Build = {
  id: string
  title: string
  system: SystemId
  width?: number
  height?: number
  grid?: { row: number; column: number }
  x?: number
  y?: number
  node: ReactNode
}

// Add your screens here. To try another version of a build, add a new entry with its own id and title and keep the
// original. For example:
//
//   import { Button } from "@/components/glaze/ui/button"
//   import { Card, CardFooter, CardHeader, CardTitle } from "@/components/glaze/ui/card"
//
//   { id: "promote-prompt", title: "Promote prompt", system: "glaze", width: 480, node: (
//     <Card>
//       <CardHeader><CardTitle>Promote prompt v14</CardTitle></CardHeader>
//       <CardFooter><Button size="sm">Promote</Button></CardFooter>
//     </Card>
//   ) },
export const builds: Build[] = [...havenverifyBuilds.map((build) => ({ ...build, grid: build.grid ?? havenverifyGrid[build.id] }))]
