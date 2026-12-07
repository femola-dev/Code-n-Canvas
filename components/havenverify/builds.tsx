"use client"

import { Renew, Icon } from "@/components/lime/icon"
import { Button } from "@/components/lime/ui/button"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/lime/ui/card"

import type { Build } from "../canvas/builds"
import { AuditScreen, DisputeReviewScreen, FlagQueueScreen } from "./screens/admin"
import { ApplicantDetailScreen, ListingIntegrityScreen, ListingWizardScreen, OnboardingScreen, PipelineScreen, ScreeningLogScreen, SettingsScreen } from "./screens/landlord"
import { DocumentsStepScreen, ProfileFormScreen, ReviewPayScreen } from "./screens/renter-apply"
import { AuthScreen, LandingScreen, ListingDetailScreen, SearchScreen } from "./screens/renter-discover"
import { DashboardScreen, DisputeScreen } from "./screens/renter-track"
import { actions } from "./store"

// HavenVerify V1, built with Lime. One build per screen in the PRD (section 16), in the order of the renter, landlord
// and admin journeys. The screens share one in-memory record, so an action on one shows on the others.

function Guide() {
  const scenarios = [
    ["A · Safe application", "Landing → Search → Listing 418 Linden → Sign up → Profile → Documents → Review and fee → Applications"],
    ["B · Suspicious listing", "Listing 220 Harbor St → Report this listing → Admin: Flagged listings → Record decision"],
    ["C · Fee dispute", "Applications → 77 Mercer St → Admin: Fee dispute D-1042 → Issue refund → back to Applications"],
    ["D · Landlord review", "New listing → Pipeline → Maya Chen → Start screening → Simulate report → Approve, then check Applications"],
  ]
  return (
    <div className="flex flex-col gap-4 p-6">
      <Card variant="outline" className="gap-4">
        <CardHeader>
          <CardTitle>HavenVerify prototype</CardTitle>
          <CardDescription>
            The PRD&apos;s 19 V1 screens, built only from Lime components and tokens. Renter, landlord and admin share one record:
            start screening on Maya&apos;s applicant page and her Applications timeline, the pipeline, the screening log and the audit log all move.
          </CardDescription>
        </CardHeader>
        <ol className="flex flex-col gap-3">
          {scenarios.map(([t, d]) => (
            <li key={t} className="flex flex-col gap-0.5">
              <span className="label">{t}</span>
              <span className="text-sm text-fg-2">{d}</span>
            </li>
          ))}
        </ol>
        <Button variant="secondary" icon={<Icon icon={Renew} />} className="self-start" onClick={() => actions.reset()}>
          Reset demo data
        </Button>
      </Card>
    </div>
  )
}

const screen = (id: string, title: string, node: React.ReactNode): Build => ({ id: `havenverify-${id}`, title: `HavenVerify · ${title}`, system: "lime", width: 1440, node })

export const havenverifyBuilds: Build[] = [
  { id: "havenverify-start-here", title: "HavenVerify · Start here", system: "lime", node: <Guide /> },
  screen("renter-1-landing", "Renter 1 · Landing", <LandingScreen />),
  screen("renter-2-search-results", "Renter 2 · Search results", <SearchScreen />),
  screen("renter-3-listing-detail-document-verified", "Renter 3 · Listing detail, document verified", <ListingDetailScreen id="linden" />),
  screen("renter-3b-listing-detail-unverified-with-caution", "Renter 3b · Listing detail, unverified with caution", <ListingDetailScreen id="harbor" />),
  screen("renter-4-create-account", "Renter 4 · Create account", <AuthScreen />),
  screen("renter-5-profile-setup", "Renter 5 · Profile setup", <ProfileFormScreen />),
  screen("renter-6-documents", "Renter 6 · Documents", <DocumentsStepScreen />),
  screen("renter-7-review-and-fee", "Renter 7 · Review and fee", <ReviewPayScreen />),
  screen("renter-8-application-status", "Renter 8 · Application status", <DashboardScreen />),
  screen("renter-9-open-a-dispute", "Renter 9 · Open a dispute", <DisputeScreen />),
  screen("landlord-10-onboarding", "Landlord 10 · Onboarding", <OnboardingScreen />),
  screen("landlord-11-new-listing-wizard", "Landlord 11 · New listing wizard", <ListingWizardScreen />),
  screen("landlord-12-listing-integrity", "Landlord 12 · Listing integrity", <ListingIntegrityScreen />),
  screen("landlord-13-applicant-pipeline", "Landlord 13 · Applicant pipeline", <PipelineScreen />),
  screen("landlord-14-applicant-detail-and-screening", "Landlord 14 · Applicant detail and screening", <ApplicantDetailScreen />),
  screen("landlord-15-screening-log", "Landlord 15 · Screening log", <ScreeningLogScreen />),
  screen("landlord-16-settings", "Landlord 16 · Settings", <SettingsScreen />),
  screen("admin-17-flagged-listings", "Admin 17 · Flagged listings", <FlagQueueScreen />),
  screen("admin-18-fee-dispute-review", "Admin 18 · Fee dispute review", <DisputeReviewScreen />),
  screen("admin-19-audit-log", "Admin 19 · Audit log", <AuditScreen />),
]
