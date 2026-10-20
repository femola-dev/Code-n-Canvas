"use client"

import * as React from "react"

import {
  Bookmark,
  BookmarkFilled,
  Calendar,
  Checkmark,
  CheckmarkFilled,
  Chat,
  Flag,
  Icon,
  Locked,
  Location,
  Money,
  Search,
  Security,
  Time,
  WarningFilled,
} from "@/components/lime/icon"
import { Avatar } from "@/components/lime/ui/avatar"
import { Badge } from "@/components/lime/ui/badge"
import { Button } from "@/components/lime/ui/button"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/lime/ui/card"
import { Checkbox } from "@/components/lime/ui/checkbox"
import { Chip } from "@/components/lime/ui/chip"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/lime/ui/collapsible"
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/lime/ui/dialog"
import { Input } from "@/components/lime/ui/input"
import { Radio, RadioGroup } from "@/components/lime/ui/radio"
import { Separator } from "@/components/lime/ui/separator"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/lime/ui/tabs"
import { Textarea } from "@/components/lime/ui/textarea"
import { cn } from "@/lib/lime/utils"

import { type Listing, bedsLabel, daysBetween, feeTotal, fmtDate, fmtShort, listing as getListing, listings, money } from "../data"
import { FilterSelect, TextField } from "../forms"
import { RenterShell } from "../shells"
import { actions, useHaven } from "../store"
import { FeeBreakdown, FeeSchedule, KeyValues, Logo, Notice, PropertyPhoto, Suggestion, Timeline, VerificationBadge, verificationMeta } from "../ui"

const updatedAgo = (iso: string) => {
  const d = daysBetween(iso)
  return d <= 0 ? "Updated today" : d === 1 ? "Updated yesterday" : `Updated ${d} days ago`
}

/* == 1. Landing == */

