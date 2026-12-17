import {
  AppBar,
  ContentSlot,
  PageShell,
  PhoneAwayNote,
  PrimaryButton,
  RadioCard,
  RadioCardGroup,
  SecondaryAction,
  StepLabel,
} from "../components";
import { PASS_FORMAT_LABELS } from "../domain/planSummary";
import type { PassFormat } from "../domain/types";
import { useAfterStep } from "../routes/useAfterStep";
import { useDemoStore } from "../state/store";

const OPTIONS: { value: PassFormat; icon: string; description: string }[] = [
  { value: "handwritten", icon: "edit_note", description: "Index card, sticky note or paper slip" },
  { value: "digital", icon: "smartphone", description: "Shown on a screen, no physical slip" },
  { value: "printed", icon: "print", description: "A printable sheet" },
];

/** f1_d_artifact_pass_setup. Rules about the single-use pass are slots. */
export function PassSetupPage() {
  const { go, editing } = useAfterStep("/setup/caregivers");
  const passFormat = useDemoStore((s) => s.plan.passFormat);
  const setPassFormat = useDemoStore((s) => s.setPassFormat);
  const completeStep = useDemoStore((s) => s.completeStep);

  return (
    <PageShell appBar={<AppBar title="Tonight's setup" stepLabel="Step 2 of 4 · Bedtime pass" />}>
      <div className="flex flex-col">
        <div className="flex flex-col space-y-space-xs mb-space-base">
          <StepLabel>Step 2 of 4 · Bedtime pass format</StepLabel>
          <h2 className="font-headline-md text-headline-md text-ink tracking-tight">
            Choose your bedtime pass format
          </h2>
          <ContentSlot slotId="pass.format_guidance" />
        </div>

        <div className="flex items-start gap-space-sm p-space-base rounded-xl bg-surface-subtle mb-space-lg">
          <span
            className="material-symbols-outlined text-[20px] text-secondary mt-0.5 shrink-0"
            aria-hidden="true"
          >
            info
          </span>
          <div className="flex flex-col space-y-space-xs">
            <span className="font-label text-label text-ink">Printing is optional</span>
            <p className="font-fine-print text-fine-print text-ink-muted leading-relaxed m-0">
              You do not need a printer to use this app.
            </p>
          </div>
        </div>

        <RadioCardGroup
          legend="Bedtime pass format"
          hideLegend
          value={passFormat}
          onChange={(v) => setPassFormat(v as PassFormat)}
        >
          {OPTIONS.map((o) => (
            <RadioCard
              key={o.value}
              value={o.value}
              icon={o.icon}
              title={PASS_FORMAT_LABELS[o.value]}
              description={o.description}
            />
          ))}
        </RadioCardGroup>

        <div className="mt-space-lg flex flex-col gap-space-md">
          <h3 className="font-label text-label text-ink">Single-use pass rules</h3>
          <ContentSlot slotId="pass.single_use_rules" />
          <ContentSlot slotId="pass.after_use_text" />
        </div>

        <div className="mt-space-xl flex flex-col space-y-space-md">
          <PrimaryButton
            trailingIcon="arrow_forward"
            disabled={!passFormat}
            onClick={() => {
              completeStep("pass");
              go();
            }}
          >
            {editing ? "Save changes" : "Use this format"}
          </PrimaryButton>
        </div>
        {passFormat === "printed" && (
          <SecondaryAction to="/print/pass">Print version</SecondaryAction>
        )}
        <PhoneAwayNote />
      </div>
    </PageShell>
  );
}
