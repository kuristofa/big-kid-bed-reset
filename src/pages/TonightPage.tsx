import { useState } from "react";
import {
  AppBar,
  ContentSlot,
  PageShell,
  PhoneAwayNote,
  PrimaryButton,
  SecondaryAction,
  SummaryRows,
} from "../components";
import { CONTENT } from "../domain/contentSource";
import { buildPlanSummary } from "../domain/planSummary";
import { useDemoStore } from "../state/store";

const formatTime = (iso: string | null) =>
  iso ? new Date(iso).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }) : "";

/** c1_tonight_card_c_r1. Quick Reference built from buildPlanSummary; guidance text is slots only. */
export function TonightPage() {
  const plan = useDemoStore((s) => s.plan);
  const markPassUsed = useDemoStore((s) => s.markPassUsed);
  const completeStep = useDemoStore((s) => s.completeStep);
  const summary = buildPlanSummary(plan, CONTENT);
  const [confirming, setConfirming] = useState(false);

  return (
    <PageShell appBar={<AppBar title="Tonight Card" />}>
      <div className="flex flex-col w-full pb-8">
        <div className="flex items-center gap-2 mb-3 px-1">
          <span className="w-2 h-2 rounded-full bg-secondary" aria-hidden="true" />
          <span className="font-label text-label text-secondary tracking-wide uppercase">
            Tonight
          </span>
          <span className="font-fine-print text-fine-print text-ink-muted">· Quick reference</span>
        </div>
        <div className="mb-5 px-1">
          <h2 className="font-headline-md text-headline-md text-ink tracking-tight">
            Your plan is saved.
          </h2>
          {!summary.complete && (
            <p
              className="font-body-sm text-body-sm text-ink-muted mt-1"
              data-testid="plan-incomplete"
            >
              Some setup choices are missing: {summary.missing.join(", ")}.
            </p>
          )}
        </div>

        <section
          aria-label="Tonight's structure"
          className="bg-surface rounded-2xl shadow-sm p-4 md:p-5 mb-6 flex flex-col gap-4"
        >
          <div className="bg-surface-subtle rounded-xl p-3 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-full bg-primary-container text-on-primary flex items-center justify-center">
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  bedtime
                </span>
              </div>
              <h3 className="font-label text-label text-ink">Tonight's structure</h3>
            </div>
            <span className="font-fine-print text-fine-print text-ink-muted">1 active plan</span>
          </div>

          <div className="bg-surface-subtle rounded-xl p-4 border-l-4 border-border-soft">
            <div className="flex items-center justify-between mb-3.5">
              <div className="flex items-center gap-1.5 text-secondary">
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  token
                </span>
                <h3 className="font-label text-label uppercase tracking-wider text-xs font-semibold">
                  Agreement &amp; pass
                </h3>
              </div>
              <span className="font-fine-print text-fine-print px-2 py-0.5 rounded bg-surface text-ink-muted font-medium border border-border-soft/60">
                Setup
              </span>
            </div>
            <div className="space-y-3">
              <SummaryRows summary={summary} />
              <div className="bg-surface rounded-lg p-3 border border-border-soft/40">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="font-fine-print text-fine-print text-ink-muted">Pass rules</span>
                  <span
                    className="font-fine-print text-fine-print px-2 py-0.5 rounded bg-surface-subtle text-ink-muted"
                    data-testid="pass-state"
                  >
                    {summary.pass.state === "used"
                      ? `Used · ${formatTime(summary.pass.usedAt)}`
                      : "Unused"}
                  </span>
                </div>
                <ContentSlot slotId="pass.single_use_rules" />
              </div>
            </div>
          </div>

          <div className="bg-[#F4F8F7] rounded-xl p-4 border-l-4 border-secondary ring-1 ring-secondary/15">
            <div className="flex items-center justify-between mb-3.5">
              <div className="flex items-center gap-1.5 text-secondary">
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  psychology_alt
                </span>
                <h3 className="font-label text-label uppercase tracking-wider text-xs font-bold">
                  In the moment
                </h3>
              </div>
              <span className="font-fine-print text-fine-print px-2 py-0.5 rounded bg-secondary-container/60 text-on-secondary-container font-semibold">
                Quick reference
              </span>
            </div>
            <div className="space-y-3">
              <div className="bg-surface rounded-lg p-3.5 border border-secondary/20 shadow-sm">
                <div className="flex items-center gap-1.5 mb-1">
                  <span
                    className="material-symbols-outlined text-[16px] text-secondary"
                    aria-hidden="true"
                  >
                    record_voice_over
                  </span>
                  <span className="font-fine-print text-fine-print text-on-secondary-container font-semibold uppercase tracking-wide">
                    Selected response · {summary.response.label ?? "not set"}
                  </span>
                </div>
                {summary.response.content && (
                  <ContentSlot slotId={summary.response.content.slotId} />
                )}
                <div className="mt-2">
                  <ContentSlot slotId={summary.quickReference.slotId} />
                </div>
              </div>
              <div className="bg-surface/90 rounded-lg p-3 border border-secondary/10">
                <span className="font-fine-print text-fine-print text-ink-muted block mb-1">
                  Parent care
                </span>
                <ContentSlot slotId="tonight.parent_care" />
              </div>
              <div className="bg-surface/90 rounded-lg p-3 border border-secondary/10">
                <span className="font-fine-print text-fine-print text-ink-muted block mb-1">
                  If another ordinary exit happens
                </span>
                <ContentSlot slotId="tonight.exceptions_note" />
              </div>
            </div>
          </div>
        </section>

        <section
          aria-label="Bedtime pass"
          className="bg-surface rounded-2xl shadow-sm p-4 mb-6 flex flex-col gap-3"
        >
          <h3 className="font-label text-label text-ink">Bedtime pass</h3>
          {summary.pass.state === "used" ? (
            <p className="m-0 font-body-sm text-body-sm text-ink-muted" role="status">
              Pass used at {formatTime(summary.pass.usedAt)}. It stays used until a new night
              starts.
            </p>
          ) : confirming ? (
            <div role="group" aria-label="Confirm pass use" className="flex flex-col gap-2">
              <p className="m-0 font-body-sm text-body-sm text-ink">
                Mark the pass as used? A pass can be marked used only once.
              </p>
              <PrimaryButton
                onClick={() => {
                  markPassUsed();
                  setConfirming(false);
                }}
              >
                Yes, mark as used
              </PrimaryButton>
              <SecondaryAction onClick={() => setConfirming(false)}>Cancel</SecondaryAction>
            </div>
          ) : (
            <SecondaryAction onClick={() => setConfirming(true)}>Mark pass as used</SecondaryAction>
          )}
        </section>

        <div className="flex flex-col gap-3 w-full">
          <PrimaryButton
            to="/ready-check"
            trailingIcon="check_circle"
            onClick={() => completeStep("plan-known")}
          >
            I know the plan
          </PrimaryButton>
          <SecondaryAction to="/plan/edit">Edit something</SecondaryAction>
          <SecondaryAction to="/print/playbook">Print version</SecondaryAction>
        </div>
        <PhoneAwayNote />
      </div>
    </PageShell>
  );
}