export function LandingScreen() {
  const sample = getListing("linden")
  return (
    <RenterShell active={null} signedOut>
      <section className="grid grid-cols-[1.1fr_1fr] items-center gap-16 px-16 pt-16 pb-14">
        <div className="flex flex-col gap-6">
          <Badge variant="accent" className="w-fit">
            <Icon icon={Location} size={12} />
            Now in Brooklyn and Manhattan
          </Badge>
          <h1 className="text-3xl leading-tight font-semibold tracking-tight">Apply once. Know the listing is real. Always know where your fee stands.</h1>
          <p className="max-w-xl text-base text-fg-2">
            HavenVerify checks every listing before you pay to apply, explains each dollar of the fee up front, and shows a timestamped timeline of everything a landlord does with your application.
          </p>
          <form className="flex max-w-2xl items-center gap-2 rounded-control bg-surface p-1.5" onSubmit={(e) => e.preventDefault()}>
            <Icon icon={Search} size={20} className="ms-3 text-fg-3" />
            <Input aria-label="Neighborhood, address or ZIP" placeholder="Neighborhood, address or ZIP" defaultValue="Brooklyn, NY" className="border-0 bg-transparent" />
            <FilterSelect
              label="Budget"
              defaultValue="3500"
              options={[
                { value: "2500", label: "Up to $2,500" },
                { value: "3500", label: "Up to $3,500" },
                { value: "5000", label: "Up to $5,000" },
              ]}
            />
            <Button size="lg">Search verified rentals</Button>
          </form>
          <div className="flex items-center gap-6 text-sm text-fg-2">
            <span className="inline-flex items-center gap-2">
              <Icon icon={CheckmarkFilled} className="text-success-text" />
              1,240 listings checked this week
            </span>
            <span className="inline-flex items-center gap-2">
              <Icon icon={Locked} className="text-fg-3" />
              No fee is charged until screening starts
            </span>
          </div>
        </div>
        <div className="relative">
          <Card variant="raised" className="gap-0 overflow-hidden p-0">
            <PropertyPhoto seed={sample.seed} className="h-56" rounded={false} label="418 Linden Ave, front of building" />
            <div className="flex flex-col gap-3 p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xl font-semibold tabular-nums">
                    {money(sample.rent)}
                    <span className="text-sm font-normal text-fg-3">/mo</span>
                  </p>
                  <p className="text-sm text-fg-2">
                    {sample.address}, {sample.unit} · {sample.area}
                  </p>
                </div>
                <VerificationBadge state="document" />
              </div>
              <p className="text-xs text-fg-3">Ownership deed matched county records on Oct 12 · Updated yesterday</p>
            </div>
          </Card>
          <Card variant="raised" className="absolute top-14 -start-12 w-80 gap-3 p-4">
            <p className="text-xs font-medium text-fg-3">Your application · 418 Linden Ave</p>
            <ol className="flex flex-col gap-2 text-sm">
              {[
                ["Submitted", "Oct 14, 9:48 AM"],
                ["Viewed by Daniel", "Oct 15, 7:30 PM"],
                ["Screening started", "Oct 20, 10:06 AM"],
              ].map(([what, when], i) => (
                <li key={what} className="flex items-center gap-2">
                  <span aria-hidden className={cn("size-2 rounded-full", i === 2 ? "bg-accent-line" : "bg-success")} />
                  <span className="flex-1">{what}</span>
                  <time className="text-xs text-fg-3 tabular-nums">{when}</time>
                </li>
              ))}
            </ol>
          </Card>
        </div>
      </section>

      <section className="grid grid-cols-3 gap-4 px-16 pt-10 pb-12">
        {[
          { icon: Security, title: "Listings with proof", body: "Every listing shows how it was checked, when it was last updated and any caution, before you spend a dollar." },
          { icon: Money, title: "Fees explained up front", body: "See exactly what each part of the fee pays for. It's held, not charged, until the landlord actually starts screening." },
          { icon: Time, title: "A real timeline", body: "Every view, request, screening and decision lands on your timeline with a time and a name. No more “Submitted” and silence." },
        ].map((p) => (
          <Card key={p.title} className="gap-3">
            <span aria-hidden className="inline-flex size-10 items-center justify-center rounded-full bg-page">
              <Icon icon={p.icon} size={20} />
            </span>
            <CardHeader>
              <CardTitle>{p.title}</CardTitle>
              <CardDescription>{p.body}</CardDescription>
            </CardHeader>
          </Card>
        ))}
      </section>

      <section className="grid grid-cols-[1fr_1fr] gap-12 border-t border-line px-16 py-12">
        <div className="flex flex-col gap-5">
          <h2 className="text-xl leading-tight font-semibold tracking-tight">What the badges mean</h2>
          {(["document", "data", "unverified"] as const).map((v) => (
            <div key={v} className="flex gap-4">
              <div className="w-44 shrink-0">
                <VerificationBadge state={v} />
              </div>
              <p className="text-sm text-fg-2">{verificationMeta[v].meaning}</p>
            </div>
          ))}
        </div>
        <div className="flex flex-col gap-5">
          <h2 className="text-xl leading-tight font-semibold tracking-tight">How a $42 application fee works</h2>
          <FeeSchedule listing={sample} />
        </div>
      </section>

      <section className="px-16 pb-14">
        <Card variant="glow" className="flex-row items-center justify-between p-8">
          <div className="flex flex-col gap-1">
            <p className="text-xl font-semibold tracking-tight">Landlords: fill units with applicants who trust you</p>
            <p className="text-sm">Verified listings get 2.3× more completed applications in our pilot. Free for up to 3 listings.</p>
          </div>
          <Button variant="solid" size="lg">
            List a rental
          </Button>
        </Card>
      </section>
      <footer className="flex items-center justify-between border-t border-line px-16 py-6 text-xs text-fg-3">
        <Logo compact />
        <span>HavenVerify never decides who gets a home. Landlords decide; we make every step visible.</span>
        <span>Help · Fair housing · Privacy</span>
      </footer>
    </RenterShell>
  )
}

/* == 2. Search results == */

