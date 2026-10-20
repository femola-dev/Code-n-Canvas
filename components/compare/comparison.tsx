"use client"

import * as React from "react"
import { MoonIcon, SunIcon } from "lucide-react"
import { useTheme } from "next-themes"

import { Button } from "@/components/ui/button"
import { GlazePortalProvider } from "@/lib/glaze/portal"
import { LimePortalProvider } from "@/lib/lime/portal"
import { QuartzPortalProvider } from "@/lib/quartz/portal"

import { GlazeSample } from "./glaze-sample"
import { LimeSample } from "./lime-sample"
import { QuartzSample } from "./quartz-sample"
import { sections, systems, type SectionId, type SystemId } from "./sections"

// Each system styles only what sits inside its class, and its utilities do not apply to that element itself,
// so the page colour goes on an inner element. The portal provider keeps overlays inside the scope.
const scopes: Record<
  SystemId,
  {
    className: string
    surface: string
    Provider: (props: { children: React.ReactNode }) => React.ReactNode
    Sample: (props: { section: SectionId }) => React.ReactNode
  }
> = {
  glaze: { className: "glaze", surface: "bg-page text-text-1", Provider: GlazePortalProvider, Sample: GlazeSample },
  lime: { className: "lime", surface: "bg-page text-fg", Provider: LimePortalProvider, Sample: LimeSample },
  quartz: { className: "quartz", surface: "bg-page text-text-1", Provider: QuartzPortalProvider, Sample: QuartzSample },
}

function SystemCell({ system, section, dark }: { system: SystemId; section: SectionId; dark: boolean }) {
  const { className, surface, Provider, Sample } = scopes[system]
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <span className="text-xs font-medium text-muted-foreground lg:hidden">
        {systems.find((s) => s.id === system)?.name}
      </span>
      <div className="h-full overflow-hidden rounded-xl border border-border">
        {/* Quartz's base gives its scope a full-screen min-height, since it expects to sit on <body>. */}
        <div
          className={`${className} flex h-full flex-col`}
          style={{ minHeight: 0 }}
          data-theme={dark ? "dark" : undefined}
        >
          <Provider>
            <div className={`${surface} flex-1 p-5`}>
              <Sample section={section} />
            </div>
          </Provider>
        </div>
      </div>
    </div>
  )
}

const subscribeNever = () => () => {}

export function Comparison() {
  const { resolvedTheme, setTheme } = useTheme()
  // The theme is only known on the client; the server and the first client render both draw light.
  const mounted = React.useSyncExternalStore(subscribeNever, () => true, () => false)
  const dark = mounted && resolvedTheme === "dark"

  return (
    <div className="min-h-svh bg-background text-foreground">
      <header className="sticky top-0 z-20 border-b border-border bg-background">
        <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3 sm:px-6">
          <h1 className="me-auto text-base font-semibold">Compare Glaze, Lime and Quartz</h1>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setTheme(dark ? "light" : "dark")}
            aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
          >
            {dark ? <SunIcon /> : <MoonIcon />}
            {dark ? "Light mode" : "Dark mode"}
          </Button>
        </div>
        <div className="mx-auto hidden max-w-7xl grid-cols-3 gap-4 px-4 pb-2 sm:px-6 lg:grid">
          {systems.map((s) => (
            <span key={s.id} className="text-sm font-medium text-muted-foreground">
              {s.name}
            </span>
          ))}
        </div>
      </header>

      <main className="mx-auto flex max-w-7xl flex-col gap-10 px-4 py-8 sm:px-6">
        {sections.map((section) => (
          <section key={section.id} aria-labelledby={`section-${section.id}`} className="flex flex-col gap-3">
            <div>
              <h2 id={`section-${section.id}`} className="text-lg font-semibold">
                {section.title}
              </h2>
              <p className="text-sm text-muted-foreground">{section.note}</p>
            </div>
            <div className="grid gap-4 lg:grid-cols-3">
              {systems.map((s) => (
                <SystemCell key={s.id} system={s.id} section={section.id} dark={dark} />
              ))}
            </div>
          </section>
        ))}
      </main>
    </div>
  )
}
