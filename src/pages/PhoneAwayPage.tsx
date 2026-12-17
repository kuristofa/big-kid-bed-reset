import { useState } from "react";
import { ContentSlot, PageShell, PrimaryButton, SummaryRows, SecondaryAction } from "../components";
import { CONTENT } from "../domain/contentSource";
import { buildPlanSummary } from "../domain/planSummary";
import { useDemoStore } from "../state/store";

/** f1_i_phone_away. Summary drawer built from buildPlanSummary; no sample scripts. */
export function PhoneAwayPage() {
  const plan = useDemoStore((s) => s.plan);
  const summary = buildPlanSummary(plan, CONTENT);
  const [open, setOpen] = useState(false);

  return (
    <PageShell>
      <div className="flex flex-col items-center text-center gap-space-base pt-space-xl">
        <div className="w-16 h-16 rounded-full bg-surface flex items-center justify-center shadow-sm">
          <span
            className="material-symbols-outlined text-[32px] text-primary-container"
            aria-hidden="true"
          >
            bedtime
          </span>
        </div>
        <h1 className="font-display text-display text-ink tracking-tight">You're ready.</h1>
        <p className="m-0 font-headline-sm text-headline-sm text-ink">Put the phone away.</p>
        <ContentSlot slotId="phoneaway.closing_note" />

        {!open && (
          <div className="w-full pt-space-lg">
            <SecondaryAction onClick={() => setOpen(true)}>Glance at plan again</SecondaryAction>
          </div>
        )}
        {open && (
          <section
            aria-label="Tonight's summary"
            data-testid="plan-drawer"
            className="w-full text-left bg-surface rounded-2xl shadow-sm p-space-base flex flex-col gap-space-md"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-label text-label text-ink">Tonight's summary</h2>
              <button
                type="button"
                aria-label="Close summary"
                onClick={() => setOpen(false)}
                className="min-w-12 min-h-12 flex items-center justify-center rounded-full hover:bg-surface-subtle"
              >
                <span className="material-symbols-outlined" aria-hidden="true">
                  close
                </span>
              </button>
            </div>
            <SummaryRows summary={summary} />
            <PrimaryButton to="/tonight">Open Tonight Card</PrimaryButton>
          </section>
        )}
      </div>
    </PageShell>
  );
}
