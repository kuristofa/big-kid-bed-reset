import { useEffect, useState } from "react";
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
import { OFFER } from "../config/offer.config";
import { CONTENT } from "../domain/contentSource";
import { buildPlanSummary, summaryToText } from "../domain/planSummary";
import { useDemoStore } from "../state/store";

/** f2_e_caregiver_handoff (Core). Generated from buildPlanSummary only; no personal details. */
export function HandoffPage() {
  const plan = useDemoStore((s) => s.plan);
  const setText = useDemoStore((s) => s.setCaregiverHandoffText);
  const completeStep = useDemoStore((s) => s.completeStep);
  const summary = buildPlanSummary(plan, CONTENT);
  const text = summaryToText(summary, OFFER.productName);
  const [status, setStatus] = useState<"Saved" | "Copied" | "Copy not available">("Saved");

  useEffect(() => {
    completeStep("handoff-viewed");
    if (plan.caregiverHandoffText !== text) setText(text);
  }, [text, plan.caregiverHandoffText, setText, completeStep]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setStatus("Copied");
    } catch {
      setStatus("Copy not available");
    }
  };

  return (
    <PageShell appBar={<AppBar title="Caregiver handoff" />}>
      <div className="flex flex-col gap-space-base">
        <StatusChip>Shared plan · Same page for every caregiver</StatusChip>
        <h2 className="font-headline-md text-headline-md text-ink tracking-tight">
          Tonight's bedtime handoff.
        </h2>

        <div
          role="status"
          data-testid="handoff-status"
          className="rounded-xl bg-surface-subtle px-space-base py-space-sm font-fine-print text-fine-print text-ink-muted"
        >
          {status}
        </div>

        <section aria-label="Setup at a glance" className="flex flex-col gap-space-sm">
          <h3 className="font-label text-label text-ink">Setup at a glance</h3>
          <SummaryRows summary={summary} />
        </section>

        <section aria-label="Shared response" className="flex flex-col gap-space-sm">
          <h3 className="font-label text-label text-ink">Shared response</h3>
          {summary.response.content && <ContentSlot slotId={summary.response.content.slotId} />}
          <ContentSlot slotId={summary.handoffResponse.slotId} />
          <ContentSlot slotId="handoff.sequence_steps" />
        </section>

        <SurfaceCard className="!p-space-base">
          <h3 className="font-label text-label text-ink mb-space-sm">Handoff text</h3>
          <pre
            data-testid="handoff-text"
            className="m-0 whitespace-pre-wrap break-words font-body-sm text-body-sm text-ink-muted"
          >
            {text}
          </pre>
        </SurfaceCard>

        <PrimaryButton onClick={copy} trailingIcon="content_copy">
          Copy handoff text
        </PrimaryButton>
        <PrimaryButton to="/phone-away" trailingIcon="arrow_forward">
          I have the plan
        </PrimaryButton>
        <SecondaryAction to="/tonight">Need to review Tonight Card</SecondaryAction>
        <SecondaryAction to="/print/caregiver-card">Print version</SecondaryAction>
        <div className="flex items-center gap-2 text-ink-muted font-fine-print text-fine-print">
          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
            check_circle
          </span>
          No app download or account needed to view this page.
        </div>
        <PhoneAwayNote />
      </div>
    </PageShell>
  );
}
