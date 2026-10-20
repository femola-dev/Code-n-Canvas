"use client"

import * as React from "react"

import {
  Building,
  Dashboard,
  Document,
  Flag,
  Help,
  Icon,
  type LimeIcon,
  Notification,
  Policy,
  Scales,
  Search,
  Security,
  Settings,
  User,
  UserMultiple,
} from "@/components/lime/icon"
import { Avatar } from "@/components/lime/ui/avatar"
import { Badge } from "@/components/lime/ui/badge"
import { Button } from "@/components/lime/ui/button"
import { cn } from "@/lib/lime/utils"

import { Logo } from "./ui"

// The two frames every screen sits in. Renters get a top bar, like a consumer site; landlords and admins get a
// sidebar, like an operations tool. Nav links are anchors on the canvas: they show where a screen sits in the app.

const renterNav = ["Search", "Saved", "Applications", "Documents", "Support"] as const
export type RenterTab = (typeof renterNav)[number] | "Account" | null

export function RenterShell({ active, children, signedOut, className }: { active: RenterTab; children: React.ReactNode; signedOut?: boolean; className?: string }) {
  return (
    <div className="flex min-h-full flex-col bg-page">
      <header className="flex h-16 shrink-0 items-center gap-8 border-b border-line px-8">
        <Logo />
        {!signedOut && (
          <nav aria-label="Main" className="flex items-center gap-1">
            {renterNav.map((n) => (
              <a
                key={n}
                href={`#renter-${n.toLowerCase()}`}
                aria-current={active === n ? "page" : undefined}
                className={cn("rounded-control px-3 py-1.5 text-sm font-medium", active === n ? "bg-surface-2 text-fg" : "text-fg-2 hover:bg-surface hover:text-fg")}
              >
                {n}
                {n === "Applications" && <span className="ms-1.5 text-fg-3 tabular-nums">3</span>}
              </a>
            ))}
          </nav>
        )}
        <div className="ms-auto flex items-center gap-2">
          {signedOut ? (
            <>
              <Button variant="ghost" size="sm">For landlords</Button>
              <Button variant="secondary" size="sm">Sign in</Button>
            </>
          ) : (
            <>
              <Button variant="ghost" size="icon" aria-label="Notifications, 2 new">
                <span className="relative">
                  <Icon icon={Notification} size={20} />
                  <span aria-hidden className="absolute -end-0.5 -top-0.5 size-2 rounded-full bg-danger" />
                </span>
              </Button>
              <Avatar name="Maya Chen" size="sm" />
            </>
          )}
        </div>
      </header>
      <main className={cn("flex-1", className)}>{children}</main>
    </div>
  )
}

type NavItem = { label: string; icon: LimeIcon; count?: number; tone?: "warn" }

const landlordNav: NavItem[] = [
  { label: "Dashboard", icon: Dashboard },
  { label: "Listings", icon: Building },
  { label: "Applicants", icon: UserMultiple, count: 7 },
  { label: "Screening", icon: Search },
  { label: "Issues", icon: Scales, count: 1, tone: "warn" },
  { label: "Settings", icon: Settings },
]

const adminNav: NavItem[] = [
  { label: "Overview", icon: Dashboard },
  { label: "Flagged listings", icon: Flag, count: 4, tone: "warn" },
  { label: "Fee disputes", icon: Scales, count: 2, tone: "warn" },
  { label: "Screening audit log", icon: Document },
  { label: "User accounts", icon: User },
  { label: "Verification rules", icon: Policy },
]

