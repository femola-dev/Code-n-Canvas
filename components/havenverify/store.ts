"use client"

import * as React from "react"

import type { FeeState, Role, Stage } from "./data"

// One shared record for the prototype, so the renter, the landlord and the admin see the same workflow: a landlord
// who starts screening moves the renter's timeline, and a refund an admin issues shows on the renter's dashboard.
// It lives in memory only and starts from the same seed on every load. Time moves on a fixed clock: each action
// lands a few minutes after the one before, starting at the prototype's "now".

export type EventType =
  | "started"
  | "submitted"
  | "fee_authorized"
  | "viewed"
  | "info_requested"
  | "docs_added"
  | "screening_initiated"
  | "fee_captured"
  | "screening_completed"
  | "approved"
  | "declined"
  | "waitlisted"
  | "archived"
  | "sla_missed"
  | "fee_released"
  | "fee_refunded"
  | "dispute_opened"
  | "dispute_response"
  | "dispute_resolved"
  | "listing_reported"
  | "verification_changed"
  | "listing_suspended"
  | "note"

export type TimelineEvent = {
  id: string
  type: EventType
  role: Role
  actor: string
  at: string
  note?: string
  /** Internal events show to admins only, such as a trust note. */
  internal?: boolean
}

export type AppId = "linden" | "mercer" | "court"

export type Application = { id: AppId; listingId: string; stage: Stage; fee: FeeState; events: TimelineEvent[] }

export type DisputeType = "fake_listing" | "inaccurate_listing" | "no_screening" | "no_response"
export type DisputeOutcome = "dismissed" | "renter_favor" | "landlord_favor" | "refund_issued" | "listing_suspended"

export type Dispute = {
  id: string
  appId: AppId
  type: DisputeType
  reason: string
  amount: number
  opened: string
  status: "open" | "waiting" | "resolved"
  outcome?: DisputeOutcome
  resolvedAt?: string
  resolutionNote?: string
}

export type FlagOutcome = "clear" | "warning" | "suspend" | "request_info"

export type State = {
  apps: Record<AppId, Application>
  disputes: Dispute[]
  harbor: { reports: number; status: "live" | "warning" | "suspended" | "cleared" | "info_requested"; events: TimelineEvent[] }
  clock: number
}

const ev = (id: string, type: EventType, role: Role, actor: string, at: string, note?: string, internal?: boolean): TimelineEvent => ({
  id,
  type,
  role,
  actor,
  at,
  note,
  internal,
})

