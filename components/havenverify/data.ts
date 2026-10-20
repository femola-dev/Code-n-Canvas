// HavenVerify prototype data. Every name, address and amount is made up, and every date is fixed, so the screens
// render the same on the server and the client and never drift. "Now" in the prototype is Oct 20, 2026, 10:00 AM.

export const NOW = "2026-10-20T10:00:00"

export type Verification = "document" | "data" | "unverified"
export type FeeState = "not_charged" | "authorized" | "captured" | "refunded" | "disputed"
export type Stage = "new" | "reviewing" | "awaiting_docs" | "screening" | "approved" | "declined" | "waitlisted" | "archived"
export type Role = "renter" | "landlord" | "system" | "admin"

export type Listing = {
  id: string
  address: string
  unit: string
  area: string
  city: string
  rent: number
  deposit: number
  beds: number
  baths: number
  sqft: number
  type: string
  available: string
  verification: Verification
  updated: string
  verifiedOn?: string
  source: string
  landlord: string
  company: string
  responseTime: string
  photos: number
  /** The plain-language evidence behind the badge, in the order it was checked. */
  notes: string[]
  cautions?: string[]
  fees: { platform: number; screening: number; landlord: number }
  /** Hours the landlord has to start screening after an application is complete. */
  sla: number
  applicants: number
  views: number
  seed: number
}

export const listings: Listing[] = [
  {
    id: "linden",
    address: "418 Linden Ave",
    unit: "Unit 3B",
    area: "Park Slope",
    city: "Brooklyn, NY",
    rent: 3150,
    deposit: 3150,
    beds: 2,
    baths: 1,
    sqft: 860,
    type: "Apartment",
    available: "2026-11-01",
    verification: "document",
    updated: "2026-10-19T16:20:00",
    verifiedOn: "2026-10-12",
    source: "Posted by owner, Reyes Rentals",
    landlord: "Daniel Reyes",
    company: "Reyes Rentals",
    responseTime: "Usually replies within 6 hours",
    photos: 8,
    notes: [
      "Ownership deed matched the county record on Oct 12, 2026",
      "Landlord email and phone verified",
      "Address is a real, rentable unit",
      "No duplicate listings found",
    ],
    fees: { platform: 7, screening: 35, landlord: 0 },
    sla: 72,
    applicants: 7,
    views: 1284,
    seed: 0,
  },
  {
    id: "prospect",
    address: "15 Prospect Pl",
    unit: "Unit 1",
    area: "Prospect Heights",
    city: "Brooklyn, NY",
    rent: 3600,
    deposit: 3600,
    beds: 3,
    baths: 2,
    sqft: 1140,
    type: "Townhouse floor",
    available: "2026-12-01",
    verification: "document",
    updated: "2026-10-20T08:05:00",
    verifiedOn: "2026-10-03",
    source: "Posted by property manager, Harborline Residential",
    landlord: "Priya Nair",
    company: "Harborline Residential",
    responseTime: "Usually replies within 1 day",
    photos: 12,
    notes: ["Management agreement verified on Oct 3, 2026", "Company email verified", "No duplicate listings found"],
    fees: { platform: 7, screening: 35, landlord: 0 },
    sla: 72,
    applicants: 11,
    views: 2210,
    seed: 1,
  },
  {
    id: "bergen",
    address: "92 Bergen St",
    unit: "Apt 2",
    area: "Cobble Hill",
    city: "Brooklyn, NY",
    rent: 2780,
    deposit: 2780,
    beds: 1,
    baths: 1,
    sqft: 640,
    type: "Apartment",
    available: "2026-11-15",
    verification: "data",
    updated: "2026-10-18T11:40:00",
    source: "Posted by property manager, Harborline Residential",
    landlord: "Priya Nair",
    company: "Harborline Residential",
    responseTime: "Usually replies within 1 day",
    photos: 6,
    notes: ["Address format and unit checked", "Company email verified", "No duplicate listings found"],
    fees: { platform: 7, screening: 35, landlord: 0 },
    sla: 72,
    applicants: 4,
    views: 806,
    seed: 2,
  },
  {
    id: "court",
    address: "310 Court St",
    unit: "Apt 6A",
    area: "Carroll Gardens",
    city: "Brooklyn, NY",
    rent: 2950,
    deposit: 2950,
    beds: 2,
    baths: 1,
    sqft: 780,
    type: "Apartment",
    available: "2026-11-01",
    verification: "data",
    updated: "2026-10-17T09:15:00",
    source: "Posted by owner, Court Street Homes",
    landlord: "Alan Mercer",
    company: "Court Street Homes",
    responseTime: "Replies vary, 3 days on average",
    photos: 7,
    notes: ["Address format and unit checked", "Landlord phone verified", "No duplicate listings found"],
    fees: { platform: 7, screening: 31, landlord: 0 },
    sla: 72,
    applicants: 9,
    views: 1502,
    seed: 3,
  },
  {
    id: "mercer",
    address: "77 Mercer St",
    unit: "Studio 4F",
    area: "SoHo",
    city: "New York, NY",
    rent: 2450,
    deposit: 2450,
    beds: 0,
    baths: 1,
    sqft: 410,
    type: "Studio",
    available: "2026-11-01",
    verification: "data",
    updated: "2026-10-10T14:00:00",
    source: "Posted by agent, Northgate Lettings",
    landlord: "Grant Holloway",
    company: "Northgate Lettings",
    responseTime: "No replies in the last 14 days",
    photos: 5,
    notes: ["Address format and unit checked", "Agency email verified"],
    fees: { platform: 7, screening: 35, landlord: 13 },
    sla: 72,
    applicants: 23,
    views: 3920,
    seed: 4,
  },
  {
    id: "harbor",
    address: "220 Harbor St",
    unit: "#5",
    area: "Red Hook",
    city: "Brooklyn, NY",
    rent: 1650,
    deposit: 800,
    beds: 1,
    baths: 1,
    sqft: 600,
    type: "Apartment",
    available: "2026-10-22",
    verification: "unverified",
    updated: "2026-09-02T08:00:00",
    source: "Imported listing, contact by text only",
    landlord: "R. Tanner",
    company: "Private owner",
    responseTime: "No response history",
    photos: 3,
    notes: ["Address format checked"],
    cautions: [
      "Rent is 41% below similar 1-bedrooms in Red Hook ($2,790 median)",
      "2 of 3 photos also appear on another listing in Queens",
      "Landlord phone and email are not verified",
      "Not updated in 48 days",
    ],
    fees: { platform: 7, screening: 35, landlord: 0 },
    sla: 72,
    applicants: 0,
    views: 641,
    seed: 5,
  },
]

