import { useNavigate } from "react-router-dom";
import {
  AppBar,
  ContentSlot,
  PageShell,
  PhoneAwayNote,
  PrimaryButton,
  RadioCard,
  RadioCardGroup,
  SecondaryAction,
  SurfaceCard,
} from "../components";
import type { FitDemoSelection } from "../domain/types";
import { useDemoStore } from "../state/store";

const PATHS = [
  {
    icon: "arrow_forward",
    title: "Proceed",
    body: "Standard self-guided plan generation continues as expected.",
    tone: "bg-secondary/15",
  },
  {
    icon: "call_split",
    title: "Route",
    body: "Direction to supported or clinical resources if needs fall outside self-guided scope.",
    tone: "bg-primary/10",
  },
  {
    icon: "pause",
    title: "Pause / Stop",
    body: "Bedtime plan paused if standard self-guided routines are not recommended tonight.",
    tone: "bg-surface-container-highest",
  },
];

const DEMO_OPTIONS: { value: FitDemoSelection; title: string }[] = [
  { value: "in_scope", title: "In scope" },
  { value: "out_of_scope", title: "Out of scope" },
  { value: "unsure", title: "Unsure" },
];

/**
 * f1_c. There are no approved suitability questions: the questions are slots and the selector below
 * is a clearly labelled synthetic input. The app never issues a fit verdict; fit.status stays
 * REQUIRES_QUALIFIED_REVIEW whatever is selected.
 */
export function SafetyPage() {
  const navigate = useNavigate();
  const selection = useDemoStore((s) => s.plan.fit.demoSelection);
  const setSelection = useDemoStore((s) => s.setFitDemoSelection);
  const completeStep = useDemoStore((s) => s.completeStep);

  const onContinue = () => {
    if (selection === "in_scope") {
      completeStep("safety");
      navigate("/setup/anchor");
    } else if (selection) {
      navigate("/stop");
    }
  };

  return (
    <PageShell appBar={<AppBar title="Safety check" stepLabel="Before setup" />}>
      <div className="flex flex-col">
        <div className="flex flex-col gap-space-xs mb-space-lg">
          <h2 className="font-headline-lg text-headline-lg text-ink font-bold tracking-tight">
            Safety &amp; applicability check
          </h2>
          <p className="font-body-md text-body-md text-ink-muted leading-relaxed">
            The approved applicability questions are not available yet. This screen shows where they
            will appear.
          </p>
        </div>

        <div className="flex flex-col bg-surface rounded-xl p-space-base mb-space-lg shadow-sm">
          <div className="flex items-center justify-between pb-space-sm mb-space-sm">
            <h3 className="font-label text-label text-ink flex items-center gap-2">
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                verified_user
              </span>
              How this check routes
            </h3>
            <span className="font-fine-print text-fine-print text-ink-muted">
              3 potential paths
            </span>
          </div>
          <ul className="flex flex-col gap-2.5 list-none m-0 p-0">
            {PATHS.map((p) => (
              <li key={p.title} className="flex items-start gap-3 p-3 rounded-lg bg-surface-subtle">
                <div
                  className={`w-7 h-7 rounded-full ${p.tone} flex items-center justify-center shrink-0 mt-0.5`}
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    {p.icon}
                  </span>
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="font-label text-label text-ink">{p.title}</span>
                  <p className="font-fine-print text-fine-print text-ink-muted leading-snug m-0">
                    {p.body}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col gap-space-base mb-space-lg">
          <h3 className="font-label text-label text-ink-muted px-1">Suitability verification</h3>
          <ContentSlot slotId="safety.applicability_questions" />
          <ContentSlot slotId="safety.route_options" />
          <div className="flex items-start gap-3 p-4 rounded-xl bg-surface-container-low shadow-sm">
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              shield
            </span>
            <div className="flex flex-col gap-1 min-w-0 flex-1">
              <h3 className="font-label text-label text-ink">Qualified stopping criteria</h3>
              <ContentSlot slotId="safety.stopping_criteria" />
            </div>
          </div>
        </div>

        <SurfaceCard className="!p-space-base mb-space-lg border-2 border-dashed border-warning">
          <p className="font-label text-label text-warning mb-space-sm">DEMO INPUT ONLY</p>
          <p className="font-fine-print text-fine-print text-ink-muted mb-space-md">
            Synthetic selector for the staging demo. It is not an assessment and does not decide
            anything about a real situation.
          </p>
          <RadioCardGroup
            legend="Demo input: choose a path"
            value={selection}
            onChange={(v) => setSelection(v as FitDemoSelection)}
          >
            {DEMO_OPTIONS.map((o) => (
              <RadioCard key={o.value} value={o.value} title={o.title} />
            ))}
          </RadioCardGroup>
          <p
            className="mt-space-md font-fine-print text-fine-print text-ink-muted"
            data-testid="fit-status"
          >
            Fit status: REQUIRES_QUALIFIED_REVIEW
          </p>
        </SurfaceCard>

        <div className="flex flex-col gap-space-sm mt-space-xs mb-space-lg">
          <PrimaryButton trailingIcon="east" disabled={!selection} onClick={onContinue}>
            Continue to tonight's plan
          </PrimaryButton>
          <SecondaryAction to="/stop">I have questions about applicability</SecondaryAction>
          <ContentSlot slotId="safety.questions_help" />
        </div>
        <PhoneAwayNote />
      </div>
    </PageShell>
  );
}
