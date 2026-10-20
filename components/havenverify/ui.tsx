"use client"

import * as React from "react"

import {
  Archive,
  Chat,
  Checkmark,
  CheckmarkFilled,
  Close,
  Document,
  Edit,
  ErrorFilled,
  Flag,
  Hourglass,
  Icon,
  Information,
  type LimeIcon,
  Locked,
  Money,
  Scales,
  Search,
  Security,
  Send,
  Time,
  Undo,
  Upload,
  View,
  Warning,
  WarningFilled,
} from "@/components/lime/icon"
import { Badge } from "@/components/lime/ui/badge"
import { Segmented, SegmentedItem } from "@/components/lime/ui/segmented"
import { Table, TableBody, TableCell, TableFooter, TableRow } from "@/components/lime/ui/table"
import { cn } from "@/lib/lime/utils"

import { type FeeState, type Listing, type Role, type Stage, type Verification, feeTotal, fmtStamp, money } from "./data"
import type { EventType, TimelineEvent } from "./store"

/* == Brand == */

export function Logo({ compact }: { compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2">
      <span aria-hidden className="inline-flex size-8 items-center justify-center rounded-md bg-accent text-on-accent">
        <Icon icon={Security} size={20} />
      </span>
      {!compact && <span className="text-base font-semibold tracking-tight">HavenVerify</span>}
    </span>
  )
}

/* == Verification: three states, each a word, an icon and a tone, so it never rests on colour alone == */

export const verificationMeta: Record<Verification, { label: string; variant: "success" | "accent" | "warn"; icon: LimeIcon; meaning: string; short: string }> = {
  document: {
    label: "Document verified",
    variant: "success",
    icon: CheckmarkFilled,
    short: "Ownership checked against public records",
    meaning:
      "HavenVerify matched an ownership or management document to public records and confirmed the landlord's email and phone. It is the highest level a listing can reach.",
  },
  data: {
    label: "Data checked",
    variant: "accent",
    icon: Checkmark,
    short: "Address and contact checked automatically",
    meaning:
      "The address, the required details and the landlord's contact were checked automatically. No ownership document has been reviewed yet, so treat the price and availability as the landlord's word.",
  },
  unverified: {
    label: "Unverified",
    variant: "warn",
    icon: WarningFilled,
    short: "Nothing confirmed yet",
    meaning:
      "None of this listing's details have been confirmed. Never send money, ID or documents outside HavenVerify, and never pay before you've seen the place.",
  },
}

export function VerificationBadge({ state, className }: { state: Verification; className?: string }) {
  const meta = verificationMeta[state]
  return (
    <Badge variant={meta.variant} className={className}>
      <Icon icon={meta.icon} size={12} />
      {meta.label}
    </Badge>
  )
}

/* == Fees == */

export const feeMeta: Record<FeeState, { label: string; variant: "neutral" | "outline" | "success" | "warn"; icon: LimeIcon; explain: string }> = {
  not_charged: { label: "Not charged", variant: "neutral", icon: Close, explain: "Nothing has been charged or held." },
  authorized: { label: "Held, not charged", variant: "outline", icon: Locked, explain: "Held on your card. It's charged only when screening starts." },
  captured: { label: "Charged", variant: "neutral", icon: Money, explain: "Charged when the landlord started screening." },
  refunded: { label: "Refunded", variant: "success", icon: Undo, explain: "Returned to your card." },
  disputed: { label: "Disputed", variant: "warn", icon: Scales, explain: "Under review by the HavenVerify trust team." },
}

export function FeeBadge({ state }: { state: FeeState }) {
  const meta = feeMeta[state]
  return (
    <Badge variant={meta.variant}>
      <Icon icon={meta.icon} size={12} />
      {meta.label}
    </Badge>
  )
}

/* == Pipeline stages, the same words for the renter and the landlord == */

export const stageMeta: Record<Stage, { label: string; variant: "neutral" | "outline" | "warn" | "accent" | "success" | "danger" }> = {
  new: { label: "New", variant: "neutral" },
  reviewing: { label: "Reviewing", variant: "outline" },
  awaiting_docs: { label: "Awaiting documents", variant: "warn" },
  screening: { label: "Screening", variant: "accent" },
  approved: { label: "Approved", variant: "success" },
  declined: { label: "Declined", variant: "danger" },
  waitlisted: { label: "Waitlisted", variant: "neutral" },
  archived: { label: "Archived", variant: "outline" },
}