export const listing = (id: string) => listings.find((l) => l.id === id) ?? listings[0]

export const feeTotal = (l: Listing) => l.fees.platform + l.fees.screening + l.fees.landlord

/** An applicant in a landlord's pipeline. The first one, Maya, is driven by the shared store instead. */
export type Applicant = {
  id: string
  name: string
  stage: Stage
  income: number
  moveIn: string
  household: string
  docs: [number, number]
  fee: FeeState
  submitted: string
  flags?: string[]
}

export const applicants: Applicant[] = [
  { id: "maya", name: "Maya Chen", stage: "awaiting_docs", income: 8400, moveIn: "2026-11-01", household: "1 adult", docs: [5, 6], fee: "authorized", submitted: "2026-10-14T09:48:00" },
  { id: "andre", name: "Andre Williams", stage: "new", income: 7100, moveIn: "2026-11-15", household: "2 adults", docs: [6, 6], fee: "authorized", submitted: "2026-10-19T21:10:00" },
  { id: "sofia", name: "Sofia Alvarez", stage: "reviewing", income: 9800, moveIn: "2026-11-01", household: "2 adults, 1 cat", docs: [6, 6], fee: "authorized", submitted: "2026-10-17T13:22:00" },
  { id: "ken", name: "Ken Tanaka", stage: "screening", income: 11200, moveIn: "2026-12-01", household: "2 adults, 1 child", docs: [6, 6], fee: "captured", submitted: "2026-10-13T08:41:00" },
  { id: "rachel", name: "Rachel Kim", stage: "approved", income: 10500, moveIn: "2026-11-01", household: "1 adult", docs: [6, 6], fee: "captured", submitted: "2026-10-11T18:03:00" },
  { id: "liam", name: "Liam O'Connor", stage: "declined", income: 5900, moveIn: "2026-11-01", household: "1 adult", docs: [4, 6], fee: "captured", submitted: "2026-10-10T10:30:00", flags: ["Income under 2.5× rent"] },
  { id: "nadia", name: "Nadia Haddad", stage: "archived", income: 8800, moveIn: "2026-10-25", household: "1 adult", docs: [3, 6], fee: "not_charged", submitted: "2026-10-08T15:12:00" },
]

