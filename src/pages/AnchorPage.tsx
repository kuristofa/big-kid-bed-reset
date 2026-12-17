import {
  AppBar,
  ContentSlot,
  PageShell,
  PhoneAwayNote,
  PrimaryButton,
  RadioCard,
  RadioCardGroup,
  StepLabel,
  SurfaceCard,
} from "../components";
import { ANCHOR_LABELS, buildPlanSummary } from "../domain/planSummary";
import { CONTENT } from "../domain/contentSource";
import type { RoutineAnchor } from "../domain/types";
import { useAfterStep } from "../routes/useAfterStep";
import { ANCHOR_TEXT_MAX, useDemoStore } from "../state/store";

const OPTIONS: { value: RoutineAnchor; description: string }[] = [
  { value: "story", description: "Reading books together" },
  { value: "teeth", description: "At the bathroom sink" },
  { value: "bath", description: "Bath or evening wash-up" },
  { value: "pajamas", description: "Changing out of daytime clothes" },
  { value: "other", description: "Any routine that already happens each night" },
];

/** f1_f_routine_trigger. Saves on every change; Continue records the step. */
export function AnchorPage() {
  const { go, editing } = useAfterStep("/setup/pass");
  const plan = useDemoStore((s) => s.plan);
  const setRoutineAnchor = useDemoStore((s) => s.setRoutineAnchor);
  const completeStep = useDemoStore((s) => s.completeStep);
  const summary = buildPlanSummary(plan, CONTENT);

  return (
    <PageShell appBar={<AppBar title="Tonight's setup" stepLabel="Step 1 of 4 · Routine anchor" />}>
      <div className="flex flex-col">
        <div className="flex flex-col gap-2 mt-4 mb-6">
          <StepLabel>Step 1 of 4 · Routine anchor</StepLabel>
          <h2 className="font-headline-lg text-headline-lg text-ink tracking-tight mt-1">
            What already happens right before bedtime?
          </h2>
          <ContentSlot slotId="anchor.routine_trigger_guidance" />
        </div>

        <div className="mb-6">
          <RadioCardGroup
            legend="Existing bedtime routine anchor"
            hideLegend
            value={plan.routineAnchor}
            onChange={(v) => setRoutineAnchor(v as RoutineAnchor, plan.routineAnchorText)}
          >
            {OPTIONS.map((o) => (
              <RadioCard
                indicator="left"
                key={o.value}
                value={o.value}
                title={ANCHOR_LABELS[o.value]}
                description={o.description}
              />
            ))}
          </RadioCardGroup>
          {plan.routineAnchor === "other" && (
            <div className="mt-space-base rounded-xl bg-surface shadow-sm p-space-base">
              <label htmlFor="anchor-text" className="font-label text-label text-ink block mb-1">
                Name the routine
              </label>
              <input
                id="anchor-text"
                type="text"
                maxLength={ANCHOR_TEXT_MAX}
                value={plan.routineAnchorText}
                onChange={(e) => setRoutineAnchor("other", e.target.value)}
                className="w-full min-h-12 rounded-xl bg-surface-subtle border border-field-border px-3 font-body-sm text-body-sm text-ink"
                aria-describedby="anchor-text-help"
              />
              <p
                id="anchor-text-help"
                className="mt-1 font-fine-print text-fine-print text-ink-muted"
              >
                Up to {ANCHOR_TEXT_MAX} characters. Do not enter names or personal details.
              </p>
            </div>
          )}
        </div>

        <SurfaceCard className="!p-5 mb-5">
          <h3 className="font-label text-label text-ink">Tonight's anchor</h3>
          <p className="mt-1 font-body-sm text-body-sm text-ink-muted" data-testid="anchor-summary">
            {summary.anchor.label ?? "Not chosen yet"}
          </p>
        </SurfaceCard>

        <div className="rounded-xl bg-surface-subtle p-4 mb-8 font-fine-print text-fine-print text-ink-muted">
          No notifications, alarms or tracking. This app does not send reminders.
        </div>

        <PrimaryButton
          trailingIcon="arrow_forward"
          disabled={
            !plan.routineAnchor ||
            (plan.routineAnchor === "other" && !plan.routineAnchorText.trim())
          }
          onClick={() => {
            completeStep("anchor");
            go();
          }}
        >
          {editing ? "Save changes" : "Use this routine anchor"}
        </PrimaryButton>
        <PhoneAwayNote />
      </div>
    </PageShell>
  );
}
