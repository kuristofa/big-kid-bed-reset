import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AppBar,
  ContentSlot,
  PageShell,
  PhoneAwayNote,
  PrimaryButton,
  SecondaryAction,
  SurfaceCard,
} from "../components";
import { OFFER } from "../config/offer.config";
import { useDemoStore } from "../state/store";

/** f1_a_fit_confirmation_1. Scope wording is qualified content: slots only. */
export function FitPage() {
  const navigate = useNavigate();
  const completeStep = useDemoStore((s) => s.completeStep);
  const [confirmed, setConfirmed] = useState(false);

  return (
    <PageShell appBar={<AppBar title="Confirm fit" showBack={false} />}>
      <div className="flex flex-col w-full pb-8">
        <div className="flex items-center justify-start mb-3">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-surface shadow-sm">
            <span className="w-2 h-2 rounded-full bg-secondary" aria-hidden="true" />
            <span className="font-fine-print text-fine-print text-ink-muted">
              Pre-purchase · Scope check
            </span>
          </div>
        </div>
        <div className="flex flex-col gap-2 mb-6">
          <h2 className="font-headline-lg text-headline-lg text-ink tracking-tight">
            Is {OFFER.productName} the right fit for tonight?
          </h2>
        </div>

        <div className="flex flex-col gap-4 mb-5">
          <SurfaceCard className="!p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h3 className="font-label text-label text-ink">This is built for</h3>
              <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-secondary-container text-on-secondary-container font-fine-print text-fine-print font-medium">
                In scope
              </span>
            </div>
            <ContentSlot slotId="fit.scope_statement" />
          </SurfaceCard>
          <SurfaceCard className="!p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h3 className="font-label text-label text-ink">This is not built for</h3>
              <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-surface-container-high text-on-surface-variant font-fine-print text-fine-print font-medium">
                Out of scope
              </span>
            </div>
            <ContentSlot slotId="fit.out_of_scope_conditions" />
          </SurfaceCard>
        </div>

        <div className="bg-surface-subtle rounded-2xl p-4 shadow-sm mb-6 flex items-start gap-3">
          <div className="w-7 h-7 rounded-full bg-surface flex items-center justify-center shrink-0 text-secondary mt-0.5 shadow-sm">
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              verified_user
            </span>
          </div>
          <div className="flex flex-col gap-1 min-w-0 flex-1">
            <h3 className="font-label text-label text-ink">Evidence and limits</h3>
            <ContentSlot slotId="fit.evidence_and_limits" />
          </div>
        </div>

        <label className="mb-5 flex min-h-12 cursor-pointer items-center gap-3 rounded-2xl bg-surface p-4 shadow-sm">
          <input
            type="checkbox"
            checked={confirmed}
            onChange={(e) => setConfirmed(e.target.checked)}
            className="h-6 w-6 rounded-lg border-field-border text-secondary focus:ring-0"
          />
          <span className="font-label text-label text-ink">
            I have read the scope information above
          </span>
        </label>

        <div className="flex flex-col gap-3">
          <PrimaryButton
            trailingIcon="arrow_forward"
            disabled={!confirmed}
            onClick={() => {
              completeStep("fit");
              navigate("/start");
            }}
          >
            Continue
          </PrimaryButton>
          <SecondaryAction to="/stop">Not what I need right now</SecondaryAction>
        </div>
        <PhoneAwayNote />
      </div>
    </PageShell>
  );
}
