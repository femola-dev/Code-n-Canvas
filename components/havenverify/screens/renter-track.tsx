"use client"

import * as React from "react"

import { Chat, CheckmarkFilled, Document, Flag, Help, Icon, Scales, Upload } from "@/components/lime/icon"
import { Button } from "@/components/lime/ui/button"
import { Card } from "@/components/lime/ui/card"
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/lime/ui/dialog"
import { Dropzone } from "@/components/lime/ui/dropzone"
import { List, ListIcon, ListItem } from "@/components/lime/ui/list"
import { Radio, RadioGroup } from "@/components/lime/ui/radio"
import { Separator } from "@/components/lime/ui/separator"
import { cn } from "@/lib/lime/utils"

import { feeTotal, fmtShort, listing as getListing, money, renterDocuments } from "../data"
import { AreaField, SelectField } from "../forms"
import { PageHead, RenterShell } from "../shells"
import { type AppId, type DisputeType, actions, disputeLabels, useHaven } from "../store"
import { renterSummary } from "../summary"
import { FeeBadge, KeyValues, Notice, PropertyPhoto, SectionTitle, StageBadge, Stat, Suggestion, Timeline, feeMeta } from "../ui"

/* == 8. Application status dashboard == */

function AddDocDialog() {
  const [file, setFile] = React.useState<string | null>(null)
  return (
    <Dialog onOpenChange={(o) => !o && setFile(null)}>
      <DialogTrigger render={<Button icon={<Icon icon={Upload} />} />}>Add October pay stub</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add your October pay stub</DialogTitle>
          <DialogDescription>Requested by Daniel Reyes on Oct 15. It&apos;s also saved to your vault for next time.</DialogDescription>
        </DialogHeader>
        {file ? (
          <Notice tone="success" title={file}>
            Looks like a pay stub for Oct 1 to Oct 15, 2026. Filed as Pay stub.
          </Notice>
        ) : (
          <Dropzone accept="image/*,.pdf" title="Drop your pay stub" hint="JPG, PNG or PDF, up to 10 MB" onFiles={(f) => setFile(f[0]?.name ?? null)} />
        )}
        <DialogFooter>
          <DialogClose render={<Button variant="secondary" />}>Cancel</DialogClose>
          {file ? (
            <DialogClose render={<Button onClick={() => actions.addRequestedDoc()} />}>Send to Daniel</DialogClose>
          ) : (
            <Button variant="secondary" onClick={() => setFile("paystub-october.pdf")}>
              Use sample file
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export function DashboardScreen() {
  const s = useHaven()
  const [selected, setSelected] = React.useState<AppId>("linden")
  const ids: AppId[] = ["linden", "mercer", "court"]
  const app = s.apps[selected]
  const l = getListing(app.listingId)
  const dispute = s.disputes.find((d) => d.appId === selected)
  const summary = renterSummary(app, l, dispute)
  const waitingOnYou = ids.filter((id) => renterSummary(s.apps[id], getListing(id), s.disputes.find((d) => d.appId === id)).waitingOn === "you").length
  const held = ids.filter((id) => s.apps[id].fee === "authorized").reduce((n, id) => n + feeTotal(getListing(id)), 0)
  const charged = ids.filter((id) => s.apps[id].fee === "captured" || s.apps[id].fee === "disputed").reduce((n, id) => n + feeTotal(getListing(id)), 0)
  const refunded = ids.filter((id) => s.apps[id].fee === "refunded").reduce((n, id) => n + feeTotal(getListing(id)), 0)
  const canDispute = !dispute && app.events.some((e) => e.type === "sla_missed")

  return (
    <RenterShell active="Applications">
      <div className="flex flex-col gap-6 px-8 py-6">
        <PageHead title="Your applications" description="Every step from every landlord, with a time and a name." actions={<Button variant="secondary">Find more rentals</Button>} />
        <div className="grid grid-cols-4 gap-3">
          <Stat label="Active applications" value={ids.length} />
          <Stat label="Waiting on you" value={waitingOnYou} hint={waitingOnYou ? "Daniel asked for a document" : "Nothing needed from you"} tone={waitingOnYou ? "warn" : "success"} />
          <Stat label="Held, not charged" value={money(held, true)} hint="Charged only when screening starts" />
          <Stat label="Charged" value={money(charged, true)} hint={refunded ? `${money(refunded, true)} refunded` : ids.some((id) => s.apps[id].fee === "disputed") ? "Includes $55 under dispute" : undefined} tone={refunded ? "success" : undefined} />
        </div>

        <div className="grid grid-cols-[360px_1fr] gap-6">
          <div className="flex flex-col gap-2" role="list" aria-label="Applications">
            {ids.map((id) => {
              const a = s.apps[id]
              const li = getListing(id)
              const sum = renterSummary(a, li, s.disputes.find((d) => d.appId === id))
              const here = id === selected
              return (
                <div role="listitem" key={id}>
                  <button
                    type="button"
                    aria-pressed={here}
                    onClick={() => setSelected(id)}
                    className={cn("flex w-full gap-3 rounded-panel border p-3 text-start", here ? "border-accent-line bg-accent-wash" : "border-line hover:bg-surface")}
                  >
                    <PropertyPhoto seed={li.seed} className="h-16 w-20 shrink-0" />
                    <span className="flex min-w-0 flex-1 flex-col gap-1">
                      <span className="truncate text-sm font-medium">
                        {li.address}, {li.unit}
                      </span>
                      <span className="truncate text-xs text-fg-3">{sum.title}</span>
                      <span className="flex flex-wrap gap-1.5">
                        <StageBadge stage={a.stage} />
                        <FeeBadge state={a.fee} />
                      </span>
                    </span>
                  </button>
                </div>
              )
            })}
            <Separator className="my-3" />
            <p className="px-1 text-xs font-medium text-fg-3">Help and disputes</p>
            <List>
              <ListItem leading={<ListIcon icon={Scales} />} title="Dispute a fee" description="Charged with no screening, or no reply" href="#renter-dispute" />
              <ListItem leading={<ListIcon icon={Flag} />} title="Report a listing" description="Fake, inaccurate or duplicated" href="#renter-report" />
              <ListItem leading={<ListIcon icon={Help} />} title="Talk to a person" description="Replies in about 2 hours" href="#renter-support" />
            </List>
          </div>

          <div className="flex min-w-0 flex-col gap-5">
            <Notice
              tone={summary.tone}
              title={summary.title}
              action={
                <>
                  {selected === "linden" && app.stage === "awaiting_docs" && <AddDocDialog />}
                  {canDispute && <DisputeDialog appId={selected} />}
                  <Button variant="secondary" icon={<Icon icon={Chat} />}>
                    Message {l.landlord.split(" ")[0]}
                  </Button>
                </>
              }
            >
              <p>{summary.body}</p>
              <p className="mt-1 font-medium text-fg">Next: {summary.next}</p>
            </Notice>

            <div className="grid grid-cols-[1fr_300px] gap-6">
              <Card variant="outline" className="gap-4">
                <SectionTitle description={`${l.company} · application A-${selected === "linden" ? "31877" : selected === "mercer" ? "30412" : "30988"}`}>
                  {l.address}, {l.unit}
                </SectionTitle>
                <Timeline events={app.events} filterable />
              </Card>
              <div className="flex flex-col gap-4">
                <Card className="gap-3">
                  <div className="flex items-center justify-between">
                    <p className="label">Fee</p>
                    <FeeBadge state={app.fee} />
                  </div>
                  <p className="text-2xl font-semibold tabular-nums">{money(dispute?.amount ?? feeTotal(l), true)}</p>
                  <p className="text-sm text-fg-2">{feeMeta[app.fee].explain}</p>
                  <KeyValues
                    columns={2}
                    items={[
                      { k: "Screening", v: money(l.fees.screening, true) },
                      { k: "Platform", v: money(l.fees.platform, true) },
                      { k: "Landlord", v: money(l.fees.landlord, true) },
                      { k: "Card", v: "Visa 4417" },
                    ]}
                  />
                </Card>
                <Card className="gap-3">
                  <div className="flex items-center justify-between">
                    <p className="label">Documents shared</p>
                    <span className="text-xs text-fg-3">Reusable</span>
                  </div>
                  <ul className="flex flex-col gap-2">
                    {renterDocuments.map((d) => {
                      const done = d.status !== "requested" || (selected === "linden" && app.events.some((e) => e.type === "docs_added"))
                      return (
                        <li key={d.name} className="flex items-center gap-2 text-sm">
                          <Icon icon={done ? CheckmarkFilled : Document} className={done ? "text-success-text" : "text-warn-text"} />
                          <span className="flex-1 truncate">{d.status === "requested" && done ? "paystub-october.pdf" : d.name}</span>
                          {!done && <span className="text-xs font-medium text-warn-text">Requested</span>}
                        </li>
                      )
                    })}
                  </ul>
                  <p className="text-xs text-fg-3">Shared with 3 landlords. Access ends when each one decides.</p>
                </Card>
              </div>
            </div>
          </div>
        </div>
      </div>
    </RenterShell>
  )
}

/* == 9. Dispute initiation == */

const disputeTypes: { value: DisputeType; hint: string }[] = [
  { value: "no_response", hint: "The landlord didn't open or answer within their stated time" },
  { value: "no_screening", hint: "You were charged, but no screening result ever arrived" },
  { value: "inaccurate_listing", hint: "Rent, fees, photos or availability weren't true" },
  { value: "fake_listing", hint: "The place doesn't exist, or isn't theirs to rent" },
]

function DisputeForm({ appId, onDone, inDialog }: { appId: AppId; onDone?: (id: string) => void; inDialog?: boolean }) {
  const [app, setApp] = React.useState<AppId>(appId)
  const [type, setType] = React.useState<DisputeType>("no_response")
  const [reason, setReason] = React.useState("")
  const [tried, setTried] = React.useState(false)
  const s = useHaven()
  const l = getListing(app)
  const error = tried && reason.trim().length < 20 ? "Add a sentence or two about what happened, at least 20 characters. The timeline is attached for you." : undefined

  function submit() {
    setTried(true)
    if (reason.trim().length < 20) return
    const charged = s.apps[app].fee === "captured" || s.apps[app].fee === "disputed"
    const id = actions.openDispute(app, type, reason.trim(), charged ? feeTotal(l) : 0)
    onDone?.(id)
  }

  return (
    <div className="flex flex-col gap-5">
      <SelectField
        label="Which application"
        value={app}
        onValueChange={(v) => setApp(v as AppId)}
        options={[
          { value: "court", label: "310 Court St, Apt 6A · applied Oct 9" },
          { value: "linden", label: "418 Linden Ave, Unit 3B · applied Oct 14" },
          { value: "mercer", label: "77 Mercer St, Studio 4F · applied Oct 2" },
        ]}
      />
      {app === "court" && (
        <Suggestion>
          <div className="flex items-center justify-between gap-4">
            <span>From your timeline: Court Street Homes never opened this application within 72 hours. &ldquo;No response after the stated time&rdquo; fits best.</span>
            <Button size="sm" variant="secondary" onClick={() => { setType("no_response"); setReason("I applied on Oct 9. The landlord hasn't opened my application or answered my message in 11 days, past their 72-hour response time.") }}>
              Use this
            </Button>
          </div>
        </Suggestion>
      )}
      <fieldset className="flex flex-col gap-3">
        <legend className="label mb-3">What went wrong</legend>
        <RadioGroup value={type} onValueChange={(v) => setType(v as DisputeType)}>
          {disputeTypes.map((d) => (
            <label key={d.value} className={cn("flex items-start gap-3 rounded-panel border p-3", type === d.value ? "border-accent-line bg-accent-wash" : "border-line")}>
              <Radio value={d.value} className="mt-0.5" />
              <span className="flex flex-col">
                <span className="label">{disputeLabels[d.value]}</span>
                <span className="text-xs text-fg-3">{d.hint}</span>
              </span>
            </label>
          ))}
        </RadioGroup>
      </fieldset>
      <AreaField label="What happened" value={reason} onChange={(e) => setReason(e.currentTarget.value)} error={error} hint="Plain words are fine. Don't include card or bank numbers." />
      <div className="flex flex-col gap-2 rounded-panel bg-surface p-4 text-sm">
        <p className="label">We attach this for you</p>
        <p className="text-fg-2">
          Your timeline ({s.apps[app].events.filter((e) => !e.internal).length} events), the payment record, and every message with {l.company}.
        </p>
      </div>
      {!inDialog && (
        <div className="flex justify-end gap-2">
          <Button variant="secondary">Cancel</Button>
          <Button onClick={submit}>Open dispute</Button>
        </div>
      )}
      {inDialog && (
        <DialogFooter>
          <DialogClose render={<Button variant="secondary" />}>Cancel</DialogClose>
          <Button onClick={submit}>Open dispute</Button>
        </DialogFooter>
      )}
    </div>
  )
}

function DisputeDialog({ appId }: { appId: AppId }) {
  const [open, setOpen] = React.useState(false)
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button icon={<Icon icon={Scales} />} />}>Open a dispute</DialogTrigger>
      <DialogContent size="lg">
        <DialogHeader>
          <DialogTitle>Open a dispute</DialogTitle>
          <DialogDescription>A person on the HavenVerify trust team reviews it within 1 business day.</DialogDescription>
        </DialogHeader>
        <DisputeForm appId={appId} inDialog onDone={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  )
}

export function DisputeScreen() {
  const s = useHaven()
  const existing = s.disputes.find((d) => d.appId === "court")
  return (
    <RenterShell active="Support">
      <div className="grid grid-cols-[1fr_380px] gap-10 px-8 py-6">
        <div className="flex flex-col gap-6">
          <PageHead back="Support" title="Open a dispute" description="For a fee or a listing problem. You don't need to have been charged." />
          {existing ? (
            <Card variant="outline" className="items-start gap-4 p-6">
              <span aria-hidden className="inline-flex size-12 items-center justify-center rounded-full bg-success-tint text-success-text">
                <Icon icon={CheckmarkFilled} size={24} />
              </span>
              <div className="flex flex-col gap-1">
                <h2 className="title-overlay">Dispute {existing.id} is open</h2>
                <p className="text-sm text-fg-2">
                  Opened {fmtShort(existing.opened)} · {disputeLabels[existing.type]} · 310 Court St
                </p>
              </div>
              <p className="text-sm text-fg-2">Court Street Homes has 48 hours to respond. A reviewer decides by Oct 21 at the latest, and every step shows on the application&apos;s timeline.</p>
              <Button variant="secondary">See it in Applications</Button>
            </Card>
          ) : (
            <Card variant="outline" className="p-6">
              <DisputeForm appId="court" />
            </Card>
          )}
        </div>
        <aside className="flex flex-col gap-4 pt-16">
          <p className="label">What happens next</p>
          <ol className="flex flex-col gap-4 text-sm">
            {[
              ["Within minutes", "The landlord is told and has 48 hours to reply with notes or documents."],
              ["Within 1 business day", "A person reviews the timeline, the payment and both sides. Nothing is decided by a machine."],
              ["Decision", "Dismissed, resolved for you or the landlord, refund issued, or listing suspended, with the reason written down."],
            ].map(([when, what], i) => (
              <li key={when} className="flex gap-3">
                <span aria-hidden className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-surface-2 text-xs font-semibold">
                  {i + 1}
                </span>
                <span className="flex flex-col">
                  <span className="font-medium">{when}</span>
                  <span className="text-fg-2">{what}</span>
                </span>
              </li>
            ))}
          </ol>
          <Notice tone="neutral" title="Your fee is frozen while we review">
            If it&apos;s held, it isn&apos;t charged. If it was charged, it can&apos;t be paid out to the landlord until there&apos;s a decision.
          </Notice>
        </aside>
      </div>
    </RenterShell>
  )
}
