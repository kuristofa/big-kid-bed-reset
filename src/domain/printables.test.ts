import { describe, expect, it } from "vitest";
import type { ContentFile } from "./content";
import { CONTENT } from "./contentSource";
import { buildPlanSummary } from "./planSummary";
import { buildPrintables, coreRowCatalog, PRINTABLE_IDS, slotPrintText } from "./printables";
import { createInitialData } from "../state/store";
import type { HouseholdResponsePlan } from "./types";

const plan = (patch: Partial<HouseholdResponsePlan> = {}): HouseholdResponsePlan => ({
  ...createInitialData().plan,
  routineAnchor: "teeth",
  passFormat: "printed",
  caregiverMode: "shared",
  selectedResponseOption: "option_b",
  ...patch,
});

describe("buildPrintables", () => {
  const summary = buildPlanSummary(plan(), CONTENT);
  const printables = buildPrintables(summary, CONTENT);

  it("returns the five Kit printables", () => {
    expect(PRINTABLE_IDS).toEqual([
      "playbook",
      "caregiver-card",
      "pass",
      "ready-check",
      "rehearsal",
    ]);
    expect(Object.keys(printables).sort()).toEqual([...PRINTABLE_IDS].sort());
  });

  it("only uses rows that exist in the Core row catalogue, unchanged (no Kit-only content)", () => {
    const catalog = coreRowCatalog(summary, CONTENT);
    for (const p of Object.values(printables)) {
      expect(p.rows.length).toBeGreaterThan(0);
      for (const row of p.rows) expect(row).toEqual(catalog[row.id]);
    }
  });

  it("field values come from the summary", () => {
    const rows = printables.playbook.rows;
    const get = (id: string) => rows.find((r) => r.id === id);
    expect(get("anchor")).toMatchObject({ value: summary.anchor.label });
    expect(get("pass")).toMatchObject({ value: summary.pass.formatLabel });
    expect(get("caregivers")).toMatchObject({ value: summary.caregivers.label });
    expect(get("response")).toMatchObject({ value: summary.response.label });
  });

  it("follows the plan: another plan gives other values, same structure", () => {
    const other = buildPrintables(
      buildPlanSummary(
        plan({ routineAnchor: "bath", selectedResponseOption: "option_c" }),
        CONTENT,
      ),
      CONTENT,
    );
    expect(other.playbook.rows.find((r) => r.id === "anchor")).toMatchObject({
      value: "Bath time",
    });
    expect(other.playbook.rows.map((r) => r.id)).not.toEqual(
      printables.playbook.rows.map((r) => r.id),
    ); // different selected-response slot
  });

  it("ready check mirrors /ready-check: handoff item only when caregivers are shared", () => {
    const shared = printables["ready-check"].rows.map((r) => r.id);
    expect(shared).toContain("check:handoff");
    const solo = buildPrintables(
      buildPlanSummary(plan({ caregiverMode: "solo" }), CONTENT),
      CONTENT,
    );
    expect(solo["ready-check"].rows.map((r) => r.id)).not.toContain("check:handoff");
  });

  it("unapproved slots print as REQUIRES_CONTENT_APPROVAL · slotId", () => {
    for (const p of Object.values(printables))
      for (const row of p.rows) {
        if (row.kind === "field") continue;
        if (row.slot)
          expect(slotPrintText(row.slot)).toBe(`REQUIRES_CONTENT_APPROVAL · ${row.slot.slotId}`);
      }
  });

  it("approved slot text passes through verbatim, never rewritten", () => {
    const approved: ContentFile = {
      ...CONTENT,
      slots: CONTENT.slots.map((s) =>
        s.id === "pass.single_use_rules"
          ? { ...s, status: "APPROVED", text: "TEST ONLY wording" }
          : s,
      ),
    };
    const p = buildPrintables(buildPlanSummary(plan(), approved), approved);
    const row = p.pass.rows.find((r) => r.id === "slot:pass.single_use_rules");
    expect(row && row.kind === "slot" && slotPrintText(row.slot)).toBe("TEST ONLY wording");
  });

  it("has no personal fields: only labels from the summary and slot ids", () => {
    const text = JSON.stringify(printables);
    expect(text).not.toMatch(/caregiverHandoffText|demoSessionId|email|childName/i);
  });
});
