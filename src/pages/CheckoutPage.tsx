import { useState } from "react";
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
  StatusChip,
  SurfaceCard,
} from "../components";
import { formatPrice, OFFER } from "../config/offer.config";
import { createSession, simulate } from "../payments/sandboxProvider";
import type { SimulatedOutcome } from "../payments/types";
import { useDemoStore } from "../state/store";

type Message = { kind: "failed" | "cancelled" | "saved"; text: string };

const PRICE_NOTE: Record<typeof OFFER.PRICE_DISPLAY_STATUS, string> = {
  STAGING_PENDING_COMMERCIAL_VERIFICATION:
    "Prices shown for staging, pending commercial verification",
};

/**
 * Simulated checkout (no Stitch screen). A local synthetic payment: no provider, no card fields,
 * no network. The outcome is chosen by the reviewer; the entitlement only changes through the
 * billing reducer.
 */
export function CheckoutPage() {
  const navigate = useNavigate();
  const { core, kit: hasKit } = useDemoStore((s) => s.entitlement);
  const draft = useDemoStore((s) => s.checkoutDraft);
  const setDraft = useDemoStore((s) => s.setCheckoutDraft);
  const applyCheckoutEvent = useDemoStore((s) => s.applyCheckoutEvent);
  const [message, setMessage] = useState<Message | null>(null);

  const bothOwned = core && hasKit;
  const kitOnly = core && !hasKit;
  const nothingToBuy = kitOnly && !draft.kit;

  const purchase = () => {
    const session = createSession({ kit: draft.kit, core: !core });
    for (const event of simulate(session.sessionId, draft.outcome)) applyCheckoutEvent(event);
    if (draft.outcome === "success") {
      setDraft({ kit: false });
      if (kitOnly) setMessage({ kind: "saved", text: "Saved · Kit added" });
      else navigate("/start", { state: { purchased: true } });
    } else if (draft.outcome === "failed") {
      setMessage({
        kind: "failed",
        text: "The simulated payment did not go through. No access was changed. You can try again.",
      });
    } else {
      setMessage({ kind: "cancelled", text: "Checkout cancelled. No access was changed." });
    }
  };

  return (
    <PageShell appBar={<AppBar title="Checkout" />}>
      <div className="flex flex-col gap-space-base">
        <StatusChip>DEMO CHECKOUT · NO REAL PAYMENT</StatusChip>
        <h2 className="font-headline-md text-headline-md text-ink tracking-tight">
          {OFFER.productName}
        </h2>

        {message && (
          <div
            role="status"
            data-testid="checkout-message"
            data-kind={message.kind}
            className="rounded-xl bg-surface-subtle p-space-base font-body-md text-body-md text-ink"
          >
            {message.text}
          </div>
        )}

        {core && (
          <SurfaceCard className="!p-space-base flex flex-col gap-space-sm">
            <div data-testid="already-purchased" className="flex flex-col gap-space-sm">
              <h3 className="font-headline-sm text-headline-sm text-ink">Already purchased</h3>
              <p className="m-0 font-body-sm text-body-sm text-ink-muted">
                {hasKit ? "Core and the Kit are active." : "Core is active."}
              </p>
              <SecondaryAction to="/home">Go to your plan</SecondaryAction>
            </div>
          </SurfaceCard>
        )}

        {!core && (
          <SurfaceCard className="!p-space-base flex flex-col gap-space-xs">
            <h3 className="font-headline-sm text-headline-sm text-ink">
              {OFFER.core.label} · {formatPrice(OFFER.core.priceCents)} one-time
            </h3>
            <p className="m-0 font-body-sm text-body-sm text-ink-muted">No subscription</p>
            <p className="m-0 font-body-sm text-body-sm text-ink-muted">
              The Core is complete without the Kit.
            </p>
          </SurfaceCard>
        )}

        {!hasKit && (
          <SurfaceCard className="!p-space-base">
            <label className="flex min-h-12 cursor-pointer items-start gap-space-md">
              <input
                type="checkbox"
                checked={draft.kit}
                onChange={(e) => setDraft({ kit: e.target.checked })}
                className="mt-1 h-6 w-6 shrink-0 rounded-lg border-field-border text-secondary focus:ring-0"
              />
              <span className="flex flex-col gap-space-xs">
                <span className="font-headline-sm text-headline-sm text-ink">
                  {OFFER.kit.label} · +{formatPrice(OFFER.kit.priceCents)} one-time
                </span>
                <span className="font-body-sm text-body-sm text-ink-muted">
                  Optional add-on: print-ready versions of the same plan.
                </span>
              </span>
            </label>
          </SurfaceCard>
        )}

        <p className="m-0 font-fine-print text-fine-print text-ink-muted">
          {PRICE_NOTE[OFFER.PRICE_DISPLAY_STATUS]}
        </p>

        <SecondaryAction to="/fit">Check if this is the right fit</SecondaryAction>

        <section aria-label="Refund and terms" className="flex flex-col gap-space-sm">
          <h3 className="font-label text-label text-ink">Refund and terms</h3>
          <ContentSlot slotId="checkout.refund_policy" />
          <ContentSlot slotId="checkout.legal_terms" />
          <ContentSlot slotId="checkout.right_fit_safeguard" />
        </section>

        {!bothOwned && (
          <>
            <RadioCardGroup
              legend="DEMO: choose a simulated outcome"
              value={draft.outcome}
              onChange={(v) => setDraft({ outcome: v as SimulatedOutcome })}
            >
              <RadioCard value="success" title="Success" />
              <RadioCard value="failed" title="Failed" />
              <RadioCard value="cancelled" title="Cancelled" />
            </RadioCardGroup>
            <PrimaryButton trailingIcon="arrow_forward" disabled={nothingToBuy} onClick={purchase}>
              Simulate purchase
            </PrimaryButton>
          </>
        )}
        <PhoneAwayNote />
      </div>
    </PageShell>
  );
}
