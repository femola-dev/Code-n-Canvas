import type { Flow } from "../canvas/flows"

// How the HavenVerify screens connect on the Builds canvas: each role's journey in PRD order, then the cross-role
// links from scenarios A to D in the "Start here" card. Ids match the build ids in builds.tsx.

const id = (screen: string) => `havenverify-${screen}`

// Where each screen sits in the flow layout. Rows are roles: the renter journey, the renter's alternative listing
// under it, admin, then landlord. Columns follow the journeys, and each cross-role link lands in an empty column of
// the rows it passes, so no connector runs across a screen: Admin 17 sits under 3b, Fee review under Dispute.
const cells: [string, number, number][] = [
  ["start-here", 0, 0],
  ["renter-1-landing", 0, 1],
  ["renter-2-search-results", 0, 2],
  ["renter-3-listing-detail-document-verified", 0, 3],
  ["renter-3b-listing-detail-unverified-with-caution", 1, 3],
  ["renter-4-create-account", 0, 4],
  ["renter-5-profile-setup", 0, 5],
  ["renter-6-documents", 0, 6],
  ["renter-7-review-and-fee", 0, 7],
  ["renter-8-application-status", 0, 8],
  ["renter-9-open-a-dispute", 0, 9],
  ["admin-17-flagged-listings", 2, 3],
  ["admin-18-fee-dispute-review", 2, 9],
  ["admin-19-audit-log", 2, 10],
  ["landlord-10-onboarding", 3, 1],
  ["landlord-11-new-listing-wizard", 3, 2],
  ["landlord-12-listing-integrity", 3, 3],
  ["landlord-13-applicant-pipeline", 3, 4],
  ["landlord-14-applicant-detail-and-screening", 3, 5],
  ["landlord-15-screening-log", 3, 6],
  ["landlord-16-settings", 3, 7],
]

export const havenverifyGrid: Record<string, { row: number; column: number }> = Object.fromEntries(
  cells.map(([screen, row, column]) => [id(screen), { row, column }]),
)

const journey = (steps: string[]): Flow[] =>
  steps.slice(1).map((to, i) => ({ id: `journey-${steps[i]}--${to}`, from: id(steps[i]), to: id(to), kind: "journey" }))

const scenario = (from: string, to: string, label: string): Flow => ({
  id: `scenario-${from}--${to}`,
  from: id(from),
  to: id(to),
  kind: "scenario",
  label,
})

export const havenverifyFlows: Flow[] = [
  // Renter: search reaches either listing; both go on to sign up.
  ...journey(["renter-1-landing", "renter-2-search-results", "renter-3-listing-detail-document-verified", "renter-4-create-account"]),
  ...journey(["renter-2-search-results", "renter-3b-listing-detail-unverified-with-caution", "renter-4-create-account"]),
  ...journey([
    "renter-4-create-account",
    "renter-5-profile-setup",
    "renter-6-documents",
    "renter-7-review-and-fee",
    "renter-8-application-status",
    "renter-9-open-a-dispute",
  ]),
  ...journey([
    "landlord-10-onboarding",
    "landlord-11-new-listing-wizard",
    "landlord-12-listing-integrity",
    "landlord-13-applicant-pipeline",
    "landlord-14-applicant-detail-and-screening",
    "landlord-15-screening-log",
    "landlord-16-settings",
  ]),
  ...journey(["admin-17-flagged-listings", "admin-18-fee-dispute-review", "admin-19-audit-log"]),
  // B: a renter reports the unverified listing, and it lands in the admin queue.
  scenario("renter-3b-listing-detail-unverified-with-caution", "admin-17-flagged-listings", "Report this listing"),
  // C: a renter disputes the fee; the admin refunds it and the renter sees it in Applications.
  scenario("renter-9-open-a-dispute", "admin-18-fee-dispute-review", "Fee dispute D-1042"),
  scenario("admin-18-fee-dispute-review", "renter-8-application-status", "Refund issued"),
  // D: the landlord approves Maya, and her application status moves.
  scenario("landlord-14-applicant-detail-and-screening", "renter-8-application-status", "Approved"),
]