function seed(): State {
  return {
    clock: 0,
    apps: {
      linden: {
        id: "linden",
        listingId: "linden",
        stage: "awaiting_docs",
        fee: "authorized",
        events: [
          ev("l1", "started", "renter", "Maya Chen", "2026-10-14T09:12:00", "Reused her saved HavenVerify profile"),
          ev("l2", "submitted", "renter", "Maya Chen", "2026-10-14T09:48:00", "Application package with 5 documents"),
          ev("l3", "fee_authorized", "system", "HavenVerify", "2026-10-14T09:48:00", "$42.00 held on Visa ending 4417. Nothing charged yet."),
          ev("l4", "viewed", "landlord", "Daniel Reyes", "2026-10-15T19:30:00"),
          ev("l5", "info_requested", "landlord", "Daniel Reyes", "2026-10-15T19:34:00", "Please add your October pay stub. September is on file, but your employer changed pay dates."),
        ],
      },
      mercer: {
        id: "mercer",
        listingId: "mercer",
        stage: "screening",
        fee: "disputed",
        events: [
          ev("m1", "started", "renter", "Maya Chen", "2026-10-02T10:05:00"),
          ev("m2", "submitted", "renter", "Maya Chen", "2026-10-02T10:31:00"),
          ev("m3", "fee_authorized", "system", "HavenVerify", "2026-10-02T10:31:00", "$55.00 held on Visa ending 4417"),
          ev("m4", "screening_initiated", "landlord", "Grant Holloway", "2026-10-03T08:02:00", "Marked as started with provider ClearCheck"),
          ev("m5", "fee_captured", "system", "HavenVerify", "2026-10-03T08:02:00", "$55.00 charged when screening was marked as started"),
          ev("m6", "sla_missed", "system", "HavenVerify", "2026-10-06T08:02:00", "No screening result 72 hours after it was marked as started. ClearCheck has no request for this applicant."),
          ev("m7", "dispute_opened", "renter", "Maya Chen", "2026-10-14T17:20:00", "Fee charged but no screening run"),
          ev("m8", "note", "admin", "Jordan Lee", "2026-10-15T09:10:00", "Asked Northgate Lettings for their screening reference. Reply due Oct 20.", true),
        ],
      },
      court: {
        id: "court",
        listingId: "court",
        stage: "new",
        fee: "not_charged",
        events: [
          ev("c1", "started", "renter", "Maya Chen", "2026-10-09T12:40:00"),
          ev("c2", "submitted", "renter", "Maya Chen", "2026-10-09T13:02:00"),
          ev("c3", "fee_authorized", "system", "HavenVerify", "2026-10-09T13:02:00", "$38.00 held on Visa ending 4417"),
          ev("c4", "sla_missed", "system", "HavenVerify", "2026-10-12T13:02:00", "Court Street Homes hasn't opened the application within 72 hours"),
          ev("c5", "fee_released", "system", "HavenVerify", "2026-10-16T13:02:00", "Hold released after 7 days with no screening. You were not charged."),
        ],
      },
    },
    disputes: [
      {
        id: "D-1042",
        appId: "mercer",
        type: "no_screening",
        reason:
          "I was charged $55 on Oct 3 when Northgate marked screening as started. Two weeks later there's no result, ClearCheck says they never got a request, and nobody has answered my two messages.",
        amount: 55,
        opened: "2026-10-14T17:20:00",
        status: "open",
      },
    ],
    harbor: {
      reports: 4,
      status: "live",
      events: [
        ev("h1", "listing_reported", "renter", "Renter, anonymous", "2026-10-11T20:14:00", "Asked me to pay a deposit by Zelle before a viewing"),
        ev("h2", "listing_reported", "renter", "Renter, anonymous", "2026-10-16T09:02:00", "Same photos as an apartment in Astoria"),
        ev("h3", "listing_reported", "renter", "Renter, anonymous", "2026-10-18T22:47:00", "Price is too good to be true"),
        ev("h4", "listing_reported", "renter", "Renter, anonymous", "2026-10-19T18:40:00", "Landlord won't do a video call"),
        ev("h5", "note", "system", "HavenVerify risk check", "2026-10-19T18:41:00", "Suggested: price 41% under the area median and 2 reused photos. Advisory only.", true),
      ],
    },
  }
}

let state = seed()
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())