export function StageBadge({ stage }: { stage: Stage }) {
  const meta = stageMeta[stage]
  return <Badge variant={meta.variant}>{meta.label}</Badge>
}

/* == A drawn stand-in for a listing photo: a facade in the warm greys, varied by seed == */

export function PropertyPhoto({ seed = 0, className, label, rounded = true }: { seed?: number; className?: string; label?: string; rounded?: boolean }) {
  const floors = 3 + (seed % 3)
  const cols = 3 + ((seed + 1) % 3)
  const bw = 120 + cols * 22
  const bx = 160 - bw / 2 + ((seed % 2) * 2 - 1) * 18
  const fh = 26
  const top = 172 - floors * fh - 8
  const windows: React.ReactNode[] = []
  for (let f = 0; f < floors; f++) {
    for (let c = 0; c < cols; c++) {
      const wx = bx + 14 + c * ((bw - 28) / cols)
      const ww = (bw - 28) / cols - 10
      const lit = (seed * 7 + f * 3 + c) % 5 === 0
      windows.push(<rect key={`${f}-${c}`} x={wx} y={top + 10 + f * fh} width={ww} height={15} rx={1.5} className={lit ? "fill-accent-wash" : "fill-page"} />)
    }
  }
  return (
    <div className={cn("relative overflow-hidden bg-surface", rounded && "rounded-panel", className)} role="img" aria-label={label ?? "Listing photo"}>
      <svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full" aria-hidden>
        <rect width="320" height="200" className="fill-surface" />
        <circle cx={seed % 2 ? 262 : 58} cy="40" r="16" className="fill-surface-2" />
        {/* a neighbour behind */}
        <rect x={seed % 2 ? 8 : 230} y={top + 30} width="90" height={200} className="fill-surface-2" />
        <rect x={bx} y={top} width={bw} height={200} className="fill-surface-3" />
        <rect x={bx - 6} y={top - 6} width={bw + 12} height={8} rx={2} className="fill-line-strong" />
        {windows}
        <rect x={160 - 13 + ((seed % 2) * 2 - 1) * 18} y={150} width={26} height={30} rx={2} className="fill-control" />
        <rect y="178" width="320" height="22" className="fill-line" />
        <circle cx={bx - 16} cy={158} r={16} className="fill-line-strong" />
        <rect x={bx - 17.5} y={160} width={3} height={20} className="fill-control" />
      </svg>
    </div>
  )
}

/* == Notice: a callout in one of the status tints, always with an icon and a title == */

const noticeTone = {
  neutral: { box: "bg-surface text-fg", icon: Information, iconClass: "text-fg-2" },
  accent: { box: "bg-accent-wash text-fg", icon: Information, iconClass: "text-fg" },
  success: { box: "bg-success-tint text-fg", icon: CheckmarkFilled, iconClass: "text-success-text" },
  warn: { box: "bg-warn-tint text-fg", icon: WarningFilled, iconClass: "text-warn-text" },
  danger: { box: "bg-danger-tint text-fg", icon: ErrorFilled, iconClass: "text-danger-text" },
}

export function Notice({
  tone = "neutral",
  title,
  icon,
  action,
  children,
  className,
}: {
  tone?: keyof typeof noticeTone
  title: React.ReactNode
  icon?: LimeIcon
  action?: React.ReactNode
  children?: React.ReactNode
  className?: string
}) {
  const t = noticeTone[tone]
  return (
    <div role={tone === "danger" || tone === "warn" ? "note" : undefined} className={cn("flex gap-3 rounded-panel p-4", t.box, className)}>
      <Icon icon={icon ?? t.icon} size={20} className={cn("mt-0.5", t.iconClass)} />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <p className="label">{title}</p>
        {children && <div className="text-sm text-fg-2">{children}</div>}
        {action && <div className="mt-2 flex flex-wrap gap-2">{action}</div>}
      </div>
    </div>
  )
}

