import { resolveSlot, type ContentFile, type ResolvedSlot } from "./content";
import type { PlanSummary } from "./planSummary";

/**
 * Kit printables model. Everything here is derived from a PlanSummary plus existing content slots.
 * No guidance text is written in this file: a row is either a neutral label + a value that came
 * from the summary, or a content slot (rendered as REQUIRES_CONTENT_APPROVAL until approved).
 *
 * Every row id comes from `coreRowCatalog`, which mirrors what the Core screens show, so the Kit
 * can only re-lay-out Core content, never add to it (acceptance T09).
 */

export type PrintableId = "playbook" | "caregiver-card" | "pass" | "ready-check" | "rehearsal";

export type PrintRow =
  | { id: string; kind: "field"; label: string; value: string | null }
  | { id: string; kind: "slot"; label: string; slot: ResolvedSlot }
  /** A tickable box. `slot` is set when the item text comes from a content slot. */
  | { id: string; kind: "check"; label: string; slot: ResolvedSlot | null };

export interface Printable {
  id: PrintableId;
  title: string;
  route: string;
  /** The Core screen this printable re-lays-out. */
  coreRoute: string;
  coreLabel: string;
  rows: PrintRow[];
}

const slotRow = (content: ContentFile, id: string, label: string): PrintRow => ({
  id: `slot:${id}`,
  kind: "slot",
  label,
  slot: resolveSlot(content, id),
});

/** Every row any printable may use, keyed by id. Mirrors the rows shown on the Core screens. */
export function coreRowCatalog(
  summary: PlanSummary,
  content: ContentFile,
): Record<string, PrintRow> {
  const rows: PrintRow[] = [
    { id: "anchor", kind: "field", label: "Routine anchor", value: summary.anchor.label },
    { id: "pass", kind: "field", label: "Bedtime pass", value: summary.pass.formatLabel },
    { id: "caregivers", kind: "field", label: "Caregivers", value: summary.caregivers.label },
    { id: "response", kind: "field", label: "Response option", value: summary.response.label },
    slotRow(content, "pass.single_use_rules", "Pass rules"),
    {
      id: `slot:${summary.response.content?.slotId ?? "decision.response_options"}`,
      kind: "slot",
      label: `Selected response${summary.response.label ? ` · ${summary.response.label}` : ""}`,
      slot: summary.response.content ?? resolveSlot(content, "decision.response_options"),
    },
    slotRow(content, summary.quickReference.slotId, "Quick reference"),
    slotRow(content, "tonight.parent_care", "Parent care"),
    slotRow(content, "tonight.exceptions_note", "If another ordinary exit happens"),
    slotRow(content, summary.handoffResponse.slotId, "Shared response"),
    slotRow(content, "handoff.sequence_steps", "Sequence steps"),
    { id: "check:saved", kind: "check", label: "Plan saved", slot: null },
    { id: "check:pass", kind: "check", label: "Pass format chosen", slot: null },
    ...(summary.caregivers.shared
      ? [{ id: "check:handoff", kind: "check", label: "Handoff viewed", slot: null } as PrintRow]
      : []),
    {
      id: "check:slot:readycheck.checklist_items",
      kind: "check",
      label: "Checklist items from the approved list",
      slot: resolveSlot(content, "readycheck.checklist_items"),
    },
    slotRow(content, "rehearsal.script_steps", "60-second rehearsal sequence"),
    slotRow(content, "rehearsal.step_1", "1 · Start of night"),
    slotRow(content, "rehearsal.step_2", "2 · In flight"),
  ];
  return Object.fromEntries(rows.map((r) => [r.id, r]));
}

/** Which Core rows each printable shows, in print order. */
function layout(summary: PlanSummary): Record<PrintableId, string[]> {
  const responseId = `slot:${summary.response.content?.slotId ?? "decision.response_options"}`;
  return {
    playbook: [
      "anchor",
      "pass",
      "caregivers",
      "response",
      responseId,
      `slot:${summary.quickReference.slotId}`,
      "slot:pass.single_use_rules",
      "slot:tonight.parent_care",
      "slot:tonight.exceptions_note",
    ],
    "caregiver-card": [
      "anchor",
      "pass",
      "caregivers",
      "response",
      responseId,
      `slot:${summary.handoffResponse.slotId}`,
      "slot:handoff.sequence_steps",
    ],
    pass: ["anchor", "slot:pass.single_use_rules"],
    "ready-check": [
      "anchor",
      "check:saved",
      "check:pass",
      ...(summary.caregivers.shared ? ["check:handoff"] : []),
      "check:slot:readycheck.checklist_items",
    ],
    rehearsal: [
      "anchor",
      "slot:rehearsal.script_steps",
      "slot:rehearsal.step_1",
      "slot:rehearsal.step_2",
    ],
  };
}

const META: Record<PrintableId, Pick<Printable, "title" | "route" | "coreRoute" | "coreLabel">> = {
  playbook: {
    title: "Bedside Bedtime Playbook",
    route: "/print/playbook",
    coreRoute: "/tonight",
    coreLabel: "Back to Tonight Card",
  },
  "caregiver-card": {
    title: "Same-Page Caregiver Card",
    route: "/print/caregiver-card",
    coreRoute: "/handoff",
    coreLabel: "Back to Caregiver handoff",
  },
  pass: {
    title: "Ready-to-Use Bedtime Pass",
    route: "/print/pass",
    coreRoute: "/setup/pass",
    coreLabel: "Back to Bedtime pass setup",
  },
  "ready-check": {
    title: "Before-Bed Ready Check",
    route: "/print/ready-check",
    coreRoute: "/ready-check",
    coreLabel: "Back to Ready check",
  },
  rehearsal: {
    title: "First-Exit Rehearsal",
    route: "/print/rehearsal",
    coreRoute: "/rehearsal",
    coreLabel: "Back to Rehearsal",
  },
};

export const PRINTABLE_IDS = Object.keys(META) as PrintableId[];

export function buildPrintables(
  summary: PlanSummary,
  content: ContentFile,
): Record<PrintableId, Printable> {
  const catalog = coreRowCatalog(summary, content);
  const plan = layout(summary);
  const out = {} as Record<PrintableId, Printable>;
  for (const id of PRINTABLE_IDS) {
    out[id] = {
      id,
      ...META[id],
      rows: plan[id].map((rowId) => {
        const row = catalog[rowId];
        if (!row)
          throw new Error(`Printable ${id} uses a row that is not on a Core screen: ${rowId}`);
        return row;
      }),
    };
  }
  return out;
}

/** Setup step id -> route, for the "finish setup first" list on an incomplete plan. */
export const SETUP_STEP_ROUTES: Record<string, { label: string; to: string }> = {
  anchor: { label: "Routine anchor", to: "/setup/anchor" },
  pass: { label: "Bedtime pass format", to: "/setup/pass" },
  caregivers: { label: "Caregivers", to: "/setup/caregivers" },
  decision: { label: "Response option", to: "/setup/decision" },
};

/** Text shown inside a box for a slot row; approved text is passed through unchanged. */
export const slotPrintText = (s: ResolvedSlot) =>
  s.approved ? s.text! : `REQUIRES_CONTENT_APPROVAL · ${s.slotId}`;