function ListingCard({ l, reports, suspended }: { l: Listing; reports?: number; suspended?: boolean }) {
  const [saved, setSaved] = React.useState(l.id === "prospect")
  const stale = daysBetween(l.updated) > 30
  return (
    <article className="flex flex-col overflow-hidden rounded-panel border border-line bg-page">
      <div className="relative">
        <PropertyPhoto seed={l.seed} className="h-44" rounded={false} label={`${l.address}, photo 1 of ${l.photos}`} />
        <div className="absolute start-3 top-3">
          <VerificationBadge state={l.verification} className="shadow-card" />
        </div>
        <Button
          variant="secondary"
          size="icon-sm"
          aria-label={saved ? `Remove ${l.address} from saved` : `Save ${l.address}`}
          aria-pressed={saved}
          onClick={() => setSaved((s) => !s)}
          className="absolute end-3 top-3 bg-page"
        >
          <Icon icon={saved ? BookmarkFilled : Bookmark} size={16} />
        </Button>
        <span className="absolute end-3 bottom-3 rounded-control bg-ink px-2 py-0.5 text-xs text-fg-inverse tabular-nums">{l.photos} photos</span>
      </div>
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex items-baseline justify-between gap-2">
          <p className="text-xl font-semibold tabular-nums">
            {money(l.rent)}
            <span className="text-sm font-normal text-fg-3">/mo</span>
          </p>
          <span className={cn("text-xs tabular-nums", stale ? "font-medium text-warn-text" : "text-fg-3")}>{updatedAgo(l.updated)}</span>
        </div>
        <div className="flex flex-col gap-0.5">
          <p className="label">
            {l.address}, {l.unit}
          </p>
          <p className="text-sm text-fg-3">
            {l.area} · {bedsLabel(l.beds)} · {l.baths} ba · {l.sqft} sq ft
          </p>
          <p className="text-sm text-fg-3">Available {fmtShort(l.available)}</p>
        </div>
        {suspended ? (
          <p className="flex items-start gap-2 rounded-md bg-danger-tint px-3 py-2 text-xs text-fg">
            <Icon icon={WarningFilled} size={12} className="mt-0.5 text-danger-text" />
            <span>
              <span className="font-medium">Suspended:</span> removed after a trust review. Applications are closed.
            </span>
          </p>
        ) : l.cautions && (
          <p className="flex items-start gap-2 rounded-md bg-warn-tint px-3 py-2 text-xs text-fg">
            <Icon icon={WarningFilled} size={12} className="mt-0.5 text-warn-text" />
            <span>
              <span className="font-medium">Caution:</span> {reports} renters reported this listing. Rent is far below the area.
            </span>
          </p>
        )}
        <div className="mt-auto flex items-center justify-between gap-2 pt-1">
          <span className="text-xs text-fg-3">Apply: {money(feeTotal(l))}, charged at screening</span>
          <Button variant="secondary" size="sm">
            View details
          </Button>
        </div>
      </div>
    </article>
  )
}

