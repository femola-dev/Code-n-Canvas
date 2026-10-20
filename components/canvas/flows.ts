import { havenverifyFlows } from "@/components/havenverify/flows"

/**
 * A step from one build to the next, drawn on the Builds canvas as a directional beam of light.
 *
 * - `id` is stable and unique across all flows.
 * - `from` and `to` are build ids from builds.tsx. A flow whose build is missing is not drawn.
 * - `kind`: a `journey` step stays inside one role's screens in order; a `scenario` step is a walkthrough that
 *   crosses roles, drawn as a dashed track with its `label` at the middle.
 */
export type Flow = { id: string; from: string; to: string; kind: "journey" | "scenario"; label?: string }

export const flows: Flow[] = [...havenverifyFlows]
