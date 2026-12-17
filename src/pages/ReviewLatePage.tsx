import { useState } from "react";
import {
  AppBar,
  ContentSlot,
  PageShell,
  PhoneAwayNote,
  PrimaryButton,
  RadioCard,
  RadioCardGroup,
  StatusChip,
  SurfaceCard,
} from "../components";

const OPTIONS = [
  { value: "late_30", title: "Routine started more than 30 minutes late" },
  { value: "already_in_bed", title: "Child is already in bed or called out unexpectedly" },
  { value: "skipped_steps", title: "Some routine steps were skipped" },
];

/** f4_e_bedtime_already_started. Protocol content is a slot; no timing logic in code. */
export function ReviewLatePage() {
  const [choice, setChoice] = useState<string | null>(null);
  return (
    <PageShell appBar={<AppBar title="Bedtime already started" />}>
      <div className="flex flex-col gap-space-base">
        <StatusChip>Late start</StatusChip>
        <h2 className="font-headline-md text-headline-md text-ink tracking-tight">
          Bedtime already started or running late?
        </h2>
        <SurfaceCard className="!p-space-base flex items-start gap-space-md">
          <span className="material-symbols-outlined text-secondary" aria-hidden="true">
            verified_user
          </span>
          <div>
            <h3 className="font-headline-sm text-headline-sm text-ink">
              Your core setup remains saved
            </h3>
            <p className="m-0 mt-1 font-body-sm text-body-sm text-ink-muted">
              Reviewing does not change your saved plan.
            </p>
          </div>
        </SurfaceCard>

        <RadioCardGroup legend="What happened tonight?" value={choice} onChange={setChoice}>
          {OPTIONS.map((o) => (
            <RadioCard indicator="left" key={o.value} value={o.value} title={o.title} />
          ))}
        </RadioCardGroup>

        <section
          aria-label="Guidance"
          data-testid="review-guidance"
          className="flex flex-col gap-space-sm"
        >
          <h3 className="font-label text-label text-ink flex items-center gap-space-xs">
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              lock
            </span>
            Approved guidance
          </h3>
          <ContentSlot slotId="review_late.guidance" />
        </section>

        <PrimaryButton to="/tonight" trailingIcon="arrow_forward">
          Return to Tonight Card unchanged
        </PrimaryButton>
        <PhoneAwayNote />
      </div>
    </PageShell>
  );
}