export function OpsShell({
  role,
  active,
  title,
  description,
  actions,
  back,
  children,
}: {
  role: "landlord" | "admin"
  active: string
  title: React.ReactNode
  description?: React.ReactNode
  actions?: React.ReactNode
  back?: string
  children: React.ReactNode
}) {
  const nav = role === "landlord" ? landlordNav : adminNav
  return (
    <div className="flex min-h-full bg-page">
      <aside className="flex w-64 shrink-0 flex-col gap-6 border-e border-line bg-surface p-4">
        <div className="flex items-center justify-between px-2 pt-1">
          <Logo />
          {role === "admin" && <Badge variant="outline">Ops</Badge>}
        </div>
        {role === "landlord" ? (
          <div className="flex items-center gap-3 rounded-panel bg-page p-3">
            <span aria-hidden className="inline-flex size-9 items-center justify-center rounded-md bg-surface-2">
              <Icon icon={Building} size={16} />
            </span>
            <div className="flex min-w-0 flex-col">
              <span className="truncate text-sm font-medium">Reyes Rentals</span>
              <span className="text-xs text-fg-3">6 units · 3 listed</span>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-3 rounded-panel bg-page p-3">
            <span aria-hidden className="inline-flex size-9 items-center justify-center rounded-md bg-surface-2">
              <Icon icon={Security} size={16} />
            </span>
            <div className="flex min-w-0 flex-col">
              <span className="truncate text-sm font-medium">Trust operations</span>
              <span className="text-xs text-fg-3">NYC pilot</span>
            </div>
          </div>
        )}
        <nav aria-label={role === "landlord" ? "Landlord" : "Admin"} className="flex flex-col gap-0.5">
          {nav.map((n) => {
            const here = n.label === active
            return (
              <a
                key={n.label}
                href={`#${role}-${n.label.toLowerCase().replace(/\s+/g, "-")}`}
                aria-current={here ? "page" : undefined}
                className={cn("flex h-10 items-center gap-3 rounded-md px-3 text-sm font-medium", here ? "bg-accent-wash text-fg" : "text-fg-2 hover:bg-surface-2 hover:text-fg")}
              >
                <Icon icon={n.icon} size={16} />
                <span className="flex-1">{n.label}</span>
                {n.count !== undefined && (
                  <span className={cn("rounded-control px-2 text-xs tabular-nums", n.tone === "warn" ? "bg-warn-tint text-warn-text" : "bg-surface-2 text-fg-2")}>{n.count}</span>
                )}
              </a>
            )
          })}
        </nav>
        <div className="mt-auto flex flex-col gap-1">
          <a href={`#${role}-help`} className="flex h-10 items-center gap-3 rounded-md px-3 text-sm font-medium text-fg-2 hover:bg-surface-2">
            <Icon icon={Help} size={16} />
            Help and support
          </a>
          <div className="flex items-center gap-3 rounded-md px-3 py-2">
            <Avatar name={role === "landlord" ? "Daniel Reyes" : "Jordan Lee"} size="sm" />
            <div className="flex min-w-0 flex-col">
              <span className="truncate text-sm font-medium">{role === "landlord" ? "Daniel Reyes" : "Jordan Lee"}</span>
              <span className="text-xs text-fg-3">{role === "landlord" ? "Owner" : "Trust reviewer"}</span>
            </div>
          </div>
        </div>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex flex-wrap items-end justify-between gap-4 border-b border-line px-8 pt-7 pb-5">
          <div className="flex min-w-0 flex-col gap-1">
            {back && (
              <a href="#back" className="text-xs font-medium text-fg-3 hover:text-fg">
                ← {back}
              </a>
            )}
            <h1 className="title-page">{title}</h1>
            {description && <p className="text-sm text-fg-2">{description}</p>}
          </div>
          {actions && <div className="flex items-center gap-2">{actions}</div>}
        </header>
        <div className="flex-1 px-8 py-6">{children}</div>
      </div>
    </div>
  )
}

/** Small page header inside the renter shell. */
export function PageHead({ title, description, actions, back }: { title: React.ReactNode; description?: React.ReactNode; actions?: React.ReactNode; back?: string }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="flex flex-col gap-1">
        {back && (
          <a href="#back" className="text-xs font-medium text-fg-3 hover:text-fg">
            ← {back}
          </a>
        )}
        <h1 className="title-page">{title}</h1>
        {description && <p className="text-sm text-fg-2">{description}</p>}
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  )
}

