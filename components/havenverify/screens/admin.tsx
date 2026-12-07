"use client"

import * as React from "react"

import { CheckmarkFilled, Document, Download, Icon, Image, Receipt, Search } from "@/components/lime/icon"
import { Avatar } from "@/components/lime/ui/avatar"
import { Badge } from "@/components/lime/ui/badge"
import { Button } from "@/components/lime/ui/button"
import { Card } from "@/components/lime/ui/card"
import { List, ListIcon, ListItem } from "@/components/lime/ui/list"
import { Radio, RadioGroup } from "@/components/lime/ui/radio"
import { Segmented, SegmentedItem } from "@/components/lime/ui/segmented"
import { Separator } from "@/components/lime/ui/separator"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/lime/ui/table"
import { cn } from "@/lib/lime/utils"

import { type Role, daysBetween, flagCases, fmtShort, fmtStamp, listing as getListing, money } from "../data"
import { AreaField, FilterSelect } from "../forms"
import { OpsShell } from "../shells"
import { type AppId, type DisputeOutcome, type FlagOutcome, actions, disputeLabels, flagOutcomeLabels, outcomeLabels, useHaven } from "../store"
import { FeeBadge, KeyValues, Notice, PropertyPhoto, SectionTitle, StageBadge, Suggestion, Timeline, VerificationBadge, roleLabel } from "../ui"

const priorityBadge = { high: "danger", medium: "warn", low: "neutral" } as const
const flagStatus = { open: "Open", in_review: "In review", waiting: "Waiting on landlord", resolved: "Resolved" }

/* == 17. Flagged listing queue, with the review beside it == */

