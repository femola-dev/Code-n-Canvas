"use client"

import type { ReactNode } from "react"

import { havenverifyBuilds } from "@/components/havenverify/builds"

import type { SystemId } from "./types"

/**
 * A screen you built, shown on the Builds canvas. `system` is the design system it is built with: the canvas wraps
 * it in that system's scope and providers, so its menus, dialogs and toasts keep the system's look. `wide` gives it
 * two layout columns instead of one.
 */
export type Build = { title: string; system: SystemId; wide?: boolean; node: ReactNode }

// Add your screens here, in the order they should appear. For example:
//
//   import { Button } from "@/components/glaze/ui/button"
//   import { Card, CardFooter, CardHeader, CardTitle } from "@/components/glaze/ui/card"
//
//   { title: "Promote prompt", system: "glaze", node: (
//     <Card>
//       <CardHeader><CardTitle>Promote prompt v14</CardTitle></CardHeader>
//       <CardFooter><Button size="sm">Promote</Button></CardFooter>
//     </Card>
//   ) },
export const builds: Build[] = [...havenverifyBuilds]
