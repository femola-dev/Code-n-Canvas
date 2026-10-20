"use client"

import type { ReactNode } from "react"

import { havenverifyBuilds } from "@/components/havenverify/builds"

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
 * - `x` and `y` place a new build. Without them it goes into empty space below the others. Once you move a build,
 *   the position you dragged it to wins.
 */
export type Build = {
  id: string
  title: string
  system: SystemId
  width?: number
  height?: number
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
export const builds: Build[] = [...havenverifyBuilds]
