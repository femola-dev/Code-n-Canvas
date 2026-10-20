"use client"

import * as React from "react"

import { CheckmarkFilled, Document, Edit, Icon, Information, Locked, Time, WarningFilled } from "@/components/lime/icon"
import { Badge } from "@/components/lime/ui/badge"
import { Button } from "@/components/lime/ui/button"
import { Card } from "@/components/lime/ui/card"
import { Checkbox } from "@/components/lime/ui/checkbox"
import { Dropzone } from "@/components/lime/ui/dropzone"
import { Field, FieldLabel } from "@/components/lime/ui/field"
import { List, ListIcon, ListItem } from "@/components/lime/ui/list"
import { Progress } from "@/components/lime/ui/progress"
import { Radio, RadioGroup } from "@/components/lime/ui/radio"
import { Segmented, SegmentedItem } from "@/components/lime/ui/segmented"
import { Separator } from "@/components/lime/ui/separator"
import { Switch } from "@/components/lime/ui/switch"
import { useToast } from "@/components/lime/ui/toast"
import { cn } from "@/lib/lime/utils"

import { bedsLabel, feeTotal, listing as getListing, money, renterDocuments } from "../data"
import { AreaField, SelectField, TextField } from "../forms"
import { RenterShell } from "../shells"
import { FeeBreakdown, FeeSchedule, Notice, PropertyPhoto, Source, StepBar, StepProgress, Suggestion, VerificationBadge } from "../ui"

const STEPS = ["Personal details", "Household and move-in", "Income and employment", "Rental history", "References and questions", "Documents", "Review and fee"]

const l = getListing("linden")

function ApplyLayout({ current, onStep, children, saved }: { current: number; onStep?: (i: number) => void; children: React.ReactNode; saved?: string }) {
  return (
    <RenterShell active="Applications">
      <div className="grid grid-cols-[280px_1fr] gap-10 px-8 py-6">
        <aside className="flex flex-col gap-5">
          <div className="flex gap-3 rounded-panel bg-surface p-3">
            <PropertyPhoto seed={l.seed} className="h-14 w-20 shrink-0" />
            <div className="flex min-w-0 flex-col gap-1">
              <p className="truncate text-sm font-medium">{l.address}</p>
              <p className="text-xs text-fg-3">
                {money(l.rent)}/mo · {bedsLabel(l.beds)}
              </p>
              <VerificationBadge state={l.verification} />
            </div>
          </div>
          <StepProgress steps={STEPS} current={current} onStep={onStep} />
          <p className="flex items-center gap-1.5 px-2 text-xs text-fg-3">
            <Icon icon={Time} size={12} />
            {saved ?? "Saved automatically at 10:02 AM"}
          </p>
        </aside>
        <div className="flex min-w-0 flex-col gap-6">
          <StepBar steps={STEPS} current={current} />
          {children}
        </div>
      </div>
    </RenterShell>
  )
}

/* == 5. Profile setup: the five reusable sections == */

