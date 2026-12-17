import { Link } from "react-router-dom";
import { AppBar, PageShell, PhoneAwayNote, PrimaryButton, SurfaceCard } from "../components";
import { CONTENT } from "../domain/contentSource";
import { buildPlanSummary, describePlanChange } from "../domain/planSummary";
import { useDemoStore } from "../state/store";

/** Simple list linking back to each setup step. Setup steps return to /tonight after saving. */
export function PlanEditPage() {
  const plan = useDemoStore((s) => s.plan);
  const summary = buildPlanSummary(plan, CONTENT);
  const change = plan.planHistory ? describePlanChange(plan.planHistory) : null;
  const rows = [
    { to: "/setup/anchor?from=edit", label: "Routine anchor", value: summary.anchor.label },
    { to: "/setup/pass?from=edit", label: "Bedtime pass format", value: summary.pass.formatLabel },
    { to: "/setup/caregivers?from=edit", label: "Caregivers", value: summary.caregivers.label },
    { to: "/setup/decision?from=edit", label: "Response option", value: summary.response.label },
  ];
  return (
    <PageShell appBar={<AppBar title="Edit plan" />}>
      <div className="flex flex-col gap-space-lg">
        <h2 className="font-headline-md text-headline-md text-ink tracking-tight">
          What would you like to change?
        </h2>
        <ul className="flex flex-col gap-space-md list-none m-0 p-0">
          {rows.map((r) => (
            <li key={r.to}>
              <Link
                to={r.to}
                className="flex min-h-12 items-center justify-between gap-space-base rounded-xl bg-surface p-space-base shadow-sm"
              >
                <span className="flex flex-col min-w-0">
                  <span className="font-label text-label text-ink">{r.label}</span>
                  <span className="font-body-sm text-body-sm text-ink-muted">
                    {r.value ?? "Not set"}
                  </span>
                </span>
                <span className="material-symbols-outlined text-ink-muted" aria-hidden="true">
                  chevron_right
                </span>
              </Link>
            </li>
          ))}
        </ul>
        {plan.planHistory && (
          <SurfaceCard className="!p-space-base">
            <p
              className="m-0 font-fine-print text-fine-print text-ink-muted"
              data-testid="last-change"
            >
              Last change: {change!.fieldLabel} — {change!.previousLabel} → {change!.updatedLabel}
            </p>
          </SurfaceCard>
        )}
        <PrimaryButton to="/tonight">Back to Tonight Card</PrimaryButton>
        <PhoneAwayNote />
      </div>
    </PageShell>
  );
}
