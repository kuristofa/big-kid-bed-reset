import {
  AppBar,
  ContentSlot,
  PageShell,
  PhoneAwayNote,
  PrimaryButton,
  RadioCard,
  RadioCardGroup,
  StepLabel,
} from "../components";
import { CAREGIVER_LABELS } from "../domain/planSummary";
import type { CaregiverMode } from "../domain/types";
import { useAfterStep } from "../routes/useAfterStep";
import { useDemoStore } from "../state/store";

const OPTIONS: { value: CaregiverMode; description: string }[] = [
  { value: "solo", description: "No handoff needed." },
  {
    value: "shared",
    description:
      "Another adult (co-caregiver, family member, babysitter or helper) helps with bedtime regularly or takes turns.",
  },
  { value: "rotating", description: "Different adults handle bedtime on different nights." },
];

/** f1_g_caregiver_coordination. */
export function CaregiversPage() {
  const { go, editing } = useAfterStep("/setup/decision");
  const mode = useDemoStore((s) => s.plan.caregiverMode);
  const setMode = useDemoStore((s) => s.setCaregiverMode);
  const completeStep = useDemoStore((s) => s.completeStep);

  return (
    <PageShell appBar={<AppBar title="Tonight's setup" stepLabel="Step 3 of 4 · Caregivers" />}>
      <div className="flex flex-col gap-space-base">
        <StepLabel>Step 3 of 4 · Bedtime coordination</StepLabel>
        <div className="flex flex-col gap-space-xs">
          <h2 className="font-headline-md text-headline-md text-ink tracking-tight">
            Does anyone else handle bedtime?
          </h2>
          <ContentSlot slotId="caregivers.coordination_guidance" />
        </div>

        <RadioCardGroup
          legend="Bedtime coordination setup"
          hideLegend
          value={mode}
          onChange={(v) => setMode(v as CaregiverMode)}
        >
          {OPTIONS.map((o) => (
            <RadioCard
              key={o.value}
              value={o.value}
              title={CAREGIVER_LABELS[o.value]}
              description={o.description}
            />
          ))}
        </RadioCardGroup>

        <div className="rounded-xl bg-surface-subtle p-space-base shadow-sm flex flex-col gap-space-xs">
          <div className="flex items-center gap-space-xs text-secondary">
            <span className="material-symbols-outlined" aria-hidden="true">
              check_circle
            </span>
            <h3 className="font-headline-sm text-headline-sm text-ink">
              Tonight Card can be shared
            </h3>
          </div>
          <p className="font-body-sm text-body-sm text-ink-muted leading-relaxed m-0">
            No extra accounts or purchases are needed to view or copy the handoff.
          </p>
        </div>

        <PrimaryButton
          trailingIcon="arrow_forward"
          disabled={!mode}
          onClick={() => {
            completeStep("caregivers");
            go();
          }}
        >
          {editing ? "Save changes" : "Save and continue"}
        </PrimaryButton>
        <PhoneAwayNote />
      </div>
    </PageShell>
  );
}