export function ProfileFormScreen() {
  const [step, setStep] = React.useState(2)
  const [income, setIncome] = React.useState("8400")
  const [touched, setTouched] = React.useState(false)
  const [pets, setPets] = React.useState(false)
  const toast = useToast()
  const incomeNum = Number(income.replace(/[^0-9.]/g, ""))
  const incomeError = touched && !incomeNum ? "Enter your monthly income before tax, in dollars, such as 8400." : undefined
  const ratio = incomeNum ? incomeNum / l.rent : 0

  return (
    <ApplyLayout current={step} onStep={setStep}>
      <Notice tone="accent" title="We filled 4 of 5 sections from your saved profile">
        Check anything that changed since your last application. Edits here update your profile for next time too.
      </Notice>

      <Card variant="outline" className="gap-6 p-6">
        {step === 0 && (
          <>
            <h2 className="title-overlay">Personal details</h2>
            <div className="grid grid-cols-2 gap-4">
              <TextField label="Legal first name" defaultValue="Maya" source="system" hint="Matches your verified ID." />
              <TextField label="Legal last name" defaultValue="Chen" source="system" />
              <TextField label="Date of birth" defaultValue="03/14/1997" inputMode="numeric" source="system" />
              <TextField label="Phone" defaultValue="(347) 555-0142" type="tel" source="renter" />
              <TextField label="Email" defaultValue="maya.chen@example.com" type="email" source="system" className="col-span-2" />
              <TextField label="Current address" defaultValue="1210 Dean St, Apt 4R, Brooklyn, NY 11216" source="renter" className="col-span-2" />
            </div>
          </>
        )}
        {step === 1 && (
          <>
            <h2 className="title-overlay">Household and move-in</h2>
            <div className="grid grid-cols-2 gap-4">
              <TextField label="Move-in date" defaultValue="11/01/2026" hint={`The unit is available from Nov 1.`} />
              <Field>
                <FieldLabel>Lease length</FieldLabel>
                <Segmented aria-label="Lease length" defaultValue="12" fill>
                  <SegmentedItem value="6">6 months</SegmentedItem>
                  <SegmentedItem value="12">12 months</SegmentedItem>
                  <SegmentedItem value="18">18 months</SegmentedItem>
                </Segmented>
              </Field>
              <SelectField label="Adults, including you" defaultValue="1" options={["1", "2", "3", "4"].map((v) => ({ value: v, label: v }))} />
              <SelectField label="Children" defaultValue="0" options={["0", "1", "2", "3"].map((v) => ({ value: v, label: v }))} />
            </div>
            <label className="flex items-center justify-between gap-4 rounded-panel bg-surface p-4">
              <span className="flex flex-col">
                <span className="label">Pets</span>
                <span className="text-xs text-fg-3">Daniel allows cats and dogs under 40 lb.</span>
              </span>
              <Switch checked={pets} onCheckedChange={setPets} aria-label="I have pets" />
            </label>
            {pets && <TextField label="Tell Daniel about your pets" placeholder="One cat, 4 years old, indoor only" />}
          </>
        )}
        {step === 2 && (
          <>
            <div className="flex items-baseline justify-between">
              <h2 className="title-overlay">Income and employment</h2>
              <span className="text-xs text-fg-3">Proof comes in Documents</span>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <SelectField
                label="Employment status"
                defaultValue="full"
                options={[
                  { value: "full", label: "Employed full time" },
                  { value: "part", label: "Employed part time" },
                  { value: "self", label: "Self-employed" },
                  { value: "student", label: "Student" },
                  { value: "other", label: "Other income" },
                ]}
              />
              <TextField label="Employer" defaultValue="Brightline Health" source="renter" />
              <TextField label="Job title" defaultValue="Product designer" />
              <TextField label="Start date" defaultValue="06/02/2025" inputMode="numeric" />
              <TextField
                label="Monthly income before tax"
                value={income}
                onChange={(e) => setIncome(e.currentTarget.value)}
                onBlur={() => setTouched(true)}
                inputMode="decimal"
                error={incomeError}
                hint="Your gross pay, as it appears on your pay stub."
              />
              <div className="flex flex-col justify-end gap-2 rounded-panel bg-surface p-4">
                <div className="flex items-baseline justify-between text-sm">
                  <span className="text-fg-2">Income to rent</span>
                  <span className="font-semibold tabular-nums">{ratio ? `${ratio.toFixed(1)}×` : "—"}</span>
                </div>
                <Progress value={Math.min(ratio, 4)} max={4} label="Income to rent ratio" valueText={ratio ? `${ratio.toFixed(1)} times the rent` : "Not entered"} />
                <span className="text-xs text-fg-3">Shown to you only. Landlords see an income band, never a score.</span>
              </div>
            </div>
            <TextField label="Other income (optional)" placeholder="Freelance, benefits, support" hint="Add it if you'd like it counted. You'll be asked for proof." />
          </>
        )}
        {step === 3 && (
          <>
            <h2 className="title-overlay">Rental history</h2>
            <div className="grid grid-cols-2 gap-4">
              <TextField label="Current landlord or company" defaultValue="Oak Street Properties" />
              <TextField label="Their phone or email" defaultValue="leasing@oakstreet.example.com" />
              <TextField label="Monthly rent" defaultValue="$2,400" />
              <TextField label="Lived there since" defaultValue="08/2023" />
            </div>
            <AreaField label="Why are you moving?" defaultValue="Moving closer to work and want a second bedroom for an office." />
            <label className="flex items-center gap-3 text-sm">
              <Checkbox defaultChecked />
              Daniel may contact my current landlord for a reference
            </label>
          </>
        )}
        {step === 4 && (
          <>
            <h2 className="title-overlay">References and questions</h2>
            <div className="grid grid-cols-3 gap-4">
              <TextField label="Reference name" defaultValue="Sam Okafor" />
              <SelectField label="Relationship" defaultValue="manager" options={[{ value: "manager", label: "Manager" }, { value: "landlord", label: "Past landlord" }, { value: "other", label: "Other" }]} />
              <TextField label="Phone or email" defaultValue="sam.okafor@example.com" />
            </div>
            <Separator />
            <div className="flex flex-col gap-1">
              <p className="label">Questions from Daniel</p>
              <p className="text-xs text-fg-3">Added by the landlord for this listing only.</p>
            </div>
            <Field>
              <FieldLabel>Do you need parking?</FieldLabel>
              <RadioGroup defaultValue="no" className="flex-row gap-6">
                <label className="flex items-center gap-2 text-sm">
                  <Radio value="yes" />
                  Yes
                </label>
                <label className="flex items-center gap-2 text-sm">
                  <Radio value="no" />
                  No
                </label>
              </RadioGroup>
            </Field>
            <AreaField label="Anything you'd like Daniel to know?" placeholder="Optional" />
          </>
        )}
        <div className="flex items-center justify-between border-t border-line pt-5">
          <Button variant="ghost" onClick={() => toast.show({ title: "Saved. Pick up where you left off from Applications." })}>
            Save and finish later
          </Button>
          <div className="flex gap-2">
            <Button variant="secondary" disabled={step === 0} onClick={() => setStep((s) => Math.max(0, s - 1))}>
              Back
            </Button>
            <Button
              onClick={() => {
                if (step === 2 && !incomeNum) {
                  setTouched(true)
                  return
                }
                setStep((s) => Math.min(4, s + 1))
              }}
            >
              {step === 4 ? "Continue to documents" : "Continue"}
            </Button>
          </div>
        </div>
      </Card>
    </ApplyLayout>
  )
}

