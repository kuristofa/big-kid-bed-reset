import { useState } from "react";
import {
  AppBar,
  ContentSlot,
  PageShell,
  PhoneAwayNote,
  PrimaryButton,
  SecondaryAction,
  StatusChip,
  SurfaceCard,
} from "../components";

const ITEMS = [
  { value: "pass_missing", label: "The pass was misplaced or unavailable" },
  { value: "routine_missed", label: "The routine anchor didn't happen" },
  { value: "caregiver_mismatch", label: "Caregiver mismatch or handoff confusion" },
  { value: "hard_to_recall", label: "The plan was hard to recall in the moment" },
  { value: "other", label: "Something else got in the way" },
];

/** f4_b_execution_issue_review. Morning-token item removed (excluded feature). Guidance is a slot. */
export function ReviewExecutionPage() {
  const [picked, setPicked] = useState<string[]>([]);
  const [shown, setShown] = useState(false);
  const toggle = (v: string) =>
    setPicked((p) => (p.includes(v) ? p.filter((x) => x !== v) : [...p, v]));

  return (
    <PageShell appBar={<AppBar title="Practical review" />}>
      <div className="flex flex-col gap-space-base">
        <StatusChip>Practical friction review</StatusChip>
        <SurfaceCard className="!p-space-base flex items-start gap-space-md">
          <span className="material-symbols-outlined text-secondary" aria-hidden="true">
            verified_user
          </span>
          <div>
            <h2 className="font-headline-sm text-headline-sm text-ink">
              Your core choices stay saved
            </h2>
            <p className="m-0 mt-1 font-body-sm text-body-sm text-ink-muted">
              Reviewing does not change your saved plan. Only your own edits do.
            </p>
          </div>
        </SurfaceCard>

        <fieldset className="border-0 m-0 p-0 flex flex-col gap-space-md min-w-0">
          <legend className="font-label text-label text-ink mb-space-sm">
            What got in the way?{" "}
            <span className="font-fine-print text-fine-print text-ink-muted">
              (Select all that apply)
            </span>
          </legend>
          {ITEMS.map((i) => (
            <label
              key={i.value}
              className="flex min-h-12 cursor-pointer items-center gap-space-md rounded-xl bg-surface p-space-base shadow-sm"
            >
              <input
                type="checkbox"
                checked={picked.includes(i.value)}
                onChange={() => toggle(i.value)}
                className="h-6 w-6 rounded-lg border-field-border text-secondary focus:ring-0"
              />
              <span className="font-label text-label text-ink">{i.label}</span>
            </label>
          ))}
        </fieldset>

        {shown && (
          <section
            aria-label="Guidance"
            data-testid="review-guidance"
            className="flex flex-col gap-space-sm"
          >
            <h3 className="font-label text-label text-ink">Guidance</h3>
            <ContentSlot slotId="review_execution.guidance" />
          </section>
        )}

        <PrimaryButton
          trailingIcon="arrow_forward"
          disabled={picked.length === 0}
          onClick={() => setShown(true)}
        >
          Show guidance
        </PrimaryButton>
        <SecondaryAction to="/tonight">Keep plan as-is and return to Tonight Card</SecondaryAction>
        <PhoneAwayNote />
      </div>
    </PageShell>
  );
}