export function SearchScreen() {
  const { harbor } = useHaven()
  const [verifiedOnly, setVerifiedOnly] = React.useState(false)
  const [fresh, setFresh] = React.useState(false)
  const shown = listings.filter((l) => (!verifiedOnly || l.verification !== "unverified") && (!fresh || daysBetween(l.updated) <= 7))
  return (
    <RenterShell active="Search">
      <div className="flex flex-col gap-5 px-8 py-6">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative w-80">
            <Icon icon={Search} size={16} className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-fg-3" />
            <Input aria-label="Location" defaultValue="Brooklyn and Manhattan, NY" className="ps-9" />
          </div>
          <FilterSelect label="Price" defaultValue="any" options={[{ value: "any", label: "Any price" }, { value: "3000", label: "Up to $3,000" }, { value: "3500", label: "Up to $3,500" }]} />
          <FilterSelect label="Bedrooms" defaultValue="any" options={[{ value: "any", label: "Any beds" }, { value: "0", label: "Studio+" }, { value: "1", label: "1+ bd" }, { value: "2", label: "2+ bd" }]} />
          <FilterSelect label="Bathrooms" defaultValue="any" options={[{ value: "any", label: "Any baths" }, { value: "1", label: "1+ ba" }, { value: "2", label: "2+ ba" }]} />
          <FilterSelect label="Move in by" defaultValue="dec" options={[{ value: "nov", label: "Move in by Nov 1" }, { value: "dec", label: "Move in by Dec 1" }, { value: "any", label: "Any move-in" }]} />
          <Separator orientation="vertical" className="mx-1 h-6" />
          <Chip pressed={verifiedOnly} onPressedChange={setVerifiedOnly}>
            Hide unverified
          </Chip>
          <Chip pressed={fresh} onPressedChange={setFresh}>
            Updated this week
          </Chip>
        </div>
        <div className="flex items-center justify-between">
          <p className="text-sm text-fg-2">
            <span className="font-medium text-fg">{shown.length} rentals</span> · sorted by last updated
          </p>
          <p className="inline-flex items-center gap-4 text-xs text-fg-3">
            {(["document", "data", "unverified"] as const).map((v) => (
              <span key={v} className="inline-flex items-center gap-1.5">
                <VerificationBadge state={v} />
                {listings.filter((l) => l.verification === v).length}
              </span>
            ))}
          </p>
        </div>
        <div className="grid grid-cols-3 gap-5">
          {shown.map((l) => (
            <ListingCard key={l.id} l={l} reports={harbor.reports} suspended={l.id === "harbor" && harbor.status === "suspended"} />
          ))}
        </div>
        <Notice tone="neutral" title="Why some listings say Unverified">
          We show unverified listings so you can see everything on the market, but we never hide the risk. A listing reaches Data checked when its address and the landlord&apos;s contact pass our checks, and Document verified when an ownership or management document matches public records.
        </Notice>
      </div>
    </RenterShell>
  )
}

/* == 3. Listing detail, verified and suspicious == */

const reportReasons = [
  { value: "scam", label: "Scam suspicion", hint: "Asked for money or ID outside HavenVerify, won't show the place" },
  { value: "price", label: "Inaccurate price", hint: "The rent or fees differ from what you were told" },
  { value: "availability", label: "Inaccurate availability", hint: "Already rented, or the dates are wrong" },
  { value: "duplicate", label: "Duplicate listing", hint: "The same unit posted more than once" },
  { value: "photos", label: "Bad photos", hint: "Photos of another place, or misleading" },
]

