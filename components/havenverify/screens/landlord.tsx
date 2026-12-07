"use client"

import * as React from "react"

import {
  Add,
  Building,
  Checkmark,
  CheckmarkFilled,
  CircleDash,
  Document,
  Edit,
  Email,
  Icon,
  Information,
  Locked,
  Phone,
  Policy,
  Search,
  Security,
  View,
  WarningFilled,
} from "@/components/lime/icon"
import {
  AlertDialog,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/lime/ui/alert-dialog"
import { Avatar } from "@/components/lime/ui/avatar"
import { Badge } from "@/components/lime/ui/badge"
import { Button } from "@/components/lime/ui/button"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/lime/ui/card"
import { Checkbox } from "@/components/lime/ui/checkbox"
import { Chip } from "@/components/lime/ui/chip"
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/lime/ui/dialog"
import { DropdownMenuItem, DropdownMenuSeparator } from "@/components/lime/ui/dropdown-menu"
import { Dropzone } from "@/components/lime/ui/dropzone"
import { Input } from "@/components/lime/ui/input"
import { List, ListIcon, ListItem } from "@/components/lime/ui/list"
import { ListItemMenu } from "@/components/lime/ui/list-item-menu"
import { Progress } from "@/components/lime/ui/progress"
import { Radio, RadioGroup } from "@/components/lime/ui/radio"
import { ScrollArea } from "@/components/lime/ui/scroll-area"
import { Segmented, SegmentedItem } from "@/components/lime/ui/segmented"
import { Separator } from "@/components/lime/ui/separator"
import { Switch } from "@/components/lime/ui/switch"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/lime/ui/table"
import { Textarea } from "@/components/lime/ui/textarea"
import { useToast } from "@/components/lime/ui/toast"
import { cn } from "@/lib/lime/utils"

import { type Applicant, type Stage, applicants, fmtDate, fmtShort, fmtStamp, listing as getListing, money } from "../data"
import { AreaField, FilterSelect, SelectField, TextField } from "../forms"
import { OpsShell } from "../shells"
import { actions, useHaven } from "../store"
import { landlordSummary } from "../summary"
import { FeeBadge, FeeBreakdown, KeyValues, Notice, PropertyPhoto, SectionTitle, Source, StageBadge, Stat, StepProgress, Suggestion, Timeline, VerificationBadge, stageMeta } from "../ui"

const linden = getListing("linden")
const incomeBand = (n: number) => `$${Math.floor(n / 1000)}k–$${Math.floor(n / 1000) + 1}k/mo`

/** Maya's row comes from the shared store, so the pipeline moves when her application does. */
function useApplicants(): Applicant[] {
  const { apps } = useHaven()
  const maya = apps.linden
  const docsIn = maya.events.some((e) => e.type === "docs_added")
  return applicants.map((a) => (a.id === "maya" ? { ...a, stage: maya.stage, fee: maya.fee, docs: [docsIn ? 6 : 5, 6] } : a))
}

/* == 10. Onboarding == */

export function OnboardingScreen() {
  const [code, setCode] = React.useState("")
  const [phoneDone, setPhoneDone] = React.useState(false)
  const steps = [
    { title: "Verify your email", body: "daniel@reyesrentals.example.com", done: true },
    { title: "Verify your phone", body: "We text a 6-digit code to (718) 555-0199", done: phoneDone, current: !phoneDone },
    { title: "Add your first property", body: "Address, units and photos. Takes about 6 minutes.", done: false, current: phoneDone },
    { title: "Choose screening defaults", body: "Provider, your fee, and your response time.", done: false },
  ]
  const done = steps.filter((s) => s.done).length
  return (
    <OpsShell role="landlord" active="Dashboard" title="Welcome, Daniel" description="Four steps to a listing renters can trust. Verified landlords get 2.3× more completed applications.">
      <div className="grid grid-cols-[1fr_360px] gap-8">
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-4">
            <Progress value={done} max={4} label="Setup progress" valueText={`${done} of 4 steps done`} className="flex-1" />
            <span className="text-sm text-fg-2 tabular-nums">{done} of 4 done</span>
          </div>
          <ol className="flex flex-col gap-3">
            {steps.map((s, i) => (
              <li key={s.title}>
                <Card variant={s.current ? "outline" : "surface"} className={cn("gap-4", s.current && "border-accent-line")}>
                  <div className="flex items-start gap-4">
                    <span aria-hidden className={cn("inline-flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold", s.done ? "bg-success-tint text-success-text" : s.current ? "bg-accent text-on-accent" : "bg-surface-2 text-fg-3")}>
                      {s.done ? <Icon icon={Checkmark} /> : i + 1}
                    </span>
                    <div className="flex flex-1 flex-col gap-0.5">
                      <p className="label">
                        {s.title}
                        <span className="sr-only">{s.done ? ", done" : s.current ? ", current" : ", to do"}</span>
                      </p>
                      <p className="text-sm text-fg-3">{s.body}</p>
                    </div>
                    {s.done && <Badge variant="success">Done</Badge>}
                  </div>
                  {s.current && i === 1 && (
                    <div className="flex items-end gap-3 ps-12">
                      <TextField label="6-digit code" value={code} onChange={(e) => setCode(e.currentTarget.value.replace(/\D/g, "").slice(0, 6))} inputMode="numeric" autoComplete="one-time-code" className="w-48" hint="Sent 1 minute ago" />
                      <Button disabled={code.length !== 6} onClick={() => setPhoneDone(true)}>
                        Verify phone
                      </Button>
                      <Button variant="ghost">Resend code</Button>
                    </div>
                  )}
                  {s.current && i === 2 && (
                    <div className="flex gap-2 ps-12">
                      <Button icon={<Icon icon={Add} />}>Add a property</Button>
                      <Button variant="secondary">Import from a spreadsheet</Button>
                    </div>
                  )}
                </Card>
              </li>
            ))}
          </ol>
        </div>
        <aside className="flex flex-col gap-4">
          <Card variant="outline" className="gap-3">
            <p className="label">What renters will see</p>
            <div className="flex items-center gap-3 rounded-panel bg-surface p-3">
              <Avatar name="Daniel Reyes" />
              <div className="flex flex-col">
                <span className="text-sm font-medium">Daniel Reyes · Reyes Rentals</span>
                <span className="inline-flex items-center gap-1 text-xs text-fg-3">
                  <Icon icon={phoneDone ? CheckmarkFilled : CircleDash} size={12} className={phoneDone ? "text-success-text" : ""} />
                  {phoneDone ? "Email and phone verified" : "Email verified, phone pending"}
                </span>
              </div>
            </div>
            <p className="text-sm text-fg-2">Your listings start at Data checked. Upload a deed or tax bill to reach Document verified.</p>
            <div className="flex gap-2">
              <VerificationBadge state="data" />
              <VerificationBadge state="document" />
            </div>
          </Card>
          <Card className="gap-3">
            <p className="label">Why we verify you</p>
            <ul className="flex flex-col gap-2 text-sm text-fg-2">
              <li className="flex gap-2">
                <Icon icon={Security} className="mt-0.5 shrink-0" />
                Scammers can&apos;t post as you, or copy your units.
              </li>
              <li className="flex gap-2">
                <Icon icon={Locked} className="mt-0.5 shrink-0" />
                Your phone is never shown. Renters message you in HavenVerify.
              </li>
              <li className="flex gap-2">
                <Icon icon={Document} className="mt-0.5 shrink-0" />
                Every screening you run is logged, which protects you in a dispute.
              </li>
            </ul>
          </Card>
        </aside>
      </div>
    </OpsShell>
  )
}

/* == 11. Listing creation wizard == */

const WIZARD = ["Property basics", "Listing details", "Photos and media", "Verification documents", "Screening preferences", "Review and publish"]

export function ListingWizardScreen() {
  const [step, setStep] = React.useState(5)
  const [address, setAddress] = React.useState("15 Garfield Pl")
  const [rent, setRent] = React.useState("2875")
  const [photos, setPhotos] = React.useState(4)
  const [proof, setProof] = React.useState<string | null>(null)
  const [fee, setFee] = React.useState("0")
  const [published, setPublished] = React.useState(false)
  const toast = useToast()
  const feeNum = Number(fee)
  const checks = [
    { label: "Address is a real, rentable unit", ok: address.trim().length > 5, step: 0 },
    { label: "Rent and deposit entered", ok: Number(rent) > 0, step: 1 },
    { label: "At least 5 photos", ok: photos >= 5, step: 2, fix: `${photos} of 5 added` },
    { label: "Contact verified", ok: true, step: 0 },
    { label: "No duplicate listing found", ok: true, step: 0 },
    { label: "Landlord fee is $20 or less", ok: feeNum <= 20, step: 4 },
  ]
  const blocking = checks.filter((c) => !c.ok)
  const level = blocking.length ? "unverified" : proof ? "document" : "data"

  return (
    <OpsShell
      role="landlord"
      active="Listings"
      back="Listings"
      title="New listing"
      description="Drafts save as you go. Nothing is public until you publish."
      actions={
        <>
          <Button variant="ghost" onClick={() => toast.show({ title: "Draft saved at 10:06 AM" })}>
            Save draft
          </Button>
          <Button variant="secondary" icon={<Icon icon={View} />}>
            Preview listing
          </Button>
        </>
      }
    >
      <div className="grid grid-cols-[240px_1fr_320px] gap-8">
        <StepProgress steps={WIZARD} current={step} onStep={setStep} />
        <Card variant="outline" className="gap-6 p-6">
          {step === 0 && (
            <>
              <h2 className="title-overlay">Property basics</h2>
              <div className="grid grid-cols-2 gap-4">
                <TextField label="Street address" value={address} onChange={(e) => setAddress(e.currentTarget.value)} error={address.trim().length > 5 ? undefined : "Enter the street address, such as 15 Garfield Pl."} className="col-span-2" />
                <TextField label="Unit" defaultValue="Garden" />
                <SelectField label="Property type" defaultValue="apt" options={[{ value: "apt", label: "Apartment" }, { value: "house", label: "House" }, { value: "town", label: "Townhouse floor" }]} />
                <SelectField label="Bedrooms" defaultValue="1" options={["0", "1", "2", "3", "4"].map((v) => ({ value: v, label: v === "0" ? "Studio" : v }))} />
                <SelectField label="Bathrooms" defaultValue="1" options={["1", "1.5", "2", "3"].map((v) => ({ value: v, label: v }))} />
              </div>
            </>
          )}
          {step === 1 && (
            <>
              <h2 className="title-overlay">Listing details</h2>
              <div className="grid grid-cols-2 gap-4">
                <TextField label="Monthly rent" value={rent} onChange={(e) => setRent(e.currentTarget.value.replace(/[^0-9]/g, ""))} inputMode="numeric" error={Number(rent) > 0 ? undefined : "Enter the monthly rent in dollars."} />
                <TextField label="Deposit" defaultValue="2875" inputMode="numeric" hint="New York caps it at one month's rent." />
                <TextField label="Available from" defaultValue="11/15/2026" />
                <SelectField label="Lease length" defaultValue="12" options={[{ value: "12", label: "12 months" }, { value: "24", label: "24 months" }]} />
              </div>
              <AreaField label="Description" defaultValue="Garden-level 1 bedroom with a private patio, new appliances and in-unit laundry." />
              <div className="flex flex-wrap gap-2">
                {["Laundry in unit", "Dishwasher", "Outdoor space", "Pets allowed", "Heat included"].map((a, i) => (
                  <Chip key={a} defaultPressed={i < 3}>
                    {a}
                  </Chip>
                ))}
              </div>
            </>
          )}
          {step === 2 && (
            <>
              <div className="flex items-baseline justify-between">
                <h2 className="title-overlay">Photos and media</h2>
                <span className={cn("text-sm tabular-nums", photos >= 5 ? "text-success-text" : "text-warn-text")}>{photos} of 5 minimum</span>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {Array.from({ length: photos }, (_, i) => (
                  <PropertyPhoto key={i} seed={i + 6} className="aspect-[4/3]" label={`Photo ${i + 1}`} />
                ))}
              </div>
              <Dropzone accept="image/*" multiple title="Drop photos" hint="JPG or PNG, at least 1200px wide. We check that they aren't used on other listings." onFiles={(f) => setPhotos((p) => p + f.length)} />
              <Button variant="secondary" className="self-start" onClick={() => setPhotos((p) => p + 1)}>
                Add a sample photo
              </Button>
            </>
          )}
          {step === 3 && (
            <>
              <div className="flex items-baseline justify-between">
                <h2 className="title-overlay">Verification documents</h2>
                <Badge variant="outline">Optional</Badge>
              </div>
              <p className="text-sm text-fg-2">One document that shows you own or manage this unit earns the Document verified badge. We match it to public records, then delete the file after 30 days. Renters never see it.</p>
              <RadioGroup defaultValue="deed" aria-label="Document type">
                {[
                  ["deed", "Deed or title"],
                  ["tax", "Property tax bill"],
                  ["mgmt", "Management agreement"],
                ].map(([v, label]) => (
                  <label key={v} className="flex items-center gap-3 text-sm">
                    <Radio value={v} />
                    {label}
                  </label>
                ))}
              </RadioGroup>
              {proof ? (
                <Notice tone="success" title={proof}>
                  Uploaded. A reviewer matches it to county records, usually within 1 business day.
                </Notice>
              ) : (
                <Dropzone accept="image/*,.pdf" title="Drop your document" hint="PDF, JPG or PNG, up to 10 MB" onFiles={(f) => setProof(f[0]?.name ?? null)} />
              )}
              {!proof && (
                <Button variant="secondary" className="self-start" onClick={() => setProof("deed-15-garfield.pdf")}>
                  Use a sample document
                </Button>
              )}
            </>
          )}
          {step === 4 && (
            <>
              <h2 className="title-overlay">Screening preferences</h2>
              <div className="grid grid-cols-2 gap-4">
                <SelectField label="Screening provider" defaultValue="clearcheck" options={[{ value: "clearcheck", label: "ClearCheck · credit and eviction · $35" }, { value: "basic", label: "ClearCheck Basic · eviction only · $22" }]} />
                <TextField label="Your landlord fee" value={fee} onChange={(e) => setFee(e.currentTarget.value.replace(/[^0-9]/g, ""))} inputMode="numeric" error={feeNum <= 20 ? undefined : "HavenVerify caps landlord fees at $20. Lower it to publish."} hint="Optional. Shown to renters as its own line." />
                <Field2 label="Your response time">
                  <Segmented aria-label="Response time" defaultValue="72" fill>
                    <SegmentedItem value="48">48 hours</SegmentedItem>
                    <SegmentedItem value="72">72 hours</SegmentedItem>
                    <SegmentedItem value="96">96 hours</SegmentedItem>
                  </Segmented>
                </Field2>
              </div>
              <Notice tone="neutral" icon={Policy} title="Fees are held until you start screening">
                Renters see the full breakdown before applying. Their fee is charged only when you start screening, and released after 7 days if you don&apos;t.
              </Notice>
              <div className="flex flex-col gap-2">
                <p className="label">Questions for applicants</p>
                <List variant="grouped">
                  <ListItem title="Do you need parking?" description="Yes or no" />
                  <ListItem title="Anything you'd like me to know?" description="Free text, optional" />
                </List>
                <Button variant="ghost" icon={<Icon icon={Add} />} className="self-start">
                  Add a question
                </Button>
              </div>
            </>
          )}
          {step === 5 && (
            <>
              <h2 className="title-overlay">Review and publish</h2>
              {published ? (
                <Notice tone="success" title="Published as Data checked">
                  {address}, Garden is live. Renters see the badge, your verified contact and the fee breakdown. Add a document any time to reach Document verified.
                </Notice>
              ) : blocking.length ? (
                <Notice tone="danger" title={`Fix ${blocking.length} thing${blocking.length > 1 ? "s" : ""} before publishing`}>
                  <ul className="flex flex-col gap-1">
                    {blocking.map((b) => (
                      <li key={b.label}>
                        {b.label}
                        {b.fix && `: ${b.fix}`}.{" "}
                        <button type="button" className="font-medium text-fg underline underline-offset-2" onClick={() => setStep(b.step)}>
                          Go to {WIZARD[b.step]}
                        </button>
                      </li>
                    ))}
                  </ul>
                </Notice>
              ) : (
                <Notice tone="accent" title={`This listing will publish as ${level === "document" ? "Document verified" : "Data checked"}`}>
                  {level === "document" ? "Your document is with a reviewer. The badge upgrades as soon as it matches." : "Add an ownership document to reach Document verified."}
                </Notice>
              )}
              <ul className="flex flex-col gap-2">
                {checks.map((c) => (
                  <li key={c.label} className="flex items-center gap-2 text-sm">
                    <Icon icon={c.ok ? CheckmarkFilled : WarningFilled} className={c.ok ? "text-success-text" : "text-danger-text"} label={c.ok ? "Passed" : "Not passed"} />
                    <span className="flex-1">{c.label}</span>
                    {c.fix && !c.ok && <span className="text-xs text-danger-text">{c.fix}</span>}
                  </li>
                ))}
              </ul>
            </>
          )}
          <div className="flex items-center justify-between border-t border-line pt-5">
            <Button variant="secondary" disabled={step === 0} onClick={() => setStep((s) => s - 1)}>
              Back
            </Button>
            {step < 5 ? (
              <Button onClick={() => setStep((s) => s + 1)}>Continue</Button>
            ) : published ? (
              <Button variant="secondary" onClick={() => setPublished(false)}>
                Unpublish
              </Button>
            ) : (
              <Button disabled={blocking.length > 0} onClick={() => setPublished(true)}>
                Publish listing
              </Button>
            )}
          </div>
        </Card>
        <aside className="flex flex-col gap-3">
          <p className="text-xs font-medium text-fg-3">Preview, as renters see it</p>
          <div className="flex flex-col overflow-hidden rounded-panel border border-line">
            <PropertyPhoto seed={6} className="h-36" rounded={false} />
            <div className="flex flex-col gap-2 p-4">
              <VerificationBadge state={level} />
              <p className="text-lg font-semibold tabular-nums">
                {Number(rent) ? money(Number(rent)) : "$—"}
                <span className="text-sm font-normal text-fg-3">/mo</span>
              </p>
              <p className="text-sm text-fg-2">{address || "Address"}, Garden · Carroll Gardens</p>
              <p className="text-xs text-fg-3">1 bd · 1 ba · Available Nov 15</p>
              <Separator />
              <p className="text-xs text-fg-3">Apply: {money(7 + 35 + (feeNum || 0))}, charged at screening</p>
            </div>
          </div>
        </aside>
      </div>
    </OpsShell>
  )
}

function Field2({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-sm font-medium">{label}</span>
      {children}
    </div>
  )
}

/* == 12. Listing integrity management == */

export function ListingIntegrityScreen() {
  const [confirmed, setConfirmed] = React.useState("2026-10-19T16:20:00")
  const [live, setLive] = React.useState(true)
  const toast = useToast()
  return (
    <OpsShell
      role="landlord"
      active="Listings"
      back="Listings"
      title={`${linden.address}, ${linden.unit}`}
      description={`${money(linden.rent)}/mo · 2 bd · 1 ba · Park Slope`}
      actions={
        <>
          <Badge variant={live ? "success" : "neutral"}>{live ? "Published" : "Unpublished"}</Badge>
          <Button variant="secondary" icon={<Icon icon={Edit} />}>
            Edit
          </Button>
          <Button variant="secondary" onClick={() => setLive((v) => !v)}>
            {live ? "Unpublish" : "Publish"}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-6">
        <div className="grid grid-cols-4 gap-3">
          <Stat label="Views, last 30 days" value="1,284" hint="+18% on the previous 30" tone="success" />
          <Stat label="Applications" value="7" hint="0.5% of views" />
          <Stat label="Median first response" value="22 h" hint="Within your 72-hour promise" tone="success" />
          <Stat label="Open reports" value="0" hint="No renter has flagged it" />
        </div>
        <div className="grid grid-cols-[1fr_360px] gap-6">
          <div className="flex flex-col gap-6">
            <Card variant="outline" className="gap-4">
              <SectionTitle action={<VerificationBadge state="document" />}>Integrity</SectionTitle>
              <List>
                {[
                  { t: "Ownership deed matched county record", d: "Reviewed by HavenVerify on Oct 12, 2026", ok: true },
                  { t: "Email and phone verified", d: "Sep 28, 2026", ok: true },
                  { t: "8 photos, none found on other listings", d: "Checked Oct 19, 2026", ok: true },
                  { t: "No duplicate listings", d: "Checked daily · last Oct 20, 2026", ok: true },
                  { t: "Availability confirmed", d: `Last confirmed ${fmtStamp(confirmed)}. Confirm every 14 days to keep the badge fresh.`, ok: true },
                ].map((c) => (
                  <ListItem key={c.t} leading={<ListIcon icon={CheckmarkFilled} tone="success" />} title={c.t} description={c.d} />
                ))}
              </List>
              <div className="flex gap-2">
                <Button
                  onClick={() => {
                    setConfirmed("2026-10-20T10:06:00")
                    toast.show({ title: "Confirmed still available", description: "Renters now see Updated today." })
                  }}
                >
                  Confirm still available
                </Button>
                <Button variant="secondary">Mark as rented</Button>
              </div>
            </Card>
            <Card variant="outline" className="gap-3">
              <SectionTitle>Price and availability history</SectionTitle>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead scope="col">When</TableHead>
                    <TableHead scope="col">Change</TableHead>
                    <TableHead scope="col">By</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {[
                    [confirmed, "Availability confirmed: Nov 1, 2026", "Daniel Reyes"],
                    ["2026-10-12T14:10:00", "Verification raised to Document verified", "HavenVerify review"],
                    ["2026-10-05T09:00:00", "Photos replaced: 8 new", "Daniel Reyes"],
                    ["2026-10-01T08:30:00", "Listed at $3,150/mo, deposit $3,150", "Daniel Reyes"],
                  ].map(([at, what, by]) => (
                    <TableRow key={what}>
                      <TableCell className="text-fg-2 tabular-nums">{fmtStamp(at)}</TableCell>
                      <TableCell>{what}</TableCell>
                      <TableCell className="text-fg-2">{by}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
          </div>
          <aside className="flex flex-col gap-4">
            <Card className="gap-3">
              <p className="label">Proof on file</p>
              <List variant="grouped" className="bg-page">
                <ListItem leading={<ListIcon icon={Document} />} title="Deed, 418 Linden Ave" description="Matched Oct 12 · deleted Nov 11" trailing={<Badge variant="success">Matched</Badge>} />
              </List>
              <p className="text-xs text-fg-3">Renters see that a document was matched, never the document.</p>
            </Card>
            <Card className="gap-3">
              <p className="label">Fee renters see</p>
              <FeeBreakdown listing={linden} compact />
              <p className="text-xs text-fg-3">ClearCheck, 72-hour response time. Change it in Settings.</p>
            </Card>
            <Suggestion>Your rent is 3% above similar 2-bedrooms in Park Slope. Listings within 5% of the median fill in 11 days on average.</Suggestion>
          </aside>
        </div>
      </div>
    </OpsShell>
  )
}

/* == 13. Applicant pipeline == */

const STAGES: Stage[] = ["new", "reviewing", "awaiting_docs", "screening", "approved", "declined", "archived"]

function ApplicantCard({ a }: { a: Applicant }) {
  const ratio = a.income / linden.rent
  return (
    <article className="flex flex-col gap-3 rounded-panel bg-page p-3 shadow-card">
      <div className="flex items-center gap-2">
        <Avatar name={a.name} size="sm" />
        <div className="flex min-w-0 flex-1 flex-col">
          <span className="truncate text-sm font-medium">{a.name}</span>
          <span className="text-xs text-fg-3">Applied {fmtShort(a.submitted)}</span>
        </div>
      </div>
      <dl className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs">
        <dt className="text-fg-3">Income</dt>
        <dd className="text-end font-medium tabular-nums">{ratio.toFixed(1)}× rent</dd>
        <dt className="text-fg-3">Move-in</dt>
        <dd className="text-end font-medium">{fmtShort(a.moveIn)}</dd>
        <dt className="text-fg-3">Household</dt>
        <dd className="truncate text-end font-medium">{a.household}</dd>
        <dt className="text-fg-3">Documents</dt>
        <dd className={cn("text-end font-medium tabular-nums", a.docs[0] < a.docs[1] && "text-warn-text")}>
          {a.docs[0]} of {a.docs[1]}
        </dd>
      </dl>
      <div className="flex flex-wrap items-center gap-1.5">
        <FeeBadge state={a.fee} />
        {a.flags?.map((f) => (
          <Badge key={f} variant="outline">
            {f}
          </Badge>
        ))}
      </div>
    </article>
  )
}

export function PipelineScreen() {
  const all = useApplicants()
  const [view, setView] = React.useState("board")
  const [stage, setStage] = React.useState<Stage | "all">("all")
  const shown = all.filter((a) => stage === "all" || a.stage === stage)
  return (
    <OpsShell
      role="landlord"
      active="Applicants"
      title="Applicants"
      description="418 Linden Ave, Unit 3B · 7 applications · every move is logged to the applicant's timeline"
      actions={
        <Segmented aria-label="View" value={view} onValueChange={setView} size="sm">
          <SegmentedItem value="board">Board</SegmentedItem>
          <SegmentedItem value="list">List</SegmentedItem>
        </Segmented>
      }
    >
      <div className="flex flex-col gap-5">
        <div className="flex flex-wrap items-center gap-2">
          <FilterSelect label="Listing" defaultValue="linden" options={[{ value: "linden", label: "418 Linden Ave, 3B" }, { value: "all", label: "All listings" }]} />
          <FilterSelect label="Applied" defaultValue="30" options={[{ value: "7", label: "Last 7 days" }, { value: "30", label: "Last 30 days" }]} />
          <Separator orientation="vertical" className="mx-1 h-6" />
          <Chip pressed={stage === "all"} onPressedChange={() => setStage("all")}>
            All {all.length}
          </Chip>
          {STAGES.map((s) => (
            <Chip key={s} pressed={stage === s} onPressedChange={() => setStage(stage === s ? "all" : s)}>
              {stageMeta[s].label} {all.filter((a) => a.stage === s).length}
            </Chip>
          ))}
        </div>
        {view === "board" ? (
          <ScrollArea orientation="horizontal" aria-label="Pipeline board" className="w-full">
            <div className="flex gap-3 pb-3">
              {STAGES.filter((s) => stage === "all" || s === stage).map((s) => {
                const col = shown.filter((a) => a.stage === s)
                return (
                  <section key={s} aria-label={stageMeta[s].label} className="flex w-60 shrink-0 flex-col gap-2 rounded-panel bg-surface p-2">
                    <div className="flex items-center justify-between px-1 py-1">
                      <StageBadge stage={s} />
                      <span className="text-xs text-fg-3 tabular-nums">{col.length}</span>
                    </div>
                    {col.map((a) => (
                      <ApplicantCard key={a.id} a={a} />
                    ))}
                    {col.length === 0 && <p className="px-1 py-6 text-center text-xs text-fg-3">No one here</p>}
                  </section>
                )
              })}
            </div>
          </ScrollArea>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead scope="col">Applicant</TableHead>
                <TableHead scope="col">Stage</TableHead>
                <TableHead scope="col">Income band</TableHead>
                <TableHead scope="col">Move-in</TableHead>
                <TableHead scope="col">Household</TableHead>
                <TableHead scope="col">Documents</TableHead>
                <TableHead scope="col">Fee</TableHead>
                <TableHead scope="col" className="text-end">
                  Applied
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {shown.map((a) => (
                <TableRow key={a.id} data-state={a.id === "maya" ? "selected" : undefined}>
                  <TableCell>
                    <span className="flex items-center gap-2">
                      <Avatar name={a.name} size="xs" />
                      {a.name}
                    </span>
                  </TableCell>
                  <TableCell>
                    <StageBadge stage={a.stage} />
                  </TableCell>
                  <TableCell className="tabular-nums">{incomeBand(a.income)}</TableCell>
                  <TableCell>{fmtShort(a.moveIn)}</TableCell>
                  <TableCell className="text-fg-2">{a.household}</TableCell>
                  <TableCell className="tabular-nums">
                    {a.docs[0]} of {a.docs[1]}
                  </TableCell>
                  <TableCell>
                    <FeeBadge state={a.fee} />
                  </TableCell>
                  <TableCell className="text-end text-fg-2 tabular-nums">{fmtShort(a.submitted)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
        <p className="flex items-center gap-2 text-xs text-fg-3">
          <Icon icon={Information} size={12} />
          Income is shown as a band and a ratio. HavenVerify never ranks or rejects applicants; you decide, and each decision is logged and sent to the applicant.
        </p>
      </div>
    </OpsShell>
  )
}

/* == 14 and 15. Applicant detail, with screening actions and timeline == */

function RequestInfoDialog() {
  const [note, setNote] = React.useState("Please add a photo of your pet's vaccination record.")
  return (
    <Dialog>
      <DialogTrigger render={<Button variant="secondary" />}>Request more info</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Ask Maya for more</DialogTitle>
          <DialogDescription>She gets an email and sees your note on her timeline. Her stage moves to Awaiting documents.</DialogDescription>
        </DialogHeader>
        <Textarea aria-label="Your note to Maya" value={note} onChange={(e) => setNote(e.currentTarget.value)} />
        <DialogFooter>
          <DialogClose render={<Button variant="secondary" />}>Cancel</DialogClose>
          <DialogClose render={<Button disabled={note.trim().length < 5} onClick={() => actions.requestInfo(note.trim())} />}>Send request</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function DecisionDialog({ decision }: { decision: "approved" | "declined" | "waitlisted" }) {
  const [note, setNote] = React.useState(decision === "declined" ? "Income is below 2.5× the rent and there's no guarantor." : "")
  const copy = {
    approved: { trigger: "Approve", title: "Approve Maya Chen?", body: "Maya is told right away. Other applicants stay where they are until you decide.", button: "Approve", variant: "primary" as const },
    declined: { trigger: "Decline", title: "Decline Maya Chen?", body: "Maya is told right away with your reason. Write it as you would to her directly; it's part of the record.", button: "Decline", variant: "destructive" as const },
    waitlisted: { trigger: "Waitlist", title: "Waitlist Maya Chen?", body: "Maya is told she's on the waitlist. No further charge applies.", button: "Waitlist", variant: "primary" as const },
  }[decision]
  return (
    <AlertDialog>
      <AlertDialogTrigger render={<Button variant={decision === "approved" ? "solid" : decision === "declined" ? "outline" : "secondary"} />}>{copy.trigger}</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{copy.title}</AlertDialogTitle>
          <AlertDialogDescription>{copy.body}</AlertDialogDescription>
        </AlertDialogHeader>
        <Textarea aria-label="Note to Maya" placeholder={decision === "approved" ? "Optional note, such as when you'll send the lease" : "Your reason"} value={note} onChange={(e) => setNote(e.currentTarget.value)} />
        <AlertDialogFooter>
          <AlertDialogClose render={<Button variant="secondary" />}>Cancel</AlertDialogClose>
          <AlertDialogClose render={<Button variant={copy.variant} disabled={decision === "declined" && note.trim().length < 5} onClick={() => actions.decide(decision, note.trim() || undefined)} />}>{copy.button}</AlertDialogClose>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

export function ApplicantDetailScreen() {
  const { apps } = useHaven()
  const app = apps.linden
  const sum = landlordSummary(app)
  const docsIn = app.events.some((e) => e.type === "docs_added")
  const screened = app.events.some((e) => e.type === "screening_completed")
  const decided = ["approved", "declined", "waitlisted", "archived"].includes(app.stage)
  const [notes, setNotes] = React.useState(["Oct 15 · Strong references. Wants Nov 1, which matches."])
  const [draft, setDraft] = React.useState("")
  const docs = [
    { name: "Government ID", state: "Verified by HavenVerify", ok: true },
    { name: "Pay stub, September", state: "Added Oct 14", ok: true },
    { name: "Pay stub, October", state: docsIn ? "Added Oct 20" : "Requested Oct 15", ok: docsIn },
    { name: "Employment letter", state: "Added Oct 14", ok: true },
    { name: "Bank statement", state: "Added Oct 14", ok: true },
    { name: "Reference letter", state: "Added Oct 14", ok: true },
  ]
  return (
    <OpsShell
      role="landlord"
      active="Applicants"
      back="Applicants"
      title={
        <span className="flex items-center gap-3">
          Maya Chen <StageBadge stage={app.stage} />
        </span>
      }
      description="Applied Oct 14, 2026 for 418 Linden Ave, Unit 3B · A-31877"
      actions={
        !decided && (
          <>
            <RequestInfoDialog />
            <Button variant="ghost" onClick={() => actions.archive()}>
              Archive
            </Button>
          </>
        )
      }
    >
      <div className="grid grid-cols-[1fr_400px] gap-6">
        <div className="flex flex-col gap-6">
          <Notice tone={sum.tone} title={sum.title}>
            {sum.body} {sum.next}
          </Notice>
          <Card variant="outline" className="gap-4">
            <SectionTitle>Applicant summary</SectionTitle>
            <KeyValues
              columns={3}
              items={[
                { k: <span className="inline-flex items-center gap-2">Income <Source from="renter" /></span>, v: `${incomeBand(8400)} · 2.7× rent` },
                { k: "Employment", v: "Product designer, Brightline Health, since Jun 2025" },
                { k: <span className="inline-flex items-center gap-2">Identity <Source from="system" /></span>, v: "ID matched, Oct 14" },
                { k: "Move-in", v: "Nov 1, 2026 · 12 months" },
                { k: "Household", v: "1 adult, no pets" },
                { k: "Current home", v: "1210 Dean St since Aug 2023, $2,400/mo" },
              ]}
            />
            <Separator />
            <KeyValues
              columns={2}
              items={[
                { k: "Do you need parking?", v: "No" },
                { k: "Reference", v: "Sam Okafor, manager · sam.okafor@example.com" },
              ]}
            />
          </Card>
          <div className="grid grid-cols-2 gap-6">
            <Card variant="outline" className="gap-3">
              <SectionTitle description={`${docs.filter((d) => d.ok).length} of 6 in`}>Documents</SectionTitle>
              <ul className="flex flex-col gap-2.5">
                {docs.map((d) => (
                  <li key={d.name} className="flex items-center gap-2 text-sm">
                    <Icon icon={d.ok ? CheckmarkFilled : CircleDash} className={d.ok ? "text-success-text" : "text-warn-text"} label={d.ok ? "In" : "Missing"} />
                    <span className="flex-1">{d.name}</span>
                    <span className={cn("text-xs", d.ok ? "text-fg-3" : "font-medium text-warn-text")}>{d.state}</span>
                  </li>
                ))}
              </ul>
              {!docsIn && (
                <Button variant="ghost" size="sm" className="self-start" onClick={() => actions.addRequestedDoc()}>
                  Simulate Maya adding it
                </Button>
              )}
            </Card>
            <Card variant="outline" className="gap-3">
              <SectionTitle description="Private to Reyes Rentals">Notes</SectionTitle>
              <ul className="flex flex-col gap-2">
                {notes.map((n) => (
                  <li key={n} className="rounded-md bg-surface px-3 py-2 text-sm text-fg-2">
                    {n}
                  </li>
                ))}
              </ul>
              <div className="flex gap-2">
                <Input aria-label="Add a note" placeholder="Add a note" value={draft} onChange={(e) => setDraft(e.currentTarget.value)} />
                <Button
                  variant="secondary"
                  disabled={!draft.trim()}
                  onClick={() => {
                    setNotes((n) => [...n, `Oct 20 · ${draft.trim()}`])
                    setDraft("")
                  }}
                >
                  Add
                </Button>
              </div>
            </Card>
          </div>
        </div>
        <aside className="flex flex-col gap-4">
          <Card variant="outline" className="gap-4">
            <div className="flex items-center justify-between">
              <p className="label">Screening</p>
              <FeeBadge state={app.fee} />
            </div>
            {app.stage === "screening" ? (
              <>
                <p className="text-sm text-fg-2">ClearCheck credit and eviction check, ref CC-88214. Maya&apos;s $42.00 was charged when you started it.</p>
                <Button variant="secondary" onClick={() => actions.completeScreening()}>
                  Simulate report arriving
                </Button>
              </>
            ) : screened ? (
              <p className="text-sm text-fg-2">Report ready from ClearCheck. Credit 712, no evictions, no collections. Maya has the same copy.</p>
            ) : decided ? (
              <p className="text-sm text-fg-2">Closed. No further charges.</p>
            ) : (
              <>
                <p className="text-sm text-fg-2">Starting screening charges Maya&apos;s held $42.00 and sends a request to ClearCheck. Both are written to the timeline she sees.</p>
                <AlertDialog>
                  <AlertDialogTrigger render={<Button icon={<Icon icon={Search} />} />}>Start screening</AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Start screening Maya Chen?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This charges her $42.00 now and sends a credit and eviction request to ClearCheck. Maya sees it on her timeline straight away.{!docsIn && " Her October pay stub is still missing."}
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <label className="flex items-start gap-3 text-sm">
                      <Checkbox defaultChecked className="mt-0.5" />
                      Maya agreed to screening when she applied (Oct 14, 9:48 AM)
                    </label>
                    <AlertDialogFooter>
                      <AlertDialogClose render={<Button variant="secondary" />}>Cancel</AlertDialogClose>
                      <AlertDialogClose render={<Button onClick={() => actions.startScreening()} />}>Start screening and charge $42</AlertDialogClose>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </>
            )}
            <p className="flex items-start gap-2 text-xs text-fg-3">
              <Icon icon={Locked} size={12} className="mt-0.5" />
              Screening can&apos;t be marked done without a provider event. That protects you if a fee is ever disputed.
            </p>
          </Card>
          <Card variant="outline" className="gap-3">
            <p className="label">Decision</p>
            {decided ? (
              <p className="text-sm text-fg-2">
                {stageMeta[app.stage].label} on {fmtDate(app.events.at(-1)!.at)}. Maya has been told.
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                <DecisionDialog decision="approved" />
                <DecisionDialog decision="waitlisted" />
                <DecisionDialog decision="declined" />
              </div>
            )}
          </Card>
          <Card variant="outline" className="gap-4">
            <SectionTitle description="The same events Maya sees">Timeline</SectionTitle>
            <Timeline events={app.events} filterable dense />
          </Card>
        </aside>
      </div>
    </OpsShell>
  )
}

/* == 15. Screening log == */

export function ScreeningLogScreen() {
  const { apps } = useHaven()
  const maya = apps.linden.events.filter((e) => e.type === "screening_initiated" || e.type === "screening_completed")
  const mayaRow = maya.length
    ? [{ who: "Maya Chen", started: maya[0].at, done: maya.find((e) => e.type === "screening_completed")?.at, ref: "CC-88214", by: "Daniel Reyes", fee: "$42.00 charged" }]
    : []
  const rows = [
    ...mayaRow,
    { who: "Ken Tanaka", started: "2026-10-19T09:12:00", done: undefined, ref: "CC-88102", by: "Daniel Reyes", fee: "$42.00 charged" },
    { who: "Rachel Kim", started: "2026-10-12T10:40:00", done: "2026-10-13T08:15:00", ref: "CC-87650", by: "Daniel Reyes", fee: "$42.00 charged" },
    { who: "Liam O'Connor", started: "2026-10-11T16:05:00", done: "2026-10-12T11:30:00", ref: "CC-87511", by: "Daniel Reyes", fee: "$42.00 charged" },
  ]
  return (
    <OpsShell role="landlord" active="Screening" title="Screening" description="Every screening you start, with who started it, when, and what came back.">
      <div className="flex flex-col gap-5">
        <Notice tone="neutral" icon={Policy} title="How screening is recorded">
          A screening starts only from an applicant&apos;s page, and it always writes three things: who started it, the provider&apos;s reference, and the fee charge. You can&apos;t mark one complete by hand; the result comes from ClearCheck.
        </Notice>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead scope="col">Applicant</TableHead>
              <TableHead scope="col">Started</TableHead>
              <TableHead scope="col">Started by</TableHead>
              <TableHead scope="col">Provider reference</TableHead>
              <TableHead scope="col">Status</TableHead>
              <TableHead scope="col">Completed</TableHead>
              <TableHead scope="col" className="text-end">
                Fee
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((r) => (
              <TableRow key={r.ref} data-state={r.who === "Maya Chen" ? "selected" : undefined}>
                <TableCell>
                  <span className="flex items-center gap-2">
                    <Avatar name={r.who} size="xs" />
                    {r.who}
                  </span>
                </TableCell>
                <TableCell className="tabular-nums">{fmtStamp(r.started)}</TableCell>
                <TableCell className="text-fg-2">{r.by}</TableCell>
                <TableCell className="font-mono text-xs">{r.ref}</TableCell>
                <TableCell>{r.done ? <Badge variant="success">Report ready</Badge> : <Badge variant="accent">Running</Badge>}</TableCell>
                <TableCell className="text-fg-2 tabular-nums">{r.done ? fmtStamp(r.done) : "—"}</TableCell>
                <TableCell className="text-end tabular-nums">{r.fee}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        {!mayaRow.length && <p className="text-xs text-fg-3">Start screening on Maya Chen&apos;s page and her row appears here.</p>}
      </div>
    </OpsShell>
  )
}

/* == 16. Settings and verification preferences == */

export function SettingsScreen() {
  return (
    <OpsShell role="landlord" active="Settings" title="Settings" description="Reyes Rentals · applies to every listing unless a listing overrides it">
      <div className="grid max-w-5xl grid-cols-[200px_1fr] gap-8">
        <nav aria-label="Settings sections" className="flex flex-col gap-0.5 text-sm">
          {["Verification", "Screening defaults", "Notifications", "Team", "Billing"].map((s, i) => (
            <a key={s} href={`#settings-${i}`} aria-current={i === 0 ? "true" : undefined} className={cn("rounded-md px-3 py-2 font-medium", i === 0 ? "bg-surface-2 text-fg" : "text-fg-2 hover:bg-surface")}>
              {s}
            </a>
          ))}
        </nav>
        <div className="flex flex-col gap-6">
          <Card variant="outline" className="gap-4">
            <CardHeader>
              <CardTitle>Verification</CardTitle>
              <CardDescription>What renters see about you and your listings.</CardDescription>
            </CardHeader>
            <List>
              <ListItem leading={<ListIcon icon={Email} tone="success" />} title="Email" description="daniel@reyesrentals.example.com · verified Sep 28" trailing={<Badge variant="success">Verified</Badge>} />
              <ListItem leading={<ListIcon icon={Phone} tone="success" />} title="Phone" description="(718) 555-0199 · verified Sep 28 · never shown to renters" trailing={<Badge variant="success">Verified</Badge>} />
              <ListItem
                leading={<ListIcon icon={Building} />}
                title="Ownership documents"
                description="1 of 3 listings has a matched document"
                trailing={<Button size="sm" variant="secondary">Add a document</Button>}
                menu={
                  <ListItemMenu label="More for ownership documents">
                    <DropdownMenuItem>See what&apos;s on file</DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem destructive>Delete stored documents</DropdownMenuItem>
                  </ListItemMenu>
                }
              />
              <ListItem title="Remind me to confirm availability" description="Every 14 days, by email. Listings not confirmed in 30 days show “Not updated recently”." trailing={<Switch aria-label="Availability reminders" defaultChecked />} />
            </List>
          </Card>
          <Card variant="outline" className="gap-4">
            <CardHeader>
              <CardTitle>Screening defaults</CardTitle>
              <CardDescription>Renters see these, line by line, before they apply.</CardDescription>
            </CardHeader>
            <div className="grid grid-cols-2 gap-4">
              <SelectField label="Provider" defaultValue="clearcheck" options={[{ value: "clearcheck", label: "ClearCheck · credit and eviction · $35" }, { value: "basic", label: "ClearCheck Basic · eviction only · $22" }]} />
              <TextField label="Landlord fee" defaultValue="0" inputMode="numeric" hint="Up to $20. You charge none today." />
              <div className="flex flex-col gap-1.5">
                <span className="text-sm font-medium">Response time you promise</span>
                <Segmented aria-label="Response time" defaultValue="72" fill>
                  <SegmentedItem value="48">48 hours</SegmentedItem>
                  <SegmentedItem value="72">72 hours</SegmentedItem>
                  <SegmentedItem value="96">96 hours</SegmentedItem>
                </Segmented>
                <span className="text-xs text-fg-3">Shown on every listing. Missing it lets the renter dispute.</span>
              </div>
              <div className="flex flex-col gap-1.5">
                <span className="text-sm font-medium">Release held fees after</span>
                <div className="flex h-10 items-center gap-2 rounded-field bg-surface-2 px-3 text-sm text-fg-2">
                  <Icon icon={Locked} size={16} />7 days with no screening
                </div>
                <span className="text-xs text-fg-3">Set by HavenVerify for every landlord, so renters can rely on it.</span>
              </div>
            </div>
          </Card>
          <Card variant="outline" className="gap-4">
            <CardHeader>
              <CardTitle>Notifications</CardTitle>
              <CardDescription>How we reach you when something needs you.</CardDescription>
            </CardHeader>
            <List>
              <ListItem title="Email" description="Required: new applications, disputes and reports always email you" trailing={<Switch aria-label="Email notifications" checked disabled />} />
              <ListItem title="In HavenVerify" description="A badge on Applicants and Issues" trailing={<Switch aria-label="In-product notifications" defaultChecked />} />
              <ListItem title="Text message" description="Coming later in the pilot" disabled trailing={<Switch aria-label="Text notifications" disabled />} />
              <ListItem title="Daily summary" description="One email at 8 AM with anything waiting on you" trailing={<Switch aria-label="Daily summary" />} />
            </List>
          </Card>
        </div>
      </div>
    </OpsShell>
  )
}
