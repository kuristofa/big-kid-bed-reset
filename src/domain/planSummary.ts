import { resolveSlot, type ContentFile, type ResolvedSlot } from "./content";
import type {
  CaregiverMode,
  HouseholdResponsePlan,
  PassFormat,
  PlanChange,
  ResponseOptionId,
  ReviewStatus,
  RoutineAnchor,
} from "./types";

/** Neutral UI labels (not parent guidance). */
export const ANCHOR_LABELS: Record<RoutineAnchor, string> = {
  story: "Bedtime story",
  teeth: "Brushing teeth",
  bath: "Bath time",
  pajamas: "Putting on pajamas",
  other: "A different existing routine",
};
export const PASS_FORMAT_LABELS: Record<PassFormat, string> = {
  handwritten: "Handwritten or index card",
  digital: "Digital screen pass",
  printed: "Printed template pass",
};
export const CAREGIVER_LABELS: Record<CaregiverMode, string> = {
  solo: "Just me tonight",
  shared: "Another person handles or shares bedtime",
  rotating: "Multiple caregivers on different nights",
};
export const RESPONSE_OPTION_LABELS: Record<ResponseOptionId, string> = {
  option_a: "Option A",
  option_b: "Option B",
  option_c: "Option C",
};
export const RESPONSE_OPTION_SLOTS: Record<ResponseOptionId, string> = {
  option_a: "decision.option_a",
  option_b: "decision.option_b",
  option_c: "decision.option_c",
};

export const SETUP_STEPS = ["anchor", "pass", "caregivers", "decision"] as const;

export interface PlanSummary {
  contentVersion: string;
  reviewStatus: ReviewStatus;
  anchor: { id: RoutineAnchor | null; label: string | null };
  pass: {
    format: PassFormat | null;
    formatLabel: string | null;
    state: "unused" | "used";
    usedAt: string | null;
    rules: ResolvedSlot;
  };
  caregivers: { mode: CaregiverMode | null; label: string | null; shared: boolean };
  response: {
    optionId: ResponseOptionId | null;
    label: string | null;
    content: ResolvedSlot | null;
  };
  quickReference: ResolvedSlot;
  handoffResponse: ResolvedSlot;
  /** Setup fields still missing (empty when the setup is complete). */
  missing: string[];
  complete: boolean;
}

/**
 * Single source for /tonight, /handoff, /phone-away and later the printables, so they can never
 * contradict each other. Pure: same inputs, same output. Never invents guidance text: any slot that
 * is not APPROVED resolves with text = null.
 */
export function buildPlanSummary(plan: HouseholdResponsePlan, content: ContentFile): PlanSummary {
  const anchorLabel = plan.routineAnchor
    ? plan.routineAnchor === "other" && plan.routineAnchorText.trim()
      ? plan.routineAnchorText.trim()
      : ANCHOR_LABELS[plan.routineAnchor]
    : null;

  const missing: string[] = [];
  if (!plan.routineAnchor) missing.push("anchor");
  if (!plan.passFormat) missing.push("pass");
  if (!plan.caregiverMode) missing.push("caregivers");
  if (!plan.selectedResponseOption) missing.push("decision");

  return {
    contentVersion: content.version,
    reviewStatus: plan.reviewStatus,
    anchor: { id: plan.routineAnchor, label: anchorLabel },
    pass: {
      format: plan.passFormat,
      formatLabel: plan.passFormat ? PASS_FORMAT_LABELS[plan.passFormat] : null,
      state: plan.passState,
      usedAt: plan.passUsedAt,
      rules: resolveSlot(content, "pass.single_use_rules"),
    },
    caregivers: {
      mode: plan.caregiverMode,
      label: plan.caregiverMode ? CAREGIVER_LABELS[plan.caregiverMode] : null,
      shared: !!plan.caregiverMode && plan.caregiverMode !== "solo",
    },
    response: {
      optionId: plan.selectedResponseOption,
      label: plan.selectedResponseOption
        ? RESPONSE_OPTION_LABELS[plan.selectedResponseOption]
        : null,
      content: plan.selectedResponseOption
        ? resolveSlot(content, RESPONSE_OPTION_SLOTS[plan.selectedResponseOption])
        : null,
    },
    quickReference: resolveSlot(content, "tonight.quick_reference_response"),
    handoffResponse: resolveSlot(content, "handoff.shared_response"),
    missing,
    complete: missing.length === 0,
  };
}

const slotLine = (s: ResolvedSlot) =>
  s.approved ? s.text! : `REQUIRES_CONTENT_APPROVAL · ${s.slotId}`;

/** Plain-text rendering of the same summary (clipboard / handoff). No personal details by construction. */
export function summaryToText(s: PlanSummary, productName: string): string {
  const lines = [
    `${productName} · DEMO · NOT CLINICALLY APPROVED`,
    `Content version: ${s.contentVersion}`,
    `Routine anchor: ${s.anchor.label ?? "not set"}`,
    `Bedtime pass: ${s.pass.formatLabel ?? "not set"} (${s.pass.state})`,
    `Caregivers: ${s.caregivers.label ?? "not set"}`,
    `Response option: ${s.response.label ?? "not set"}`,
    `Response: ${s.response.content ? slotLine(s.response.content) : "not set"}`,
    `Shared response: ${slotLine(s.handoffResponse)}`,
  ];
  return lines.join("\n");
}

const FIELD_LABELS: Record<PlanChange["field"], string> = {
  routineAnchor: "Routine anchor",
  routineAnchorText: "Routine anchor name",
  passFormat: "Bedtime pass format",
  caregiverMode: "Caregivers",
  selectedResponseOption: "Response option",
};
const VALUE_LABELS: Record<string, string> = {
  ...ANCHOR_LABELS,
  ...PASS_FORMAT_LABELS,
  ...CAREGIVER_LABELS,
  ...RESPONSE_OPTION_LABELS,
};
const valueLabel = (v: string | null) => (v === null || v === "" ? "none" : (VALUE_LABELS[v] ?? v));

/** Human-readable last change for /plan/edit and /review/change (labels only, no advice). */
export function describePlanChange(c: PlanChange) {
  return {
    fieldLabel: FIELD_LABELS[c.field],
    previousLabel: valueLabel(c.previous),
    updatedLabel: valueLabel(c.updated),
  };
}