/* == 6. Documents == */

type PickedDoc = { name: string; type: string; size: string; suggested?: string; include: boolean; status: "verified" | "added" }

const guidance: Record<string, string> = {
  "Government ID": "A driver's license, passport or state ID. Both sides, all four corners visible.",
  "Pay stub": "Your 2 most recent. Name, employer, pay period and gross pay must be readable.",
  "Employment letter": "On letterhead, with your title, start date and salary. Under 90 days old.",
  "Bank statement": "Your most recent month. You can cover account numbers.",
  "Reference letter": "From a past landlord or manager, with their contact details.",
}

export function DocumentsStepScreen() {
  const [docs, setDocs] = React.useState<PickedDoc[]>(() =>
    renterDocuments
      .filter((d) => d.status !== "requested")
      .map((d) => ({ name: d.name, type: d.type, size: d.size, include: true, status: d.status === "verified" ? "verified" : "added" })),
  )
  const [rejected, setRejected] = React.useState<string | null>(null)
  const types = Object.keys(guidance)
  const covered = types.filter((t) => docs.some((d) => d.type === t && d.include)).length

  function onFiles(files: File[]) {
    setRejected(null)
    setDocs((prev) => [
      ...prev,
      ...files.map((f) => ({
        name: f.name,
        type: /pay|stub/i.test(f.name) ? "Pay stub" : /bank|statement/i.test(f.name) ? "Bank statement" : "Other supporting file",
        size: `${Math.max(1, Math.round(f.size / 1024))} KB`,
        suggested: /pay|stub/i.test(f.name) ? "Looks like a pay stub for Oct 1 to Oct 15, 2026" : "We couldn't tell what this is. Pick a type.",
        include: true,
        status: "added" as const,
      })),
    ])
  }

  return (
    <ApplyLayout current={5}>
      <div className="grid grid-cols-[1fr_340px] gap-8">
        <div className="flex flex-col gap-5">
          <div className="flex items-end justify-between">
            <div className="flex flex-col gap-1">
              <h2 className="title-overlay">Documents</h2>
              <p className="text-sm text-fg-2">From your vault. Choose what Daniel sees for this application.</p>
            </div>
            <span className="text-sm text-fg-2 tabular-nums">
              {covered} of {types.length} types included
            </span>
          </div>
          <Progress value={covered} max={types.length} label="Document types included" valueText={`${covered} of ${types.length}`} />
          <List variant="grouped">
            {docs.map((d, i) => (
              <ListItem
                key={`${d.name}-${i}`}
                leading={<ListIcon icon={Document} tone={d.status === "verified" ? "success" : "neutral"} />}
                title={d.name}
                description={
                  <span className="inline-flex items-center gap-2">
                    {d.type} · {d.size}
                    {d.status === "verified" && (
                      <span className="inline-flex items-center gap-1 text-success-text">
                        <Icon icon={CheckmarkFilled} size={12} />
                        Verified by HavenVerify
                      </span>
                    )}
                  </span>
                }
                trailing={
                  <Switch
                    aria-label={`Include ${d.name} in this application`}
                    checked={d.include}
                    onCheckedChange={(v) => setDocs((prev) => prev.map((p, j) => (j === i ? { ...p, include: v } : p)))}
                  />
                }
              />
            ))}
          </List>
          {docs
            .filter((d) => d.suggested)
            .map((d) => (
              <Suggestion key={d.name}>
                <div className="flex items-center justify-between gap-4">
                  <span>
                    <span className="font-medium">{d.name}:</span> {d.suggested}
                  </span>
                  <Badge variant="outline">Filed as {d.type}</Badge>
                </div>
              </Suggestion>
            ))}
          <Dropzone
            accept="image/*,.pdf"
            multiple
            maxSize={10 * 1024 * 1024}
            title="Add another document"
            hint="JPG, PNG or PDF, up to 10 MB each. We'll suggest the type, you confirm it."
            onFiles={onFiles}
            onReject={(r) => setRejected(r.map((x) => `${x.file.name}: ${x.reason === "size" ? "over 10 MB" : "not a JPG, PNG or PDF"}`).join(", "))}
          />
          {rejected && (
            <Notice tone="danger" title="Some files weren't added">
              {rejected}. Try a smaller scan or a photo saved as JPG.
            </Notice>
          )}
          <div className="flex justify-end gap-2 border-t border-line pt-5">
            <Button variant="secondary">Back</Button>
            <Button>Review application</Button>
          </div>
        </div>
        <aside className="flex flex-col gap-3">
          <p className="label">What a good document shows</p>
          {types.map((t) => {
            const has = docs.some((d) => d.type === t && d.include)
            return (
              <div key={t} className="flex gap-3 rounded-panel bg-surface p-3">
                <Icon icon={has ? CheckmarkFilled : WarningFilled} className={cn("mt-0.5", has ? "text-success-text" : "text-warn-text")} label={has ? "Included" : "Missing"} />
                <div className="flex flex-col gap-0.5">
                  <span className="text-sm font-medium">{t}</span>
                  <span className="text-xs text-fg-3">{guidance[t]}</span>
                </div>
              </div>
            )
          })}
          <p className="flex items-start gap-2 px-1 text-xs text-fg-3">
            <Icon icon={Locked} size={12} className="mt-0.5" />
            Daniel can view these until he decides, then access ends automatically.
          </p>
        </aside>
      </div>
    </ApplyLayout>
  )
}

