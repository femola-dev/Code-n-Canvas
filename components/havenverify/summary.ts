import { type Listing, daysBetween, feeTotal, fmtShort, money } from "./data"
import type { Application, Dispute, TimelineEvent } from "./store"

// The status summary at the top of an application, written from the events, so it always says what is true now
// and what happens next. Never "Submitted" on its own: a time, a person and a next step every time.

export type Summary = { title: string; body: string; next: string; tone: "neutral" | "accent" | "success" | "warn" | "danger"; waitingOn: "you" | "landlord" | "havenverify" | "nobody" }

const last = (events: TimelineEvent[], type: TimelineEvent["type"]) => [...events].reverse().find((e) => e.type === type)

export function renterSummary(app: Application, listing: Listing, dispute?: Dispute): Summary {
  const first = listing.landlord.split(" ")[0]
  const fee = money(feeTotal(listing), true)
  if (dispute?.status === "resolved") {
    const refunded = app.fee === "refunded"
    return {
      title: refunded ? `Refund issued: ${money(dispute.amount, true)}` : "Your dispute was decided",
      body: refunded
        ? `HavenVerify reviewed case ${dispute.id} and refunded your fee on ${fmtShort(dispute.resolvedAt!)}. It reaches your card in 3 to 5 business days.`
        : `HavenVerify reviewed case ${dispute.id}. ${dispute.resolutionNote ?? ""}`,
      next: "Nothing more to do. The full decision is in the timeline below.",
      tone: refunded ? "success" : "neutral",
      waitingOn: "nobody",
    }
  }
  if (dispute) {
    return {
      title: "Your dispute is under review",
      body: `You opened case ${dispute.id} on ${fmtShort(dispute.opened)}. A person on the HavenVerify trust team has the full timeline, the payment record and the screening provider's log.`,
      next: "Expect a decision by Oct 21. Your fee stays frozen until then.",
      tone: "warn",
      waitingOn: "havenverify",
    }
  }
  const missed = last(app.events, "sla_missed")
  if (app.stage === "new" && missed) {
    const days = daysBetween(app.events.find((e) => e.type === "submitted")!.at)
    return {
      title: `${listing.company} hasn't opened your application`,
      body: `You applied ${days} days ago. Their stated response time is ${listing.sla} hours. The ${money(feeTotal(listing), true)} hold was released on Oct 16, so you weren't charged.`,
      next: "You can open a dispute for no response, or withdraw and apply elsewhere with the same profile.",
      tone: "warn",
      waitingOn: "landlord",
    }
  }
  switch (app.stage) {
    case "awaiting_docs": {
      const ask = last(app.events, "info_requested")
      return {
        title: `${first} needs one more document`,
        body: ask?.note ?? `${first} asked for more information.`,
        next: `Add it from Documents. ${first} can start screening once it's in, and your ${fee} is only charged then.`,
        tone: "warn",
        waitingOn: "you",
      }
    }
    case "reviewing":
      return last(app.events, "screening_completed")
        ? {
            title: `Screening finished. ${first} is deciding.`,
            body: `ClearCheck sent the report to you and ${first} on ${fmtShort(last(app.events, "screening_completed")!.at)}.`,
            next: `${first} usually decides within 2 days. You'll get an email and an update here.`,
            tone: "accent",
            waitingOn: "landlord",
          }
        : {
            title: `${first} is reviewing your application`,
            body: "Your documents are complete. Nothing has been charged yet.",
            next: `When ${first} starts screening, your ${fee} is charged and you'll see it here.`,
            tone: "neutral",
            waitingOn: "landlord",
          }
    case "screening": {
      const started = last(app.events, "screening_initiated")
      return {
        title: "Screening is running",
        body: `${started?.actor ?? first} started a credit and eviction check on ${started ? fmtShort(started.at) : "today"}. Your ${fee} was charged then.`,
        next: `Results usually take 1 business day. If there's no result within ${listing.sla} hours you can dispute the fee.`,
        tone: "accent",
        waitingOn: "landlord",
      }
    }
    case "approved":
      return {
        title: "You're approved",
        body: `${first} approved your application. The next step is the lease, which ${first} sends directly.`,
        next: "Never pay a deposit by wire, gift card or crypto. Pay only after you've signed.",
        tone: "success",
        waitingOn: "nobody",
      }
    case "declined":
      return {
        title: `${first} declined this application`,
        body: "Your screening report is yours to keep, and you can reuse it for 30 days.",
        next: "Your profile and documents are ready for your next application.",
        tone: "danger",
        waitingOn: "nobody",
      }
    case "waitlisted":
      return {
        title: "You're on the waitlist",
        body: `${first} will contact you if the unit opens up.`,
        next: "No further charge applies.",
        tone: "neutral",
        waitingOn: "landlord",
      }
    case "archived":
      return { title: "This application was archived", body: `${first} closed it.`, next: "No further charge applies.", tone: "neutral", waitingOn: "nobody" }
    default:
      return { title: `Sent to ${first}`, body: "Waiting for the landlord to open it.", next: `The response time is ${listing.sla} hours.`, tone: "neutral", waitingOn: "landlord" }
  }
}

/** What the landlord sees about the same application: the same facts, from the other side. */
export function landlordSummary(app: Application): Summary {
  switch (app.stage) {
    case "awaiting_docs":
      return { title: "Waiting on Maya", body: "You asked for her October pay stub on Oct 15.", next: "Screening can start now, or once it arrives. Starting it charges her fee.", tone: "warn", waitingOn: "you" }
    case "reviewing":
      return last(app.events, "screening_completed")
        ? { title: "Screening report ready", body: "ClearCheck returned the report. Maya has the same copy.", next: "Approve, decline or waitlist. Each decision is logged and sent to Maya.", tone: "accent", waitingOn: "you" }
        : { title: "Documents complete", body: "All 6 documents are in.", next: "Start screening when you're ready. Maya's fee is charged only then.", tone: "neutral", waitingOn: "you" }
    case "screening":
      return { title: "Screening is running", body: "ClearCheck has the request, ref CC-88214.", next: "Results usually take 1 business day.", tone: "accent", waitingOn: "nobody" }
    case "approved":
      return { title: "Approved", body: "Maya has been told.", next: "Send the lease from your own template.", tone: "success", waitingOn: "nobody" }
    case "declined":
      return { title: "Declined", body: "Maya has been told.", next: "No further action.", tone: "danger", waitingOn: "nobody" }
    default:
      return { title: "Reviewing", body: "", next: "", tone: "neutral", waitingOn: "you" }
  }
}