/** AI and rule output is advisory: it says so, every time. */
export function Suggestion({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("flex flex-col gap-2 rounded-panel border border-dashed border-line-strong p-4", className)}>
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-fg-3">
        <Icon icon={Information} size={12} />
        Suggested by HavenVerify, not a decision. A person makes the call.
      </span>
      <div className="text-sm text-fg">{children}</div>
    </div>
  )
}

/* == Timeline: an audit log, every row with an actor and a timestamp == */

const eventMeta: Record<EventType, { label: string; icon: LimeIcon; tone?: "success" | "warn" | "danger" | "accent" }> = {
  started: { label: "Application started", icon: Edit },
  submitted: { label: "Application submitted", icon: Send },
  fee_authorized: { label: "Fee held, not charged", icon: Locked },
  viewed: { label: "Viewed by landlord", icon: View },
  info_requested: { label: "More information requested", icon: Chat, tone: "warn" },
  docs_added: { label: "Document added", icon: Upload },
  screening_initiated: { label: "Screening started", icon: Search, tone: "accent" },
  fee_captured: { label: "Fee charged", icon: Money },
  screening_completed: { label: "Screening completed", icon: CheckmarkFilled, tone: "success" },
  approved: { label: "Approved", icon: CheckmarkFilled, tone: "success" },
  declined: { label: "Declined", icon: ErrorFilled, tone: "danger" },
  waitlisted: { label: "Waitlisted", icon: Hourglass },
  archived: { label: "Archived", icon: Archive },
  sla_missed: { label: "Response time missed", icon: Time, tone: "warn" },
  fee_released: { label: "Hold released", icon: Undo, tone: "success" },
  fee_refunded: { label: "Fee refunded", icon: Undo, tone: "success" },
  dispute_opened: { label: "Dispute opened", icon: Scales, tone: "warn" },
  dispute_response: { label: "Landlord responded", icon: Chat },
  dispute_resolved: { label: "Dispute resolved", icon: Scales, tone: "success" },
  listing_reported: { label: "Listing reported", icon: Flag, tone: "warn" },
  verification_changed: { label: "Verification changed", icon: Security },
  listing_suspended: { label: "Listing suspended", icon: Warning, tone: "danger" },
  note: { label: "Note", icon: Document },
}

const dotTone = {
  success: "bg-success-tint text-success-text",
  warn: "bg-warn-tint text-warn-text",
  danger: "bg-danger-tint text-danger-text",
  accent: "bg-accent-wash text-fg",
}

export const roleLabel: Record<Role, string> = { renter: "Renter", landlord: "Landlord", system: "System", admin: "HavenVerify" }

type TimelineFilter = "all" | Role

export function Timeline({
  events,
  showInternal,
  filterable,
  newestFirst = true,
  dense,
  title = "Timeline",
}: {
  events: TimelineEvent[]
  showInternal?: boolean
  filterable?: boolean
  newestFirst?: boolean
  dense?: boolean
  title?: string
}) {
  const [filter, setFilter] = React.useState<TimelineFilter>("all")
  const visible = events.filter((e) => (showInternal || !e.internal) && (filter === "all" || e.role === filter))
  const ordered = newestFirst ? [...visible].reverse() : visible
  return (
    <section className="flex flex-col gap-4" aria-label={title}>
      {filterable && (
        <Segmented size="sm" aria-label="Show events from" value={filter} onValueChange={(v) => setFilter(v as TimelineFilter)}>
          <SegmentedItem value="all">All</SegmentedItem>
          <SegmentedItem value="renter">Renter</SegmentedItem>
          <SegmentedItem value="landlord">Landlord</SegmentedItem>
          <SegmentedItem value="system">System</SegmentedItem>
          {showInternal && <SegmentedItem value="admin">HavenVerify</SegmentedItem>}
        </Segmented>
      )}
      {ordered.length === 0 ? (
        <p className="text-sm text-fg-3">No events from this source yet.</p>
      ) : (
        <ol className="relative flex flex-col">
          {ordered.map((e, i) => {
            const meta = eventMeta[e.type]
            return (
              <li key={e.id} className={cn("relative flex gap-3", dense ? "pb-4" : "pb-5", i === ordered.length - 1 && "pb-0")}>
                {i < ordered.length - 1 && <span aria-hidden className="absolute start-4 top-9 bottom-1 w-px -translate-x-1/2 bg-line" />}
                <span aria-hidden className={cn("relative z-[1] inline-flex size-8 shrink-0 items-center justify-center rounded-full", meta.tone ? dotTone[meta.tone] : "bg-surface-2 text-fg-2")}>
                  <Icon icon={meta.icon} size={16} />
                </span>
                <div className="flex min-w-0 flex-1 flex-col gap-1 pt-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                    <p className="label text-fg">
                      {meta.label}
                      {e.internal && <span className="ms-2 text-xs font-medium text-fg-3">Internal</span>}
                    </p>
                    <time dateTime={e.at} className="text-xs text-fg-3 tabular-nums">
                      {fmtStamp(e.at)}
                    </time>
                  </div>
                  <p className="text-xs text-fg-3">
                    {roleLabel[e.role]} · {e.actor}
                  </p>
                  {e.note && <p className="mt-1 rounded-md bg-surface px-3 py-2 text-sm text-fg-2">{e.note}</p>}
                </div>
              </li>
            )
          })}
        </ol>
      )}
    </section>
  )
}

