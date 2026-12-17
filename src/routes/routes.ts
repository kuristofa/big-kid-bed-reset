/** Route table: mirrors PLAN.md. Phase 3 replaces placeholders with converted Stitch screens. */
export interface RouteDef {
  path: string;
  /** Stitch screen directory id, or "new" for screens not in the Stitch export */
  screenId: string;
  offerItem: string;
  /** Content slots this screen will need (all must exist in content/v0.json) */
  slotIds: string[];
  devOnly?: boolean;
  /** "open" routes work without entitlement.core. Everything else is a Core route (gated). */
  access?: "open";
}

export const ROUTES: RouteDef[] = [
  {
    path: "/fit",
    access: "open",
    screenId: "f1_a_fit_confirmation",
    offerItem: "Core 6 Right Fit guide",
    slotIds: ["fit.scope_statement", "fit.out_of_scope_conditions", "fit.evidence_and_limits"],
  },
  {
    path: "/start",
    screenId: "f1_b_post_purchase_start",
    offerItem: "Core 1 Guided System",
    slotIds: ["start.what_happens_next", "start.closing_orientation"],
  },
  {
    path: "/safety",
    screenId: "f1_c_safety_applicability_placeholder",
    offerItem: "Right-Fit Safeguard (stub; out-of-scope -> /stop with REQUIRES_QUALIFIED_REVIEW)",
    slotIds: [
      "safety.applicability_questions",
      "safety.route_options",
      "safety.stopping_criteria",
      "safety.questions_help",
    ],
  },
  {
    path: "/stop",
    access: "open",
    screenId: "f4_d_safety_escalation_placeholder",
    offerItem: "Out-of-scope stop",
    slotIds: ["stop.escalation_message", "stop.referral_guidance"],
  },
  {
    path: "/setup/anchor",
    screenId: "f1_f_routine_trigger",
    offerItem: "Core 1",
    slotIds: ["anchor.routine_trigger_guidance"],
  },
  {
    path: "/setup/pass",
    screenId: "f1_d_artifact_pass_setup",
    offerItem: "Core 4 Bedtime Pass Setup",
    slotIds: ["pass.format_guidance", "pass.single_use_rules", "pass.after_use_text"],
  },
  {
    path: "/setup/caregivers",
    screenId: "f1_g_caregiver_coordination",
    offerItem: "Core 3",
    slotIds: ["caregivers.coordination_guidance"],
  },
  {
    path: "/setup/decision",
    screenId: "c1_setup_decision_a_r1",
    offerItem: "Core 1",
    slotIds: [
      "decision.response_options",
      "decision.recommended_default",
      "decision.option_a",
      "decision.option_b",
      "decision.option_c",
    ],
  },
  {
    path: "/tonight",
    screenId: "c1_tonight_card_c_r1",
    offerItem: "Core 2 Quick Reference",
    slotIds: ["tonight.quick_reference_response", "tonight.exceptions_note", "tonight.parent_care"],
  },
  {
    path: "/ready-check",
    screenId: "f2_c_tonight_ready_setup_check",
    offerItem: "Core 7 (Stitch labels it Kit, offer says Core)",
    slotIds: ["readycheck.checklist_items"],
  },
  {
    path: "/rehearsal",
    screenId: "f2_d_60_second_rehearsal",
    offerItem: "Core 8 (Stitch labels it Kit, offer says Core)",
    slotIds: ["rehearsal.script_steps", "rehearsal.step_1", "rehearsal.step_2"],
  },
  {
    path: "/handoff",
    screenId: "f2_e_caregiver_handoff",
    offerItem: "Core 3 (moved to Core)",
    slotIds: ["handoff.shared_response", "handoff.sequence_steps"],
  },
  {
    path: "/phone-away",
    screenId: "f1_i_phone_away",
    offerItem: "Core 1",
    slotIds: ["phoneaway.closing_note"],
  },
  {
    path: "/home",
    screenId: "f3_a_returning_home_2",
    offerItem: "Core 2 returning use",
    slotIds: ["home.returning_use_note"],
  },
  {
    path: "/review",
    screenId: "f4_a_recovery_entry",
    offerItem: "Core 5 Review Path",
    slotIds: ["review.entry_guidance", "review.continue_review_stop_criteria"],
  },
  {
    path: "/review/execution",
    screenId: "f4_b_execution_issue_review",
    offerItem: "Core 5 Review Path",
    slotIds: ["review_execution.guidance"],
  },
  {
    path: "/review/change",
    screenId: "f4_c_plan_change_review",
    offerItem: "Core 5 Review Path",
    slotIds: ["review_change.guidance"],
  },
  {
    path: "/review/circumstance",
    screenId: "new",
    offerItem: "Core 5 Review Path",
    slotIds: ["review_circumstance.guidance"],
  },
  {
    path: "/review/late",
    screenId: "f4_e_bedtime_already_started",
    offerItem: "Core 5 Review Path",
    slotIds: ["review_late.guidance"],
  },
  {
    path: "/print/playbook",
    access: "open",
    screenId: "new",
    offerItem: "Kit 1 Bedside Playbook",
    slotIds: [
      "pass.single_use_rules",
      "tonight.quick_reference_response",
      "tonight.parent_care",
      "tonight.exceptions_note",
    ],
  },
  {
    path: "/print/caregiver-card",
    access: "open",
    screenId: "new",
    offerItem: "Kit 2 Caregiver Card",
    slotIds: ["handoff.shared_response", "handoff.sequence_steps"],
  },
  {
    path: "/print/pass",
    access: "open",
    screenId: "new",
    offerItem: "Kit 3 Ready-to-Use Bedtime Pass",
    slotIds: ["pass.single_use_rules"],
  },
  {
    path: "/print/ready-check",
    access: "open",
    screenId: "new",
    offerItem: "Kit 4 Before-Bed Ready Check",
    slotIds: ["readycheck.checklist_items"],
  },
  {
    path: "/print/rehearsal",
    access: "open",
    screenId: "new",
    offerItem: "Kit 5 First-Exit Rehearsal",
    slotIds: ["rehearsal.script_steps", "rehearsal.step_1", "rehearsal.step_2"],
  },
  {
    path: "/checkout",
    access: "open",
    screenId: "new",
    offerItem: "Core $49 + optional Kit $17, simulated",
    slotIds: ["checkout.refund_policy", "checkout.legal_terms", "checkout.right_fit_safeguard"],
  },
  { path: "/plan/edit", screenId: "new", offerItem: "Core 1 (edit saved plan)", slotIds: [] },
  { path: "/dev", screenId: "new", offerItem: "Reviewer tools", slotIds: [], devOnly: true },
  {
    path: "/dev/events",
    screenId: "new",
    offerItem: "Reviewer tools (checkout events)",
    slotIds: [],
    devOnly: true,
  },
];

/** Stitch screens present in design/ but intentionally NOT routed (not in the current offer). */
export const EXCLUDED_SCREENS = [
  "f1_e_reward_setup",
  "f2_a_kit_preset_picker",
  "f2_b_preset_configured_summary",
];
