import type { ReactNode } from "react"

export type SystemId = "glaze" | "lime" | "quartz"

/** What the bottom switcher picks: one system's catalog, or the screens built with them. */
export type SpaceId = SystemId | "builds"

/** One preview in a group. `full` spans the whole row, for compositions wider than one slot. */
export type CanvasExample = { label: string; node: ReactNode; full?: boolean }

/**
 * A titled group of previews. `wide` spans two layout columns, for tables, charts and logs. `columns` caps how many
 * equal-width slots share a row; a group that compares several variants fills the row with them.
 */
export type CanvasGroup = { title: string; wide?: boolean; columns?: number; examples: CanvasExample[] }

/**
 * One design system's catalog, keyed by the component names it ships so the type checker fails when one is missing.
 * Each component has one or more groups, each comparing one prop or feature. Providers wraps the previews with
 * anything the system needs mounted once, such as its toaster.
 */
export type SystemCatalog<Name extends string> = {
  groups: Record<Name, CanvasGroup[]>
  Providers: (props: { children: ReactNode }) => ReactNode
}
