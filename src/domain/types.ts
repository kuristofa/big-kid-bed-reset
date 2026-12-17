/** Draft data contract (names are suggestions, not policy). */

export type PassState = "unused" | "used";

export type ReviewStatus = "REQUIRES_QUALIFIED_REVIEW" | "REQUIRES_CONTENT_APPROVAL" | "APPROVED";

export type FitStatus = "REQUIRES_QUALIFIED_REVIEW" | "OUT_OF_SCOPE" | "CONFIRMED_DEMO";

export interface UserSession {
  demoSessionId: string;
  contentVersion: string;
  lastOpenedAt: string; // ISO timestamp
}

export type RoutineAnchor = "story" | "teeth" | "bath" | "pajamas" | "other";
export type PassFormat = "handwritten" | "digital" | "printed";
export type CaregiverMode = "solo" | "shared" | "rotating";
/** Slot-backed option ids: decision.option_a / _b / _c */
export type ResponseOptionId = "option_a" | "option_b" | "option_c";
export type FitDemoSelection = "in_scope" | "out_of_scope" | "unsure";

export type PlanField =
  "routineAnchor" | "routineAnchorText" | "passFormat" | "caregiverMode" | "selectedResponseOption";

export interface PlanChange {
  field: PlanField;
  previous: string | null;
  updated: string | null;
  changedAt: string; // ISO timestamp
}

export interface PlanProgress {
  completedSteps: string[];
  lastRoute: string | null;
}

export interface HouseholdResponsePlan {
  planId: string;
  /** Fake/synthetic selections only. Never real child details. */
  mockSelections: Record<string, string>;
  routineAnchor: RoutineAnchor | null;
  /** Free text for anchor "other", max 40 chars. Must not contain personal details. */
  routineAnchorText: string;
  passFormat: PassFormat | null;
  caregiverMode: CaregiverMode | null;
  selectedResponseOption: ResponseOptionId | null;
  passState: PassState;
  passUsedAt: string | null;
  caregiverHandoffText: string | null;
  approvedContentVersion: string | null;
  reviewStatus: ReviewStatus;
  progress: PlanProgress;
  /** Only the most recent change is kept. */
  planHistory: PlanChange | null;
  fit: { status: "REQUIRES_QUALIFIED_REVIEW"; demoSelection: FitDemoSelection | null };
}

export interface Entitlement {
  core: boolean;
  kit: boolean;
  source: "STAGING_SYNTHETIC";
  eventId: string | null;
}

export type ApprovalStatus = "REQUIRES_CONTENT_APPROVAL" | "APPROVED";

export interface ContentApproval {
  componentId: string;
  clinicalStatus: ApprovalStatus;
  editorialStatus: ApprovalStatus;
  owner: string;
  version: string;
  published: boolean;
}

export type CheckoutItem = "core" | "core+kit" | "kit";
export type CheckoutState = "paid" | "failed" | "cancelled" | "duplicate" | "refunded";

export interface CheckoutEvent {
  eventId: string;
  kind: "sandbox" | "synthetic";
  duplicateKey: string;
  item: CheckoutItem;
  amount: number;
  state: CheckoutState;
}

/** Shape of src/fixtures/DEMO_SESSION.synthetic.json */
export interface DemoFixture {
  DEMO_ONLY: boolean;
  session_id: string;
  content_version: string;
  fit: { status: string; reason: string };
  plan: { selected_response: string; pass_state: string; caregiver_handoff: string };
  entitlements: { core: boolean; kit: boolean; source: string };
  release_state: string;
}
