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
import { RESPONSE_OPTION_LABELS, RESPONSE_OPTION_SLOTS } from "../domain/planSummary";
import type { ResponseOptionId } from "../domain/types";
import { useAfterStep } from "../routes/useAfterStep";
import { useDemoStore } from "../state/store";

const IDS = Object.keys(RESPONSE_OPTION_LABELS) as ResponseOptionId[];

/** c1_setup_decision_a_r1. Option wording and the recommended starting point are slots. */
export function DecisionPage() {
  const { go, editing } = useAfterStep("/tonight");
  const selected = useDemoStore((s) => s.plan.selectedResponseOption);
  const setSelected = useDemoStore((s) => s.setSelectedResponse);
  const completeStep = useDemoStore((s) => s.completeStep);

  return (
    <PageShell appBar={<AppBar title="Tonight's setup" stepLabel="Step 4 of 4 · Response" />}>
      <div className="flex flex-col">
        <div className="pt-4 pb-2 flex flex-col gap-2">
          <StepLabel>Step 4 of 4 · Build tonight's plan</StepLabel>
          <h2 className="mt-2 font-headline-lg text-headline-lg text-ink font-bold tracking-tight">
            Choose the version to use tonight.
          </h2>
        </div>

        <div className="mt-4 mb-4 flex flex-col gap-2">
          <h3 className="font-label text-label text-ink">Recommended starting point</h3>
          <ContentSlot slotId="decision.recommended_default" />
          <ContentSlot slotId="decision.response_options" />
        </div>

        <RadioCardGroup
          legend="Household response option"
          value={selected}
          onChange={(v) => setSelected(v as ResponseOptionId)}
        >
          {IDS.map((id) => (
            <RadioCard
              key={id}
              value={id}
              title={RESPONSE_OPTION_LABELS[id]}
              description={<ContentSlot slotId={RESPONSE_OPTION_SLOTS[id]} />}
            />
          ))}
        </RadioCardGroup>

        <div className="mt-8 flex flex-col gap-3 w-full">
          <PrimaryButton
            trailingIcon="arrow_forward"
            disabled={!selected}
            onClick={() => {
              completeStep("decision");
              go();
            }}
          >
            {editing ? "Save changes" : "Use this"}
          </PrimaryButton>
          <p className="text-center font-fine-print text-fine-print text-ink-muted m-0">
            You can change this later.
          </p>
        </div>
        <PhoneAwayNote />
      </div>
    </PageShell>
  );
}