/* == Fee breakdown: every part named and explained before anyone pays == */

export function FeeBreakdown({ listing, compact }: { listing: Listing; compact?: boolean }) {
  const rows = [
    { name: "Screening fee", amount: listing.fees.screening, why: "Paid to ClearCheck for one credit and eviction report. You get a copy." },
    { name: "Platform fee", amount: listing.fees.platform, why: "Runs listing checks, your timeline and dispute support." },
    {
      name: "Landlord fee",
      amount: listing.fees.landlord,
      why: listing.fees.landlord ? `Set by ${listing.company} for processing. HavenVerify caps it at $20.` : `${listing.company} doesn't charge one.`,
    },
  ]
  return (
    <Table>
      <TableBody>
        {rows.map((r) => (
          <TableRow key={r.name} className="hover:bg-transparent">
            <TableCell className={cn("align-top", compact ? "py-2.5" : "py-3.5")}>
              <p className="label">{r.name}</p>
              {!compact && <p className="mt-0.5 text-xs text-fg-3">{r.why}</p>}
            </TableCell>
            <TableCell className="py-3 text-end align-top tabular-nums">{money(r.amount, true)}</TableCell>
          </TableRow>
        ))}
      </TableBody>
      <TableFooter>
        <TableRow className="hover:bg-transparent">
          <TableCell className="label">Total if screening starts</TableCell>
          <TableCell className="text-end text-base font-semibold tabular-nums">{money(feeTotal(listing), true)}</TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  )
}

/** When the money moves, in three plain steps. */
export function FeeSchedule({ listing }: { listing: Listing }) {
  const steps = [
    { when: "When you submit", what: `We hold ${money(feeTotal(listing), true)} on your card. Nothing is charged.`, icon: Locked },
    { when: "When screening starts", what: "The hold becomes a charge, and the timeline shows who started it and when.", icon: Search },
    { when: `If nothing happens in ${listing.sla} hours`, what: "You can dispute it in one step. After 7 days with no screening the hold is released automatically.", icon: Undo },
  ]
  return (
    <ol className="flex flex-col gap-3">
      {steps.map((s, i) => (
        <li key={s.when} className="flex gap-3">
          <span aria-hidden className="inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-surface-2 text-xs font-semibold tabular-nums">
            {i + 1}
          </span>
          <div className="flex flex-col">
            <span className="label">{s.when}</span>
            <span className="text-sm text-fg-2">{s.what}</span>
          </div>
        </li>
      ))}
    </ol>
  )
}

/* == Steps: a numbered progress row for the wizards == */