export function FlagQueueScreen() {
  const { harbor } = useHaven()
  const [outcome, setOutcome] = React.useState<FlagOutcome>("suspend")
  const [note, setNote] = React.useState("")
  const [tried, setTried] = React.useState(false)
  const l = getListing("harbor")
  const resolved = harbor.status !== "live"
  const rows = flagCases.map((f) => (f.id === "F-2207" ? { ...f, reports: harbor.reports, status: resolved ? ("resolved" as const) : f.status } : f))
  const error = tried && note.trim().length < 10 ? "Write the reason in a sentence. It's sent to the landlord and kept in the audit log." : undefined

  return (
    <OpsShell role="admin" active="Flagged listings" title="Flagged listings" description="Reported by renters or raised by risk checks. Oldest high priority first.">
      <div className="grid grid-cols-[1fr_520px] gap-6">
        <div className="flex flex-col gap-3">
          <div className="flex gap-2">
            <FilterSelect label="Status" defaultValue="open" options={[{ value: "open", label: "Open and in review" }, { value: "all", label: "All" }]} />
            <FilterSelect label="Reason" defaultValue="all" options={[{ value: "all", label: "Any reason" }, { value: "scam", label: "Scam suspicion" }, { value: "price", label: "Inaccurate price" }]} />
          </div>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead scope="col">Listing</TableHead>
                <TableHead scope="col">Reason</TableHead>
                <TableHead scope="col">Priority</TableHead>
                <TableHead scope="col" className="text-end">
                  Reports
                </TableHead>
                <TableHead scope="col">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((f) => (
                <TableRow key={f.id} data-state={f.id === "F-2207" ? "selected" : undefined}>
                  <TableCell>
                    <span className="flex flex-col">
                      <span className="font-medium">{f.title}</span>
                      <span className="text-xs text-fg-3">
                        {f.id} · {fmtShort(f.opened)} · {f.signals.join(", ")}
                      </span>
                    </span>
                  </TableCell>
                  <TableCell>{f.reason}</TableCell>
                  <TableCell>
                    <Badge variant={priorityBadge[f.priority]}>{f.priority === "high" ? "High" : f.priority === "medium" ? "Medium" : "Low"}</Badge>
                  </TableCell>
                  <TableCell className="text-end tabular-nums">{f.reports}</TableCell>
                  <TableCell className="text-fg-2">{flagStatus[f.status]}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        <Card variant="outline" className="gap-5">
          <div className="flex items-start gap-4">
            <PropertyPhoto seed={l.seed} className="h-20 w-28 shrink-0" />
            <div className="flex min-w-0 flex-col gap-1">
              <p className="text-xs text-fg-3">F-2207 · Scam suspicion · {harbor.reports} reports</p>
              <p className="label">
                {l.address}, {l.unit}
              </p>
              <p className="text-sm text-fg-3">
                {money(l.rent)}/mo · {l.source}
              </p>
              <div className="flex gap-1.5">
                <VerificationBadge state={l.verification} />
                {harbor.status === "suspended" && <Badge variant="danger">Suspended</Badge>}
                {harbor.status === "warning" && <Badge variant="warn">Warning shown</Badge>}
              </div>
            </div>
          </div>
          <Suggestion>
            <ul className="flex list-disc flex-col gap-1 ps-4">
              {l.cautions!.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </Suggestion>
          <div className="flex flex-col gap-3">
            <SectionTitle description="Reports, checks and decisions">Event log</SectionTitle>
            <Timeline events={harbor.events} showInternal dense />
          </div>
          <Separator />
          {resolved ? (
            <Notice tone="success" title={`Decision recorded: ${flagOutcomeLabels[outcomeFor(harbor.status)]}`}>
              The landlord and the {harbor.reports} reporters were notified. Renters who saved it see the change.
            </Notice>
          ) : (
            <div className="flex flex-col gap-4">
              <p className="label">Outcome</p>
              <RadioGroup value={outcome} onValueChange={(v) => setOutcome(v as FlagOutcome)} className="grid grid-cols-2 gap-2">
                {(["clear", "warning", "suspend", "request_info"] as FlagOutcome[]).map((o) => (
                  <label key={o} className={cn("flex items-center gap-2 rounded-panel border p-3 text-sm", outcome === o ? "border-accent-line bg-accent-wash" : "border-line")}>
                    <Radio value={o} />
                    {flagOutcomeLabels[o]}
                  </label>
                ))}
              </RadioGroup>
              <AreaField label="Reason" value={note} onChange={(e) => setNote(e.currentTarget.value)} error={error} hint="Sent to the landlord. Reporters get a short version." />
              <div className="flex justify-end gap-2">
                <Button variant="secondary" onClick={() => setNote("Photos match a Queens listing from 2024 and the contact asked reporters for Zelle deposits.")}>
                  Draft from evidence
                </Button>
                <Button
                  variant={outcome === "suspend" ? "destructive" : "primary"}
                  onClick={() => {
                    setTried(true)
                    if (note.trim().length >= 10) actions.resolveFlag(outcome, note.trim())
                  }}
                >
                  Record decision
                </Button>
              </div>
            </div>
          )}
        </Card>
      </div>
    </OpsShell>
  )
}

const outcomeFor = (s: "live" | "warning" | "suspended" | "cleared" | "info_requested"): FlagOutcome =>
  s === "warning" ? "warning" : s === "suspended" ? "suspend" : s === "info_requested" ? "request_info" : "clear"

/* == 18. Fee dispute review == */

export function DisputeReviewScreen() {
  const s = useHaven()
  const open = s.disputes
  const [selectedId, setSelectedId] = React.useState("D-1042")
  const d = open.find((x) => x.id === selectedId) ?? open[0]
  const app = s.apps[d.appId]
  const l = getListing(app.listingId)
  const [outcome, setOutcome] = React.useState<DisputeOutcome>("refund_issued")
  const [note, setNote] = React.useState("")
  const outcomes: DisputeOutcome[] = ["refund_issued", "renter_favor", "landlord_favor", "dismissed", "listing_suspended"]
  const evidence =
    d.appId === "mercer"
      ? [
          { icon: Receipt, t: "Payment record", d: "$55.00 captured Oct 3, 8:02 AM · Visa 4417" },
          { icon: Search, t: "ClearCheck lookup", d: "No request found for Maya Chen, Sep 1 to Oct 20" },
          { icon: Image, t: "Messages to Northgate", d: "2 sent, Oct 7 and Oct 11 · 0 replies" },
          { icon: Document, t: "Northgate response", d: "None. Reply was due Oct 20, 9:10 AM" },
        ]
      : [
          { icon: Receipt, t: "Payment record", d: "$38.00 held Oct 9, released Oct 16" },
          { icon: Document, t: "Landlord activity", d: "Application never opened" },
        ]

  return (
    <OpsShell role="admin" active="Fee disputes" title={`${d.id} · ${disputeLabels[d.type]}`} description={`Opened ${fmtStamp(d.opened)} by Maya Chen · ${daysBetween(d.opened)} days ago`} back="Fee disputes">
      <div className="grid grid-cols-[260px_1fr_400px] gap-6">
        <nav aria-label="Dispute queue" className="flex flex-col gap-2">
          <p className="px-1 text-xs font-medium text-fg-3">Queue</p>
          {open.map((x) => (
            <button
              key={x.id}
              type="button"
              aria-pressed={x.id === d.id}
              onClick={() => setSelectedId(x.id)}
              className={cn("flex flex-col gap-1 rounded-panel border p-3 text-start", x.id === d.id ? "border-accent-line bg-accent-wash" : "border-line hover:bg-surface")}
            >
              <span className="flex items-center justify-between text-sm font-medium">
                {x.id}
                <Badge variant={x.status === "resolved" ? "success" : "warn"}>{x.status === "resolved" ? "Resolved" : "Open"}</Badge>
              </span>
              <span className="text-xs text-fg-3">{disputeLabels[x.type]}</span>
              <span className="text-xs text-fg-3">
                {getListing(s.apps[x.appId].listingId).address} · {money(x.amount, true)}
              </span>
            </button>
          ))}
          {[
            ["D-1039", "No response after the stated time", "Waiting on landlord"],
            ["D-1031", "Listing data is inaccurate", "Resolved"],
          ].map(([id, t, st]) => (
            <div key={id} className="flex flex-col gap-1 rounded-panel border border-line p-3 opacity-70">
              <span className="text-sm font-medium">{id}</span>
              <span className="text-xs text-fg-3">{t}</span>
              <span className="text-xs text-fg-3">{st}</span>
            </div>
          ))}
        </nav>

        <div className="flex min-w-0 flex-col gap-5">
          <Card variant="outline" className="gap-4">
            <SectionTitle>Issue</SectionTitle>
            <p className="rounded-md bg-surface px-3 py-2 text-sm text-fg-2">&ldquo;{d.reason}&rdquo;</p>
            <KeyValues
              columns={4}
              items={[
                { k: "Amount", v: money(d.amount, true) },
                { k: "Fee state", v: <FeeBadge state={app.fee} /> },
                { k: "Application", v: <StageBadge stage={app.stage} /> },
                { k: "Response time", v: `${l.sla} h, missed` },
              ]}
            />
          </Card>
          <Card variant="outline" className="gap-4">
            <SectionTitle>Linked people and listing</SectionTitle>
            <List>
              <ListItem leading={<Avatar name="Maya Chen" />} title="Maya Chen · renter" description="3 applications · no past disputes" />
              <ListItem leading={<Avatar name={l.company} />} title={`${l.company} · ${l.landlord}`} description="2 other open disputes" trailing={<Badge variant="warn">Watch</Badge>} />
              <ListItem
                leading={<PropertyPhoto seed={l.seed} className="size-10 shrink-0" />}
                title={`${l.address}, ${l.unit}`}
                description={`${money(l.rent)}/mo · ${l.applicants} applications · fee ${money(l.fees.platform + l.fees.screening + l.fees.landlord)}`}
                trailing={<VerificationBadge state={l.verification} />}
              />
            </List>
          </Card>
          <Card variant="outline" className="gap-4">
            <SectionTitle description="Includes internal notes">Timeline and event log</SectionTitle>
            <Timeline events={app.events} showInternal filterable dense />
          </Card>
        </div>

        <aside className="flex flex-col gap-4">
          <Card className="gap-3">
            <p className="label">Evidence</p>
            <List variant="grouped" className="bg-page">
              {evidence.map((e) => (
                <ListItem key={e.t} leading={<ListIcon icon={e.icon} />} title={e.t} description={e.d} />
              ))}
            </List>
          </Card>
          {d.appId === "mercer" && (
            <Suggestion>
              ClearCheck has no request for this applicant, so screening was marked started but never ran. Policy 4.2: a fee charged with no screening result within 72 hours is refunded in full. Suggested outcome: <span className="font-medium">Refund issued</span>.
            </Suggestion>
          )}
          {d.status === "resolved" ? (
            <Notice tone="success" icon={CheckmarkFilled} title={`${outcomeLabels[d.outcome!]} · ${fmtStamp(d.resolvedAt!)}`}>
              {d.resolutionNote} Maya and {l.company} were notified, and the decision is on both timelines.
            </Notice>
          ) : (
            <Card variant="outline" className="gap-4">
              <p className="label">Resolution</p>
              <RadioGroup value={outcome} onValueChange={(v) => setOutcome(v as DisputeOutcome)} className="gap-2">
                {outcomes.map((o) => (
                  <label key={o} className="flex items-center gap-3 text-sm">
                    <Radio value={o} />
                    {outcomeLabels[o]}
                  </label>
                ))}
              </RadioGroup>
              <AreaField label="Decision note" value={note} onChange={(e) => setNote(e.currentTarget.value)} placeholder="Sent to both sides" />
              <Button
                variant="secondary"
                size="sm"
                className="self-start"
                onClick={() => setNote("ClearCheck has no record of a screening request, and Northgate didn't reply by the deadline.")}
              >
                Draft from evidence
              </Button>
              <Button onClick={() => actions.resolveDispute(d.id, outcome, note.trim())} disabled={note.trim().length < 10}>
                {outcome === "refund_issued" ? `Issue ${money(d.amount, true)} refund` : "Record decision"}
              </Button>
            </Card>
          )}
          <Card className="gap-2">
            <p className="label">Internal notes</p>
            {app.events
              .filter((e) => e.internal)
              .map((e) => (
                <p key={e.id} className="text-sm text-fg-2">
                  <span className="text-xs text-fg-3">{fmtShort(e.at)} · {e.actor}: </span>
                  {e.note}
                </p>
              ))}
          </Card>
        </aside>
      </div>
    </OpsShell>
  )
}

/* == 19. Timeline audit detail == */

export function AuditScreen() {
  const s = useHaven()
  const [appId, setAppId] = React.useState<AppId>("linden")
  const [role, setRole] = React.useState<"all" | Role>("all")
  const app = s.apps[appId]
  const l = getListing(app.listingId)
  const rows = app.events.filter((e) => role === "all" || e.role === role)
  return (
    <OpsShell
      role="admin"
      active="Screening audit log"
      title="Audit log"
      description="Every event on an application, exactly as stored. Times are Eastern."
      actions={
        <Button variant="secondary" icon={<Icon icon={Download} />}>
          Export CSV
        </Button>
      }
    >
      <div className="flex flex-col gap-5">
        <div className="flex flex-wrap items-center gap-3">
          <FilterSelect
            label="Application"
            defaultValue={appId}
            onValueChange={(v) => setAppId(v as AppId)}
            options={[
              { value: "linden", label: "A-31877 · Maya Chen → 418 Linden Ave" },
              { value: "mercer", label: "A-30412 · Maya Chen → 77 Mercer St" },
              { value: "court", label: "A-30988 · Maya Chen → 310 Court St" },
            ]}
          />
          <Segmented size="sm" aria-label="Actor" value={role} onValueChange={(v) => setRole(v as "all" | Role)}>
            <SegmentedItem value="all">All</SegmentedItem>
            <SegmentedItem value="renter">Renter</SegmentedItem>
            <SegmentedItem value="landlord">Landlord</SegmentedItem>
            <SegmentedItem value="system">System</SegmentedItem>
            <SegmentedItem value="admin">HavenVerify</SegmentedItem>
          </Segmented>
          <span className="ms-auto flex items-center gap-2 text-sm text-fg-2">
            <StageBadge stage={app.stage} />
            <FeeBadge state={app.fee} />
            {l.company}
          </span>
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead scope="col">Time</TableHead>
              <TableHead scope="col">Event</TableHead>
              <TableHead scope="col">Actor</TableHead>
              <TableHead scope="col">Visible to</TableHead>
              <TableHead scope="col">Details</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((e) => (
              <TableRow key={e.id}>
                <TableCell className="whitespace-nowrap text-fg-2 tabular-nums">{fmtStamp(e.at)}</TableCell>
                <TableCell className="font-mono text-xs whitespace-nowrap">{e.type}</TableCell>
                <TableCell className="whitespace-nowrap">
                  <span className="flex flex-col">
                    <span>{e.actor}</span>
                    <span className="text-xs text-fg-3">{roleLabel[e.role]}</span>
                  </span>
                </TableCell>
                <TableCell>{e.internal ? <Badge variant="outline">Admins</Badge> : <Badge>Renter and landlord</Badge>}</TableCell>
                <TableCell className="max-w-md text-fg-2">{e.note ?? "—"}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <p className="text-xs text-fg-3">
          {rows.length} of {app.events.length} events. Events can&apos;t be edited or deleted; a correction is a new event that points at the old one.
        </p>
      </div>
    </OpsShell>
  )
}