/** The next fixed timestamp after the seed's "now": 10:00 AM, then 6 minutes later for each action. */
function tick() {
  state = { ...state, clock: state.clock + 1 }
  const d = new Date("2026-10-20T10:00:00")
  d.setMinutes(d.getMinutes() + state.clock * 6)
  const pad = (n: number) => String(n).padStart(2, "0")
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:00`
}

let counter = 0
const nextId = () => `e${++counter}`

function update(appId: AppId, change: (app: Application, at: string) => Partial<Application> & { add?: TimelineEvent[] }) {
  const at = tick()
  const app = state.apps[appId]
  const { add = [], ...rest } = change(app, at)
  state = { ...state, apps: { ...state.apps, [appId]: { ...app, ...rest, events: [...app.events, ...add] } } }
  emit()
}

const DANIEL = "Daniel Reyes"

export const actions = {
  reset() {
    state = seed()
    emit()
  },
  /** The renter adds the document the landlord asked for. */
  addRequestedDoc() {
    update("linden", (_, at) => ({
      stage: "reviewing",
      add: [ev(nextId(), "docs_added", "renter", "Maya Chen", at, "Added paystub-october.pdf")],
    }))
  },
  requestInfo(note: string) {
    update("linden", (_, at) => ({ stage: "awaiting_docs", add: [ev(nextId(), "info_requested", "landlord", DANIEL, at, note)] }))
  },
  /** Starting screening is the only way to charge the fee, and it always writes both events. */
  startScreening() {
    update("linden", (app, at) => ({
      stage: "screening",
      fee: "captured",
      add: [
        ev(nextId(), "screening_initiated", "landlord", DANIEL, at, "Credit and eviction check with ClearCheck, ref CC-88214"),
        ...(app.fee === "authorized" ? [ev(nextId(), "fee_captured", "system", "HavenVerify", at, "$42.00 charged now that screening has started")] : []),
      ],
    }))
  },
  completeScreening() {
    update("linden", (_, at) => ({
      stage: "reviewing",
      add: [ev(nextId(), "screening_completed", "system", "ClearCheck", at, "Report ready. Shared with Maya and Daniel.")],
    }))
  },
  decide(decision: "approved" | "declined" | "waitlisted", note?: string) {
    update("linden", (_, at) => ({ stage: decision, add: [ev(nextId(), decision, "landlord", DANIEL, at, note)] }))
  },
  archive() {
    update("linden", (_, at) => ({ stage: "archived", add: [ev(nextId(), "archived", "landlord", DANIEL, at)] }))
  },
  openDispute(appId: AppId, type: DisputeType, reason: string, amount: number) {
    const id = `D-${1042 + state.disputes.length}`
    update(appId, (app, at) => ({
      fee: app.fee === "captured" ? "disputed" : app.fee,
      add: [ev(nextId(), "dispute_opened", "renter", "Maya Chen", at, `${disputeLabels[type]}. Case ${id}.`)],
    }))
    state = {
      ...state,
      disputes: [...state.disputes, { id, appId, type, reason, amount, opened: state.apps[appId].events.at(-1)!.at, status: "open" }],
    }
    emit()
    return id
  },
  resolveDispute(id: string, outcome: DisputeOutcome, note: string) {
    const dispute = state.disputes.find((d) => d.id === id)
    if (!dispute) return
    update(dispute.appId, (app, at) => {
      const refund = dispute.amount > 0 && (outcome === "refund_issued" || outcome === "renter_favor")
      return {
        fee: refund ? "refunded" : app.fee === "disputed" ? "captured" : app.fee,
        add: [
          ev(nextId(), "dispute_resolved", "admin", "Jordan Lee", at, `${outcomeLabels[outcome]}. ${note}`.trim()),
          ...(refund ? [ev(nextId(), "fee_refunded", "system", "HavenVerify", at, `${"$" + dispute.amount.toFixed(2)} back to Visa ending 4417, 3 to 5 business days`)] : []),
        ],
      }
    })
    const at = state.apps[dispute.appId].events.at(-1)!.at
    state = {
      ...state,
      disputes: state.disputes.map((d) => (d.id === id ? { ...d, status: "resolved", outcome, resolvedAt: at, resolutionNote: note } : d)),
    }
    emit()
  },
  reportListing(reason: string, detail: string) {
    const at = tick()
    state = {
      ...state,
      harbor: {
        ...state.harbor,
        reports: state.harbor.reports + 1,
        events: [...state.harbor.events, ev(nextId(), "listing_reported", "renter", "Maya Chen", at, detail ? `${reason}: ${detail}` : reason)],
      },
    }
    emit()
  },
  resolveFlag(outcome: FlagOutcome, note: string) {
    const at = tick()
    const status = ({ clear: "cleared", warning: "warning", suspend: "suspended", request_info: "info_requested" } as const)[outcome]
    state = {
      ...state,
      harbor: {
        ...state.harbor,
        status,
        events: [...state.harbor.events, ev(nextId(), outcome === "suspend" ? "listing_suspended" : "verification_changed", "admin", "Jordan Lee", at, `${flagOutcomeLabels[outcome]}. ${note}`.trim())],
      },
    }
    emit()
  },
}

export const disputeLabels: Record<DisputeType, string> = {
  fake_listing: "Listing seems fake",
  inaccurate_listing: "Listing data is inaccurate",
  no_screening: "Fee charged but no screening run",
  no_response: "No response after the stated time",
}

export const outcomeLabels: Record<DisputeOutcome, string> = {
  dismissed: "Dismissed",
  renter_favor: "Resolved in renter's favor",
  landlord_favor: "Resolved in landlord's favor",
  refund_issued: "Refund issued",
  listing_suspended: "Listing suspended",
}

export const flagOutcomeLabels: Record<FlagOutcome, string> = {
  clear: "Cleared, no issue found",
  warning: "Warning shown on listing",
  suspend: "Listing suspended",
  request_info: "More information requested from landlord",
}

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}
const serverState = seed()

/** The whole record. It is replaced, never mutated, so the snapshot is stable until an action runs. */
export function useHaven(): State {
  return React.useSyncExternalStore(
    subscribe,
    () => state,
    () => serverState,
  )
}
