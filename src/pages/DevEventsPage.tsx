import { AppBar, PageShell, SecondaryAction, SurfaceCard } from "../components";
import { OFFER } from "../config/offer.config";
import {
  createSession,
  redeliver,
  simulate,
  simulateChargeback,
  simulateRefund,
} from "../payments/sandboxProvider";
import { useDemoStore } from "../state/store";

/** Reviewer tools for the synthetic billing log. Registered only in dev and e2e builds. */
export function DevEventsPage() {
  const entitlement = useDemoStore((s) => s.entitlement);
  const billing = useDemoStore((s) => s.billing);
  const apply = useDemoStore((s) => s.applyCheckoutEvent);
  const resetBilling = useDemoStore((s) => s.resetBilling);
  const log = billing.eventLog;
  const last = log.length ? log[log.length - 1].event : null;

  const checkout = (kit: boolean, outcome: "success" | "failed" | "cancelled") => {
    const s = createSession({ kit, core: !entitlement.core });
    for (const e of simulate(s.sessionId, outcome)) apply(e);
  };

  return (
    <PageShell wide appBar={<AppBar title="Billing events (dev)" />}>
      <div className="flex flex-col gap-space-base">
        <SurfaceCard className="!p-space-base">
          <h2 className="font-headline-sm text-headline-sm text-ink">Billing state</h2>
          <dl className="m-0 mt-space-sm grid grid-cols-[minmax(0,auto)_minmax(0,1fr)] break-words gap-x-space-md gap-y-space-xs font-body-sm text-body-sm">
            <dt className="text-ink-muted">Entitlement</dt>
            <dd className="m-0" data-testid="ev-entitlement">
              core={String(entitlement.core)} kit={String(entitlement.kit)}
            </dd>
            <dt className="text-ink-muted">coreRefundStatus</dt>
            <dd className="m-0" data-testid="ev-core-refund">
              {billing.coreRefundStatus}
            </dd>
            <dt className="text-ink-muted">kitRefundStatus</dt>
            <dd className="m-0" data-testid="ev-kit-refund">
              {billing.kitRefundStatus}
            </dd>
            <dt className="text-ink-muted">coreChargebackStatus</dt>
            <dd className="m-0" data-testid="ev-core-chargeback">
              {billing.coreChargebackStatus}
            </dd>
            <dt className="text-ink-muted">kitChargebackStatus</dt>
            <dd className="m-0" data-testid="ev-kit-chargeback">
              {billing.kitChargebackStatus}
            </dd>
            <dt className="text-ink-muted">After a Core refund</dt>
            <dd className="m-0">{billing.kitAfterCoreRefund ?? "none"}</dd>
            <dt className="text-ink-muted">refundAccessPolicy</dt>
            <dd className="m-0" data-testid="ev-policy">
              {OFFER.refundAccessPolicy}
            </dd>
            <dt className="text-ink-muted">completedKitPurchaseDefinition</dt>
            <dd className="m-0">{OFFER.completedKitPurchaseDefinition}</dd>
            <dt className="text-ink-muted">Price display</dt>
            <dd className="m-0">{OFFER.PRICE_DISPLAY_STATUS}</dd>
          </dl>
          <p className="m-0 mt-space-sm font-label text-label text-ink" data-testid="ev-cap">
            Release cap: DISABLED · FOUNDER_DECISION_REQUIRED · shadow count{" "}
            {billing.shadowKitCount} (definition pending)
          </p>
        </SurfaceCard>

        <section aria-label="Simulate events" className="flex flex-col gap-space-xs">
          <h2 className="font-label text-label text-ink">Simulate</h2>
          <SecondaryAction onClick={() => checkout(false, "success")}>
            checkout.completed (Core)
          </SecondaryAction>
          <SecondaryAction onClick={() => checkout(true, "success")}>
            checkout.completed (Core + Kit)
          </SecondaryAction>
          <SecondaryAction onClick={() => checkout(false, "failed")}>
            payment.failed
          </SecondaryAction>
          <SecondaryAction onClick={() => checkout(false, "cancelled")}>
            checkout.cancelled
          </SecondaryAction>
          <SecondaryAction onClick={() => apply(simulateRefund("core"))}>
            refund.core
          </SecondaryAction>
          <SecondaryAction onClick={() => apply(simulateRefund("kit"))}>refund.kit</SecondaryAction>
          <SecondaryAction onClick={() => apply(simulateChargeback("core"))}>
            chargeback (Core)
          </SecondaryAction>
          <SecondaryAction onClick={() => apply(simulateChargeback("kit"))}>
            chargeback (Kit)
          </SecondaryAction>
          <SecondaryAction
            disabled={!last}
            onClick={() =>
              last &&
              apply(
                redeliver(
                  last.eventId,
                  log.map((l) => l.event),
                ),
              )
            }
          >
            Redeliver last event
          </SecondaryAction>
          <SecondaryAction onClick={resetBilling}>Reset billing (demo)</SecondaryAction>
        </section>

        <section aria-label="Event log" className="flex flex-col gap-space-sm">
          <h2 className="font-label text-label text-ink">Event log ({log.length})</h2>
          <div
            role="region"
            aria-label="Event log table"
            tabIndex={0}
            className="overflow-x-auto rounded-xl bg-surface"
          >
            <table data-testid="event-table" className="w-full min-w-[640px] text-left">
              <thead>
                <tr className="font-fine-print text-fine-print text-ink-muted">
                  <th scope="col" className="p-space-sm">
                    eventId
                  </th>
                  <th scope="col" className="p-space-sm">
                    Type
                  </th>
                  <th scope="col" className="p-space-sm">
                    Items
                  </th>
                  <th scope="col" className="p-space-sm">
                    Amount
                  </th>
                  <th scope="col" className="p-space-sm">
                    State
                  </th>
                  <th scope="col" className="p-space-sm">
                    Time
                  </th>
                  <th scope="col" className="p-space-sm">
                    Result
                  </th>
                </tr>
              </thead>
              <tbody className="font-body-sm text-body-sm text-ink">
                {[...log].reverse().map((l, i) => (
                  <tr key={`${l.event.eventId}-${i}`} data-result={l.result}>
                    <td className="p-space-sm break-all">{l.event.eventId}</td>
                    <td className="p-space-sm">{l.event.type}</td>
                    <td className="p-space-sm">{l.event.items.map((x) => x.item).join("+")}</td>
                    <td className="p-space-sm">{l.event.amountCents} ¢</td>
                    <td className="p-space-sm">{l.event.state}</td>
                    <td className="p-space-sm">{l.receivedAt.slice(11, 19)}</td>
                    <td className="p-space-sm">
                      {l.result}
                      {l.note ? ` · ${l.note}` : ""}
                    </td>
                  </tr>
                ))}
                {log.length === 0 && (
                  <tr>
                    <td colSpan={7} className="p-space-sm text-ink-muted">
                      No events yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </PageShell>
  );
}