export function StepProgress({ steps, current, onStep }: { steps: string[]; current: number; onStep?: (i: number) => void }) {
  return (
    <nav aria-label="Progress">
      <ol className="flex flex-col gap-1">
        {steps.map((s, i) => {
          const done = i < current
          const here = i === current
          const body = (
            <>
              <span
                aria-hidden
                className={cn(
                  "inline-flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold tabular-nums",
                  done && "bg-ink text-fg-inverse",
                  here && "bg-accent text-on-accent",
                  !done && !here && "border border-line-strong text-fg-3",
                )}
              >
                {done ? <Icon icon={Checkmark} size={12} /> : i + 1}
              </span>
              <span className={cn("text-sm", here ? "font-medium text-fg" : done ? "text-fg" : "text-fg-3")}>{s}</span>
              <span className="sr-only">{done ? ", done" : here ? ", current step" : ""}</span>
            </>
          )
          return (
            <li key={s}>
              {onStep && i <= current ? (
                <button type="button" onClick={() => onStep(i)} aria-current={here ? "step" : undefined} className={cn("flex w-full items-center gap-3 rounded-md px-2 py-2 text-start hover:bg-surface-2", here && "bg-surface-2")}>
                  {body}
                </button>
              ) : (
                <div aria-current={here ? "step" : undefined} className={cn("flex items-center gap-3 rounded-md px-2 py-2", here && "bg-surface-2")}>
                  {body}
                </div>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

/** A horizontal bar of steps with a count, for the top of a form. */
export function StepBar({ steps, current }: { steps: string[]; current: number }) {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-xs text-fg-3">
        Step {current + 1} of {steps.length} · <span className="font-medium text-fg">{steps[current]}</span>
      </p>
      <div className="flex gap-1" aria-hidden>
        {steps.map((s, i) => (
          <span key={s} className={cn("h-1.5 flex-1 rounded-full", i < current ? "bg-ink" : i === current ? "bg-accent" : "bg-surface-3")} />
        ))}
      </div>
    </div>
  )
}

/* == Small layout parts == */

export function KeyValues({ items, columns = 1 }: { items: { k: React.ReactNode; v: React.ReactNode }[]; columns?: 1 | 2 | 3 | 4 }) {
  const grid = { 1: "grid-cols-1", 2: "grid-cols-2", 3: "grid-cols-3", 4: "grid-cols-4" }[columns]
  return (
    <dl className={cn("grid gap-x-6 gap-y-3", grid)}>
      {items.map((it, i) => (
        <div key={i} className="flex min-w-0 flex-col gap-0.5">
          <dt className="text-xs text-fg-3">{it.k}</dt>
          <dd className="text-sm font-medium text-fg">{it.v}</dd>
        </div>
      ))}
    </dl>
  )
}

export function Stat({ label, value, hint, tone }: { label: string; value: React.ReactNode; hint?: React.ReactNode; tone?: "warn" | "danger" | "success" }) {
  return (
    <div className="flex flex-col gap-1 rounded-panel bg-surface p-4">
      <span className="text-xs text-fg-3">{label}</span>
      <span className="text-2xl leading-tight font-semibold tracking-tight tabular-nums">{value}</span>
      {hint && (
        <span className={cn("text-xs", tone === "warn" ? "text-warn-text" : tone === "danger" ? "text-danger-text" : tone === "success" ? "text-success-text" : "text-fg-3")}>{hint}</span>
      )}
    </div>
  )
}

export function SectionTitle({ children, action, description }: { children: React.ReactNode; action?: React.ReactNode; description?: React.ReactNode }) {
  return (
    <div className="flex items-end justify-between gap-4">
      <div className="flex flex-col gap-0.5">
        <h2 className="text-lg leading-tight font-semibold">{children}</h2>
        {description && <p className="text-sm text-fg-3">{description}</p>}
      </div>
      {action}
    </div>
  )
}

/** Where a piece of information came from: the renter, the system, or the landlord. */
export function Source({ from }: { from: "renter" | "system" | "landlord" }) {
  const meta = {
    renter: { label: "Entered by renter", icon: Edit },
    system: { label: "Verified by HavenVerify", icon: Security },
    landlord: { label: "From landlord", icon: Document },
  }[from]
  return (
    <span className="inline-flex items-center gap-1 text-xs text-fg-3">
      <Icon icon={meta.icon} size={12} />
      {meta.label}
    </span>
  )
}
