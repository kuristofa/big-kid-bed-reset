import {
  AppBar,
  ContentSlot,
  PageShell,
  PhoneAwayNote,
  PrimaryButton,
  SecondaryAction,
  StatusChip,
  SummaryRows,
  SurfaceCard,
} from "../components";
import { CONTENT } from "../domain/contentSource";
import { buildPlanSummary, describePlanChange } from "../domain/planSummary";
import { useDemoStore } from "../state/store";

/** f4_c_plan_change_review. Shows the real last change from planHistory; nothing is invented. */
export function ReviewChangePage() {
  const plan = useDemoStore((s) => s.plan);
  const summary = buildPlanSummary(plan, CONTENT);
  const change = plan.planHistory ? describePlanChange(plan.planHistory) : null;

  return (
    <PageShell appBar={<AppBar title="Plan change" />}>
      <div className="flex flex-col gap-space-base">
        <StatusChip>Quick plan update</StatusChip>
        <h2 className="font-headline-md text-headline-md text-ink tracking-tight">
          Review your plan.
        </h2>

        <section aria-label="What changed" className="flex flex-col gap-space-sm">
          <div className="flex items-center justify-between">
            <h3 className="font-label text-label text-ink">What changed</h3>
            <span className="font-fine-print text-fine-print text-ink-muted">
              {change ? "1 adjustment" : "No adjustments"}
            </span>
          </div>
          {change ? (
            <SurfaceCard className="!p-space-base flex flex-col gap-space-sm">
              <div data-testid="change-card" className="flex flex-col gap-space-sm">
                <div className="flex items-center gap-space-xs">
                  <span
                    className="material-symbols-outlined text-[18px] text-secondary"
                    aria-hidden="true"
                  >
                    tune
                  </span>
                  <span className="font-label text-label text-ink">{change.fieldLabel}</span>
                </div>
                <div>
                  <span className="font-fine-print text-fine-print text-ink-muted block">
                    Previous
                  </span>
                  <p
                    className="m-0 font-body-md text-body-md text-ink"
                    data-testid="change-previous"
                  >
                    {change.previousLabel}
                  </p>
                </div>
                <span className="material-symbols-outlined text-ink-muted" aria-hidden="true">
                  south
                </span>
                <div>
                  <span className="font-fine-print text-fine-print text-ink-muted block">
                    Updated
                  </span>
                  <p
                    className="m-0 font-body-md text-body-md text-ink font-medium"
                    data-testid="change-updated"
                  >
                    {change.updatedLabel}
                  </p>
                </div>
              </div>
            </SurfaceCard>
          ) : (
            <SurfaceCard className="!p-space-base">
              <p className="m-0 font-body-sm text-body-sm text-ink-muted" data-testid="no-change">
                No change has been recorded since setup.
              </p>
            </SurfaceCard>
          )}
        </section>

        <section aria-label="What stays the same" className="flex flex-col gap-space-sm">
          <h3 className="font-label text-label text-ink flex items-center gap-space-xs">
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              lock
            </span>
            What stays the same
          </h3>
          <SummaryRows summary={summary} excludeField={plan.planHistory?.field} />
        </section>

        <ContentSlot slotId="review_change.guidance" />

        <PrimaryButton to="/tonight" trailingIcon="arrow_forward">
          Go to Tonight Card
        </PrimaryButton>
        <SecondaryAction to="/plan/edit">Edit this change</SecondaryAction>
        <PhoneAwayNote />
      </div>
    </PageShell>
  );
}
