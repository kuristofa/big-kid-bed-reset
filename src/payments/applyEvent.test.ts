import { beforeEach, describe, expect, it } from "vitest";
import { FLAGS, OFFER, ORIGINAL_RELEASE_CAP } from "../config/offer.config";
import { applyEvent, BILLING_CONFIG, capBlocksCheckout, initialBillingState } from "./applyEvent";
import {
  _resetSandbox,
  createSession,
  redeliver,
  simulate,
  simulateRefund,
} from "./sandboxProvider";
import type { BillingConfig, BillingState, CheckoutEvent } from "./types";

const POLICIES = ["UNDECIDED", "REVOKE_ON_REFUND", "KEEP_ON_REFUND"] as const;
const cfg = (refundAccessPolicy: BillingConfig["refundAccessPolicy"]): BillingConfig => ({
  ...BILLING_CONFIG,
  refundAccessPolicy,
});
const UNDECIDED = cfg("UNDECIDED");

const purchase = (
  kit: boolean,
  core = true,
  outcome: "success" | "failed" | "cancelled" = "success",
) => simulate(createSession({ kit, core }).sessionId, outcome)[0];
const run = (events: CheckoutEvent[], config = UNDECIDED, s = initialBillingState()) =>
  events.reduce((st, e) => applyEvent(st, e, config), s);
const access = (s: BillingState) => ({ core: s.core, kit: s.kit });

beforeEach(() => _resetSandbox());

describe("config", () => {
  it("prices and policy switches", () => {
    expect(OFFER.core.priceCents).toBe(4900);
    expect(OFFER.kit.priceCents).toBe(1700);
    expect(OFFER.currency).toBe("USD");
    expect(OFFER.core.oneTime && OFFER.kit.oneTime).toBe(true);
    expect(OFFER.subscription).toBe(false);
    expect(OFFER.refundAccessPolicy).toBe("UNDECIDED");
    expect(OFFER.completedKitPurchaseDefinition).toBe("UNDECIDED");
    expect(OFFER.PRICE_DISPLAY_STATUS).toBe("STAGING_PENDING_COMMERCIAL_VERIFICATION");
    expect(FLAGS.ORIGINAL_RELEASE_CAP_ENABLED).toBe(false);
    expect(ORIGINAL_RELEASE_CAP).toBe(20);
  });
});

describe("purchases", () => {
  it("core only", () => {
    const e = purchase(false);
    expect(e.items.map((i) => i.item)).toEqual(["core"]);
    expect(e.amountCents).toBe(4900);
    const s = run([e]);
    expect(access(s)).toEqual({ core: true, kit: false });
    expect(s.shadowKitCount).toBe(0);
    expect(s.lastCheckout?.status).toBe("completed");
  });

  it("core + kit in one event with two line items", () => {
    const e = purchase(true);
    expect(e.type).toBe("checkout.completed");
    expect(e.items.map((i) => i.item)).toEqual(["core", "kit"]);
    expect(e.amountCents).toBe(6600);
    const s = run([e]);
    expect(access(s)).toEqual({ core: true, kit: true });
    expect(s.shadowKitCount).toBe(1);
  });

  it("a Kit add-on after Core is allowed", () => {
    const s = run([purchase(false), purchase(true, false)]);
    expect(access(s)).toEqual({ core: true, kit: true });
  });

  it("failed and cancelled change no access and record the status", () => {
    const f = run([purchase(true, true, "failed")]);
    expect(access(f)).toEqual({ core: false, kit: false });
    expect(f.lastCheckout?.status).toBe("failed");
    const c = run([purchase(true, true, "cancelled")]);
    expect(access(c)).toEqual({ core: false, kit: false });
    expect(c.lastCheckout?.status).toBe("cancelled");
    // and they do not remove access that already exists
    const after = run(
      [purchase(false, true, "failed"), purchase(false, true, "cancelled")],
      UNDECIDED,
      run([purchase(true)]),
    );
    expect(access(after)).toEqual({ core: true, kit: true });
  });

  it("kit can never be granted without core", () => {
    const s = run([purchase(true, false)]); // a Kit-only event before any Core
    expect(access(s)).toEqual({ core: false, kit: false });
    expect(s.shadowKitCount).toBe(0);
    expect(s.eventLog[0].note).toMatch(/Core is not active/);
    // a later Core purchase does not retroactively grant that Kit line
    expect(access(run([purchase(false)], UNDECIDED, s))).toEqual({ core: true, kit: false });
  });
});

describe("idempotency", () => {
  it("a repeated eventId changes nothing but a duplicate log line", () => {
    const e = purchase(true);
    const once = run([e]);
    const twice = run([redeliver(e.eventId, [e])], UNDECIDED, once);
    expect(access(twice)).toEqual(access(once));
    expect(twice.shadowKitCount).toBe(1);
    expect(twice.processedEventIds).toEqual(once.processedEventIds);
    expect(twice.eventLog.map((l) => l.result)).toEqual(["processed", "duplicate"]);
  });

  it("the same logical event under a new eventId is also a duplicate", () => {
    const e = purchase(true);
    const again = { ...e, eventId: "evt_other" };
    const s = run([e, again]);
    expect(s.shadowKitCount).toBe(1);
    expect(s.eventLog[1].result).toBe("duplicate");
  });

  it("a duplicate refund is not applied twice", () => {
    const r = simulateRefund("kit");
    const s = run([purchase(true), r, r], cfg("REVOKE_ON_REFUND"));
    expect(s.eventLog.map((l) => l.result)).toEqual(["processed", "processed", "duplicate"]);
  });

  it("redeliver of an unknown event throws", () => {
    expect(() => redeliver("nope")).toThrow();
  });
});

