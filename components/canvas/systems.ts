import { GlazePortalProvider } from "@/lib/glaze/portal"
import { LimePortalProvider } from "@/lib/lime/portal"
import { QuartzPortalProvider } from "@/lib/quartz/portal"

import { glazeCatalog } from "./glaze-catalog"
import { limeCatalog } from "./lime-catalog"
import { quartzCatalog } from "./quartz-catalog"
import type { SystemId } from "./types"

// Each system styles only what sits inside its class. Its portal provider puts menus, dialogs and toasts in a
// container that must also sit inside that class, so they keep the system's tokens.
export const systems = {
  glaze: {
    name: "Glaze",
    className: "glaze",
    background: "var(--page)",
    muted: "var(--text-2)",
    // The colour of the light that travels along a flow leaving one of this system's builds.
    beam: "var(--ink)",
    PortalProvider: GlazePortalProvider,
    catalog: glazeCatalog,
  },
  lime: {
    name: "Lime",
    className: "lime",
    background: "var(--page)",
    muted: "var(--fg-2)",
    beam: "var(--accent)",
    PortalProvider: LimePortalProvider,
    catalog: limeCatalog,
  },
  quartz: {
    name: "Quartz",
    className: "quartz",
    background: "var(--surface-page)",
    muted: "var(--text-2)",
    beam: "var(--accent-mark)",
    PortalProvider: QuartzPortalProvider,
    catalog: quartzCatalog,
  },
} satisfies Record<SystemId, unknown>

export const systemOrder: SystemId[] = ["glaze", "lime", "quartz"]