export type DocType = "Government ID" | "Pay stub" | "Employment letter" | "Bank statement" | "Reference letter" | "Other supporting file"

export const renterDocuments: { type: DocType; name: string; added: string; size: string; status: "verified" | "added" | "missing" | "requested" }[] = [
  { type: "Government ID", name: "drivers-license.jpg", added: "2026-10-14", size: "1.2 MB", status: "verified" },
  { type: "Pay stub", name: "paystub-september.pdf", added: "2026-10-14", size: "220 KB", status: "added" },
  { type: "Pay stub", name: "October pay stub", added: "", size: "", status: "requested" },
  { type: "Employment letter", name: "offer-letter-brightline.pdf", added: "2026-10-14", size: "180 KB", status: "added" },
  { type: "Bank statement", name: "statement-sept-2026.pdf", added: "2026-10-14", size: "640 KB", status: "added" },
  { type: "Reference letter", name: "reference-oak-street.pdf", added: "2026-10-14", size: "95 KB", status: "added" },
]

export type FlagCase = {
  id: string
  listingId: string
  title: string
  reason: string
  reports: number
  opened: string
  priority: "high" | "medium" | "low"
  status: "open" | "in_review" | "waiting" | "resolved"
  signals: string[]
}

export const flagCases: FlagCase[] = [
  { id: "F-2207", listingId: "harbor", title: "220 Harbor St, #5", reason: "Scam suspicion", reports: 4, opened: "2026-10-19T18:40:00", priority: "high", status: "open", signals: ["Price anomaly", "Reused photos", "Unverified contact"] },
  { id: "F-2205", listingId: "bergen", title: "92 Bergen St, Apt 2", reason: "Inaccurate price", reports: 1, opened: "2026-10-18T12:02:00", priority: "low", status: "open", signals: ["Rent changed twice"] },
  { id: "F-2201", listingId: "atlantic", title: "640 Atlantic Ave, #12", reason: "Duplicate listing", reports: 2, opened: "2026-10-17T09:15:00", priority: "medium", status: "in_review", signals: ["Same address, 2 posters"] },
  { id: "F-2196", listingId: "ocean", title: "18 Ocean Pkwy, Apt 3", reason: "Inaccurate availability", reports: 1, opened: "2026-10-15T16:48:00", priority: "low", status: "waiting", signals: ["Marked available, leased Oct 1"] },
  { id: "F-2188", listingId: "clinton", title: "5 Clinton St, Apt 9", reason: "Bad photos", reports: 1, opened: "2026-10-12T11:30:00", priority: "low", status: "resolved", signals: ["Photos of another unit"] },
]

export const people = {
  renter: { name: "Maya Chen", email: "maya.chen@example.com" },
  landlord: { name: "Daniel Reyes", company: "Reyes Rentals", units: 6 },
  manager: { name: "Priya Nair", company: "Harborline Residential", units: 220 },
  admin: { name: "Jordan Lee", team: "Trust operations" },
}

// Formatting, always in en-US and always from fixed strings, so server and client agree.
const dateFmt = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" })
const shortFmt = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" })
const timeFmt = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit" })

// A date-only string ("2026-11-01") is read as local midnight, not UTC midnight, so it never shows as the day before.
const parse = (iso: string) => new Date(iso.length === 10 ? `${iso}T00:00:00` : iso)

export const fmtDate = (iso: string) => dateFmt.format(parse(iso))
export const fmtShort = (iso: string) => shortFmt.format(parse(iso))
export const fmtTime = (iso: string) => timeFmt.format(parse(iso))
export const fmtStamp = (iso: string) => `${dateFmt.format(parse(iso))}, ${timeFmt.format(parse(iso))}`
export const money = (n: number, cents = false) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: cents ? 2 : 0, maximumFractionDigits: cents ? 2 : 0 }).format(n)

/** Calendar days between two fixed timestamps: yesterday evening is 1 day ago, not 0. */
export const daysBetween = (from: string, to: string = NOW) => {
  const day = (iso: string) => {
    const d = parse(iso)
    return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())
  }
  return Math.round((day(to) - day(from)) / 86_400_000)
}

export const bedsLabel = (beds: number) => (beds === 0 ? "Studio" : `${beds} bd`)
