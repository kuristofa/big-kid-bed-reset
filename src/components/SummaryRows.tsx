import type { PlanSummary } from "../domain/planSummary";
import type { PlanField } from "../domain/types";

/**
 * The "at a glance" rows shared by /tonight, /handoff, /phone-away and /home.
 * All values come from buildPlanSummary, so the screens cannot disagree.
 */
export function SummaryRows({
  summary,
  excludeField,
}: {
  summary: PlanSummary;
  /** Hide the row for a plan field (used by /review/change to show only what stays the same). */
  excludeField?: PlanField;
}) {
  const hidden: Record<string, PlanField[]> = {
    anchor: ["routineAnchor", "routineAnchorText"],
    pass: ["passFormat"],
    caregivers: ["caregiverMode"],
    response: ["selectedResponseOption"],
  };
  const rows = [
    { id: "anchor", icon: "link", label: "Routine anchor", value: summary.anchor.label },
    {
      id: "pass",
      icon: "confirmation_number",
      label: "Bedtime pass",
      value: summary.pass.formatLabel,
    },
    { id: "caregivers", icon: "group", label: "Caregivers", value: summary.caregivers.label },
    { id: "response", icon: "checklist", label: "Response option", value: summary.response.label },
  ];
  return (
    <dl className="flex flex-col gap-space-sm m-0">
      {rows
        .filter((r) => !excludeField || !hidden[r.id].includes(excludeField))
        .map((r) => (
          <div
            key={r.id}
            className="bg-surface rounded-lg p-3 border border-border-soft/40 grid grid-cols-[auto_1fr] gap-x-space-sm"
          >
            <span
              className="material-symbols-outlined text-[20px] text-secondary mt-0.5 row-span-2"
              aria-hidden="true"
            >
              {r.icon}
            </span>
            <dt className="font-fine-print text-fine-print text-ink-muted">{r.label}</dt>
            <dd
              className="m-0 font-body-md text-body-md text-ink font-medium"
              data-testid={`summary-${r.id}`}
            >
              {r.value ?? "Not set"}
            </dd>
          </div>
        ))}
    </dl>
  );
}