function ReportDialog({ l, variant = "ghost" }: { l: Listing; variant?: "ghost" | "outline" }) {
  const [open, setOpen] = React.useState(false)
  const [reason, setReason] = React.useState("scam")
  const [detail, setDetail] = React.useState("")
  const [sent, setSent] = React.useState(false)
  const { harbor } = useHaven()
  function submit() {
    if (l.id === "harbor") actions.reportListing(reportReasons.find((r) => r.value === reason)!.label, detail)
    setSent(true)
  }
  return (
    <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) setSent(false) }}>
      <DialogTrigger render={<Button variant={variant} icon={<Icon icon={Flag} />} className="w-full" />}>Report this listing</DialogTrigger>
      <DialogContent>
        {sent ? (
          <>
            <DialogHeader>
              <DialogTitle>Thanks, it&apos;s reported</DialogTitle>
              <DialogDescription>
                {l.id === "harbor"
                  ? `Case F-2207 now has ${harbor.reports} reports. A person on the trust team reviews it within 24 hours, and we'll email you the outcome.`
                  : "A person on the trust team reviews it within 24 hours, and we'll email you the outcome."}
              </DialogDescription>
            </DialogHeader>
            <Notice tone="neutral" title="Your report is anonymous to the landlord" />
            <DialogFooter>
              <DialogClose render={<Button />}>Done</DialogClose>
            </DialogFooter>
          </>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle>Report {l.address}</DialogTitle>
              <DialogDescription>Tell us what&apos;s wrong. The landlord won&apos;t see who reported it.</DialogDescription>
            </DialogHeader>
            <RadioGroup value={reason} onValueChange={(v) => setReason(v as string)} aria-label="What's wrong">
              {reportReasons.map((r) => (
                <label key={r.value} className="flex items-start gap-3">
                  <Radio value={r.value} className="mt-0.5" />
                  <span className="flex flex-col">
                    <span className="label">{r.label}</span>
                    <span className="text-xs text-fg-3">{r.hint}</span>
                  </span>
                </label>
              ))}
            </RadioGroup>
            <Textarea aria-label="What happened (optional)" placeholder="What happened? (optional)" value={detail} onChange={(e) => setDetail(e.currentTarget.value)} />
            <DialogFooter>
              <DialogClose render={<Button variant="secondary" />}>Cancel</DialogClose>
              <Button onClick={submit}>Send report</Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}

export function ListingDetailScreen({ id }: { id: string }) {
  const l = getListing(id)
  const { harbor } = useHaven()
  const risky = l.verification === "unverified"
  // The admin's decision on the flagged listing reaches the renter's page as soon as it is recorded.
  const suspended = l.id === "harbor" && harbor.status === "suspended"
  const meta = verificationMeta[l.verification]
  return (
    <RenterShell active="Search">
      <div className="flex flex-col gap-6 px-8 py-6">
        <a href="#back" className="text-xs font-medium text-fg-3 hover:text-fg">
          ← Back to search results
        </a>
        {suspended ? (
          <Notice tone="danger" title="This listing was suspended after review">
            {harbor.events.at(-1)?.note} No one can apply, and anyone who already paid to apply gets a full refund automatically.
          </Notice>
        ) : risky && (
          <Notice tone="warn" title={`Be careful with this listing. ${harbor.reports} renters reported it.`}>
            <ul className="mt-1 flex list-disc flex-col gap-0.5 ps-4">
              {l.cautions!.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </Notice>
        )}
        <div className="grid h-96 grid-cols-[2fr_1fr_1fr] grid-rows-2 gap-2">
          <PropertyPhoto seed={l.seed} className="row-span-2" label={`${l.address}, photo 1 of ${l.photos}`} />
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="relative">
              <PropertyPhoto seed={l.seed + i * 2} className="size-full" label={`${l.address}, photo ${i + 1} of ${l.photos}`} />
              {i === 4 && (
                <span className="absolute end-3 bottom-3 rounded-control bg-ink px-2.5 py-1 text-xs text-fg-inverse">See all {l.photos} photos</span>
              )}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-[1fr_400px] gap-10">
          <div className="flex flex-col gap-8">
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-3">
                <VerificationBadge state={l.verification} />
                <span className="text-xs text-fg-3">{updatedAgo(l.updated)}</span>
              </div>
              <h1 className="title-page">
                {l.address}, {l.unit}
              </h1>
              <p className="text-base text-fg-2">
                {l.area}, {l.city}
              </p>
            </div>
            <KeyValues
              columns={4}
              items={[
                { k: "Rent", v: `${money(l.rent)}/mo` },
                { k: "Deposit", v: money(l.deposit) },
                { k: "Bedrooms", v: bedsLabel(l.beds) },
                { k: "Bathrooms", v: l.baths },
                { k: "Size", v: `${l.sqft} sq ft` },
                { k: "Type", v: l.type },
                { k: "Available", v: fmtDate(l.available) },
                { k: "Lease", v: "12 months" },
              ]}
            />
            <div className="flex flex-col gap-2">
              <h2 className="text-lg font-semibold">About this place</h2>
              <p className="text-sm text-fg-2">
                {risky
                  ? "Spacious 1 bedroom, all utilities included. Owner is abroad, so keys are sent after the deposit. Text only."
                  : "Third-floor walk-up with south light, a renovated kitchen with dishwasher, and a shared backyard. Laundry in the basement. Two blocks to the F and G at 7th Ave. Heat and hot water included."}
              </p>
            </div>
            <div className="flex flex-col gap-3">
              <h2 className="text-lg font-semibold">Listing history</h2>
              <KeyValues
                columns={3}
                items={[
                  { k: "Source", v: l.source },
                  { k: "Last updated", v: fmtDate(l.updated) },
                  { k: "First listed", v: risky ? "Aug 30, 2026" : "Oct 1, 2026" },
                  { k: "Price changes", v: risky ? "None recorded" : "None since listing" },
                  { k: "Views", v: l.views.toLocaleString("en-US") },
                  { k: "Applications through HavenVerify", v: l.applicants },
                ]}
              />
            </div>
            <div className="flex items-center gap-4 rounded-panel bg-surface p-4">
              <Avatar name={l.landlord} size="lg" />
              <div className="flex flex-1 flex-col gap-0.5">
                <p className="label">
                  {l.landlord} · {l.company}
                </p>
                <p className="flex items-center gap-1.5 text-xs text-fg-3">
                  {risky ? (
                    <>
                      <Icon icon={WarningFilled} size={12} className="text-warn-text" />
                      Contact not verified
                    </>
                  ) : (
                    <>
                      <Icon icon={CheckmarkFilled} size={12} className="text-success-text" />
                      Email and phone verified
                    </>
                  )}
                  <span aria-hidden>·</span>
                  {l.responseTime}
                </p>
              </div>
              <Button variant="secondary" icon={<Icon icon={Chat} />}>
                Message in HavenVerify
              </Button>
            </div>
          </div>

          <aside className="flex flex-col gap-4">
            <Card variant="outline" className="gap-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold">Verification</h2>
                <VerificationBadge state={l.verification} />
              </div>
              <p className="text-sm text-fg-2">{meta.meaning}</p>
              <KeyValues
                columns={2}
                items={[
                  { k: "Verified by", v: risky ? "Not yet" : l.verification === "document" ? "HavenVerify, document review" : "HavenVerify, automatic checks" },
                  { k: l.verifiedOn ? "Verified on" : "Last checked", v: fmtDate(l.verifiedOn ?? l.updated) },
                ]}
              />
              <ul className="flex flex-col gap-2">
                {l.notes.map((n) => (
                  <li key={n} className="flex items-start gap-2 text-sm">
                    <Icon icon={Checkmark} className="mt-0.5 text-success-text" />
                    {n}
                  </li>
                ))}
                {l.cautions?.map((c) => (
                  <li key={c} className="flex items-start gap-2 text-sm">
                    <Icon icon={WarningFilled} className="mt-0.5 text-warn-text" />
                    {c}
                  </li>
                ))}
              </ul>
              {risky && <Suggestion>Risk check: price far under the area median, reused photos and an unverified contact together match patterns in past scam reports.</Suggestion>}
            </Card>

            <Card className="gap-3">
              <div className="flex items-baseline justify-between">
                <p className="label">Applying costs {money(feeTotal(l), true)}</p>
                <span className="text-xs text-fg-3">Held, then charged at screening</span>
              </div>
              <Collapsible>
                <CollapsibleTrigger>See what it pays for</CollapsibleTrigger>
                <CollapsibleContent>
                  <div className="pt-2">
                    <FeeBreakdown listing={l} compact />
                  </div>
                </CollapsibleContent>
              </Collapsible>
            </Card>

            {suspended ? (
              <Button variant="secondary" size="lg" className="w-full" disabled>
                Applications closed
              </Button>
            ) : risky ? (
              <>
                <ReportDialog l={l} variant="outline" />
                <Button variant="secondary" size="lg" className="w-full">
                  Apply anyway
                </Button>
                <p className="text-xs text-fg-3">If you apply, your fee is still only held. You can dispute it in one step.</p>
              </>
            ) : (
              <>
                <Button size="lg" icon={<Icon icon={Security} />} className="w-full">
                  Apply safely
                </Button>
                <p className="text-center text-xs text-fg-3">Reuses your saved profile. Takes about 4 minutes.</p>
                <ReportDialog l={l} />
              </>
            )}
            {risky && (
              <details className="rounded-panel bg-surface p-4 text-sm">
                <summary className="cursor-pointer font-medium">Reports so far ({harbor.reports})</summary>
                <div className="pt-4">
                  <Timeline events={harbor.events} dense />
                </div>
              </details>
            )}
          </aside>
        </div>
      </div>
    </RenterShell>
  )
}

/* == 4. Account creation == */

export function AuthScreen() {
  const [agree, setAgree] = React.useState(true)
  const l = getListing("linden")
  return (
    <RenterShell active={null} signedOut>
      <div className="grid grid-cols-2 gap-0">
        <div className="flex flex-col items-center px-16 py-14">
          <div className="flex w-full max-w-md flex-col gap-6">
            <Tabs defaultValue="create">
              <TabsList>
                <TabsTrigger value="create">Create account</TabsTrigger>
                <TabsTrigger value="signin">Sign in</TabsTrigger>
              </TabsList>
              <TabsContent value="create" className="flex flex-col gap-4 pt-2">
                <div className="flex flex-col gap-1">
                  <h1 className="title-page">Create your renter profile</h1>
                  <p className="text-sm text-fg-2">Fill it once and reuse it for every application. You choose what each landlord sees.</p>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <TextField label="First name" defaultValue="Maya" autoComplete="given-name" />
                  <TextField label="Last name" defaultValue="Chen" autoComplete="family-name" />
                </div>
                <TextField label="Email" type="email" defaultValue="maya.chen@example.com" autoComplete="email" hint="We'll send a code to confirm it's you." />
                <TextField label="Password" type="password" autoComplete="new-password" hint="At least 12 characters." />
                <label className="flex items-start gap-3 text-sm text-fg-2">
                  <Checkbox checked={agree} onCheckedChange={setAgree} className="mt-0.5" />
                  <span>I agree to the Terms and the Fair Housing Notice. HavenVerify never sells my data.</span>
                </label>
                <Button size="lg" disabled={!agree}>
                  Create account and continue
                </Button>
                <p className="text-center text-xs text-fg-3">Already applied with HavenVerify? Sign in and your profile comes with you.</p>
              </TabsContent>
              <TabsContent value="signin" className="flex flex-col gap-4 pt-2">
                <h1 className="title-page">Welcome back</h1>
                <TextField label="Email" type="email" defaultValue="maya.chen@example.com" autoComplete="email" />
                <TextField label="Password" type="password" autoComplete="current-password" />
                <Button size="lg">Sign in</Button>
                <Button variant="link" className="self-center">
                  Email me a sign-in link instead
                </Button>
              </TabsContent>
            </Tabs>
          </div>
        </div>
        <div className="flex flex-col gap-6 bg-surface px-14 py-14">
          <p className="text-xs font-medium text-fg-3">You&apos;re applying to</p>
          <div className="flex gap-4 rounded-panel bg-page p-3">
            <PropertyPhoto seed={l.seed} className="h-24 w-36 shrink-0" />
            <div className="flex flex-col justify-center gap-1">
              <p className="label">
                {l.address}, {l.unit}
              </p>
              <p className="text-sm text-fg-3">
                {money(l.rent)}/mo · {bedsLabel(l.beds)} · {l.area}
              </p>
              <VerificationBadge state={l.verification} />
            </div>
          </div>
          <div className="flex flex-col gap-3">
            <p className="label">What happens next</p>
            <ol className="flex flex-col gap-3 text-sm text-fg-2">
              {["Fill in your profile: 5 short sections", "Add documents once: ID, pay stubs, references", `Review the ${money(feeTotal(l))} fee before anything is held`, "Track every step on your timeline"].map((s, i) => (
                <li key={s} className="flex items-center gap-3">
                  <span aria-hidden className="inline-flex size-6 items-center justify-center rounded-full bg-page text-xs font-semibold tabular-nums">
                    {i + 1}
                  </span>
                  {s}
                </li>
              ))}
            </ol>
          </div>
          <Notice tone="neutral" icon={Locked} title="Your documents stay yours">
            They&apos;re encrypted, shared only with landlords you apply to, and you can revoke access from Documents at any time.
          </Notice>
          <div className="mt-auto flex items-center gap-2 text-xs text-fg-3">
            <Icon icon={Calendar} size={12} />
            Prototype data. Nothing is sent anywhere.
          </div>
        </div>
      </div>
    </RenterShell>
  )
}