describe.each(POLICIES)("refunds under %s", (policy) => {
  const c = cfg(policy);
  const bought = () => run([purchase(true)], c);

  it("refund.kit only ever touches the Kit", () => {
    const s = run([simulateRefund("kit")], c, bought());
    expect(s.core).toBe(true);
    expect(s.coreRefundStatus).toBe("NONE");
    expect(s.kit).toBe(policy !== "REVOKE_ON_REFUND");
    expect(s.kitRefundStatus).toBe(
      {
        UNDECIDED: "RECORDED_POLICY_PENDING",
        REVOKE_ON_REFUND: "REFUNDED_ACCESS_REVOKED",
        KEEP_ON_REFUND: "REFUNDED_ACCESS_KEPT",
      }[policy],
    );
  });

  it("refund.core never touches the Kit and decides nothing about it", () => {
    const s = run([simulateRefund("core")], c, bought());
    expect(s.kit).toBe(true);
    expect(s.kitRefundStatus).toBe("NONE");
    expect(s.core).toBe(policy !== "REVOKE_ON_REFUND");
    expect(s.coreRefundStatus).toBe(
      {
        UNDECIDED: "RECORDED_POLICY_PENDING",
        REVOKE_ON_REFUND: "REFUNDED_ACCESS_REVOKED",
        KEEP_ON_REFUND: "REFUNDED_ACCESS_KEPT",
      }[policy],
    );
    expect(s.kitAfterCoreRefund).toBe(
      policy === "REVOKE_ON_REFUND"
        ? "KIT_STATUS_AFTER_CORE_REFUND: FOUNDER_DECISION_REQUIRED"
        : null,
    );
  });

  it("a refund never changes the shadow counter", () => {
    const s = run([simulateRefund("kit")], c, bought());
    expect(s.shadowKitCount).toBe(1);
  });
});

describe("release cap", () => {
  it("never blocks checkout, even with a huge shadow count or the flag on", () => {
    const big = { ...initialBillingState(), shadowKitCount: 999 };
    expect(capBlocksCheckout(big, BILLING_CONFIG)).toBe(false);
    expect(capBlocksCheckout(big, { ...BILLING_CONFIG, releaseCapEnabled: true })).toBe(false);
    const s = run([purchase(true)], UNDECIDED, big);
    expect(access(s)).toEqual({ core: true, kit: true });
    expect(s.shadowKitCount).toBe(1000);
  });
});

describe("event shape", () => {
  it("is synthetic, has unique ids and no subscription or personal fields", () => {
    const events = [
      purchase(true),
      purchase(false),
      purchase(true, true, "failed"),
      simulateRefund("kit"),
    ];
    expect(new Set(events.map((e) => e.eventId)).size).toBe(events.length);
    for (const e of events) {
      expect(e.kind).toBe("synthetic");
      expect(e.duplicateKey).toBeTruthy();
      expect(Object.keys(e).sort()).toEqual([
        "amountCents",
        "createdAt",
        "currency",
        "duplicateKey",
        "eventId",
        "items",
        "kind",
        "sessionId",
        "state",
        "type",
      ]);
      expect(JSON.stringify(e)).not.toMatch(/subscri|recurring|interval|email|card|name|address/i);
    }
  });
});

import { simulateChargeback } from "./sandboxProvider";

describe.each(POLICIES)("chargeback under %s", (policy) => {
  const c = cfg(policy);
  const bought = () => run([purchase(true)], c);

  it.each(["core", "kit"] as const)("%s chargeback is recorded only: no access change", (item) => {
    const before = bought();
    const s = run([simulateChargeback(item)], c, before);
    expect(access(s)).toEqual({ core: true, kit: true });
    expect(s[`${item}ChargebackStatus`]).toBe("RECORDED_POLICY_PENDING");
    const other = item === "core" ? "kit" : "core";
    expect(s[`${other}ChargebackStatus`]).toBe("NONE");
    expect(s.coreRefundStatus).toBe("NONE");
    expect(s.kitRefundStatus).toBe("NONE");
    expect(s.shadowKitCount).toBe(1);
  });

  it("a duplicate chargeback is a no-op", () => {
    const e = simulateChargeback("kit");
    const once = run([e], c, bought());
    const twice = run([{ ...e }, { ...e, eventId: "evt_resend" }], c, once);
    expect(twice.processedEventIds).toEqual(once.processedEventIds);
    expect(twice.eventLog.slice(-2).map((l) => l.result)).toEqual(["duplicate", "duplicate"]);
    expect(access(twice)).toEqual(access(once));
  });
});