/* == 7. Review and fee confirmation == */

export function ReviewPayScreen() {
  const [checks, setChecks] = React.useState([false, false, false])
  const [state, setState] = React.useState<"idle" | "pending" | "done">("idle")
  const all = checks.every(Boolean)
  const total = money(feeTotal(l), true)

  if (state === "done") {
    return (
      <ApplyLayout current={6} saved="Submitted Oct 20, 10:04 AM">
        <Card variant="outline" className="items-start gap-5 p-8">
          <span aria-hidden className="inline-flex size-12 items-center justify-center rounded-full bg-success-tint text-success-text">
            <Icon icon={CheckmarkFilled} size={24} />
          </span>
          <div className="flex flex-col gap-1">
            <h2 className="title-overlay">Sent to Daniel Reyes</h2>
            <p className="text-sm text-fg-2">Oct 20, 2026 at 10:04 AM · Application A-31877</p>
          </div>
          <ol className="flex flex-col gap-3 text-sm">
            <li className="flex gap-3">
              <Icon icon={Locked} className="mt-0.5 text-fg-3" />
              <span>
                <span className="font-medium">Right now:</span> {total} is held on your Visa ending 4417. Nothing is charged.
              </span>
            </li>
            <li className="flex gap-3">
              <Icon icon={Time} className="mt-0.5 text-fg-3" />
              <span>
                <span className="font-medium">Within 72 hours:</span> Daniel opens your application and may start screening. That&apos;s when the fee is charged.
              </span>
            </li>
            <li className="flex gap-3">
              <Icon icon={Information} className="mt-0.5 text-fg-3" />
              <span>
                <span className="font-medium">Every step</span> shows on your timeline with a time and a name, and we email you when it changes.
              </span>
            </li>
          </ol>
          <div className="flex gap-2">
            <Button>See application status</Button>
            <Button variant="secondary" onClick={() => setState("idle")}>
              Back to review
            </Button>
          </div>
        </Card>
      </ApplyLayout>
    )
  }

  const sections = [
    { title: "Personal details", body: "Maya Chen · born Mar 14, 1997 · (347) 555-0142" },
    { title: "Household and move-in", body: "1 adult, no pets · move in Nov 1, 2026 · 12-month lease" },
    { title: "Income and employment", body: "Product designer at Brightline Health · $8,400/mo before tax" },
    { title: "Rental history", body: "1210 Dean St since Aug 2023 · $2,400/mo · Oak Street Properties" },
    { title: "References and questions", body: "Sam Okafor, manager · no parking needed" },
    { title: "Documents", body: "5 documents: ID (verified), pay stub, employment letter, bank statement, reference" },
  ]
  const confirmations = [
    `I understand ${total} is held now and charged only when Daniel starts screening.`,
    "My information is accurate, and I agree to a credit and eviction check by ClearCheck.",
    "I'll never pay a deposit or fee outside HavenVerify before I sign a lease.",
  ]

  return (
    <ApplyLayout current={6}>
      <div className="grid grid-cols-[1fr_420px] gap-8">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <h2 className="title-overlay">Review your application</h2>
            <p className="text-sm text-fg-2">This is exactly what Daniel will see.</p>
          </div>
          <List variant="grouped">
            {sections.map((s) => (
              <ListItem key={s.title} title={s.title} description={s.body} trailing={<Button variant="ghost" size="sm" icon={<Icon icon={Edit} />}>Edit</Button>} />
            ))}
          </List>
          <Card className="gap-3">
            <p className="label">What happens after you submit</p>
            <ul className="flex flex-col gap-2 text-sm text-fg-2">
              <li>
                <span className="font-medium text-fg">Immediately:</span> Daniel gets your package and {total} is held, not charged.
              </li>
              <li>
                <span className="font-medium text-fg">Screening:</span> only Daniel can start it, and only after he&apos;s opened your application. The charge happens then.
              </li>
              <li>
                <span className="font-medium text-fg">Tracking:</span> every view, request and decision appears in Applications with a time and a name.
              </li>
              <li>
                <span className="font-medium text-fg">Disputes:</span> if nothing happens within 72 hours, or you&apos;re charged without screening, open a dispute from the application in one step. A person reviews it within 1 business day.
              </li>
            </ul>
          </Card>
        </div>
        <aside className="flex flex-col gap-4">
          <Card variant="outline" className="gap-4">
            <div className="flex items-baseline justify-between">
              <h2 className="text-base font-semibold">Application fee</h2>
              <Source from="system" />
            </div>
            <FeeBreakdown listing={l} />
            <Separator />
            <p className="label">When the money moves</p>
            <FeeSchedule listing={l} />
          </Card>
          <div className="flex flex-col gap-3">
            {confirmations.map((c, i) => (
              <label key={c} className="flex items-start gap-3 text-sm">
                <Checkbox checked={checks[i]} onCheckedChange={(v) => setChecks((prev) => prev.map((p, j) => (j === i ? v : p)))} className="mt-0.5" />
                {c}
              </label>
            ))}
          </div>
          <div className="flex items-center justify-between rounded-panel bg-surface p-3 text-sm">
            <span className="text-fg-2">Pay with</span>
            <span className="font-medium">Visa ending 4417</span>
          </div>
          <Button
            size="lg"
            className="w-full"
            disabled={!all}
            pending={state === "pending"}
            onClick={() => {
              setState("pending")
              window.setTimeout(() => setState("done"), 900)
            }}
          >
            {`Submit and hold ${total}`}
          </Button>
          {!all && <p className="text-center text-xs text-fg-3">Tick all three to continue.</p>}
        </aside>
      </div>
    </ApplyLayout>
  )
}
