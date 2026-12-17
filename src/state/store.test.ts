import { beforeEach, describe, expect, it } from "vitest";
import { STORE_KEY, STORE_SCHEMA_VERSION, migrate, useDemoStore } from "./store";

beforeEach(() => {
  localStorage.clear();
  useDemoStore.getState().resetDemo();
});

describe("persistence", () => {
  it("writes to localStorage under bsb-demo-v1 with a schema version", () => {
    useDemoStore.getState().setMockSelection("selected_response", "[DEMO]");
    const raw = JSON.parse(localStorage.getItem(STORE_KEY)!);
    expect(raw.version).toBe(STORE_SCHEMA_VERSION);
    expect(raw.state.plan.mockSelections.selected_response).toBe("[DEMO]");
    expect(raw.state.markPassUsed).toBeUndefined(); // actions are not persisted
  });

  it("rehydrates saved state after a reload", async () => {
    useDemoStore.getState().loadDemoFixture();
    useDemoStore.getState().markPassUsed();
    const saved = localStorage.getItem(STORE_KEY)!;

    // Simulate reload: wipe in-memory state, restore storage, rehydrate.
    useDemoStore.setState({ plan: { ...useDemoStore.getState().plan, passState: "unused" } });
    localStorage.setItem(STORE_KEY, saved);
    await useDemoStore.persist.rehydrate();

    const s = useDemoStore.getState();
    expect(s.plan.passState).toBe("used");
    expect(s.session.demoSessionId).toBe("DEMO-WF-001");
    expect(s.entitlement).toMatchObject({ core: true, kit: false, source: "STAGING_SYNTHETIC" });
  });

  it("migrate stub keeps current-version data and discards unknown versions", () => {
    const current = useDemoStore.getState();
    const keep = migrate(
      {
        session: current.session,
        plan: current.plan,
        entitlement: current.entitlement,
        billing: current.billing,
        checkoutDraft: current.checkoutDraft,
      },
      STORE_SCHEMA_VERSION,
    );
    expect(keep.session.demoSessionId).toBe(current.session.demoSessionId);
    const dropped = migrate({ junk: true }, 0);
    expect(dropped.plan.passState).toBe("unused");
  });
});

describe("single-use pass (T05)", () => {
  it("goes unused -> used once; a second call is a no-op", () => {
    const { markPassUsed } = useDemoStore.getState();
    expect(useDemoStore.getState().plan.passState).toBe("unused");
    expect(markPassUsed()).toBe(true);
    expect(useDemoStore.getState().plan.passState).toBe("used");
    expect(markPassUsed()).toBe(false);
    expect(useDemoStore.getState().plan.passState).toBe("used");
  });

  it("updatePlan cannot flip the pass state", () => {
    useDemoStore.getState().markPassUsed();
    // @ts-expect-error passState is excluded from updatePlan's patch type
    useDemoStore.getState().updatePlan({ passState: "unused" });
    // runtime guard: even if a caller bypasses types, the pass stays used
    expect(useDemoStore.getState().plan.passState).toBe("used");
  });
});

describe("reset and fixture", () => {
  it("resetDemo restores a fresh unused, entitlement-free state", () => {
    useDemoStore.getState().loadDemoFixture();
    useDemoStore.getState().markPassUsed();
    useDemoStore.getState().resetDemo();
    const s = useDemoStore.getState();
    expect(s.plan.passState).toBe("unused");
    expect(s.entitlement).toMatchObject({ core: false, kit: false, source: "STAGING_SYNTHETIC" });
    expect(s.plan.mockSelections).toEqual({});
  });

  it("loadDemoFixture loads the synthetic session", () => {
    useDemoStore.getState().loadDemoFixture();
    const s = useDemoStore.getState();
    expect(s.session.contentVersion).toBe("UNAPPROVED_PLACEHOLDERS_v0");
    expect(s.plan.fit.status).toBe("REQUIRES_QUALIFIED_REVIEW");
    expect(s.plan.mockSelections.selected_response).toContain("DEMO PLACEHOLDER");
  });
});

describe("schema v3 billing", () => {
  it("migrates v2 data, keeping plan and entitlement and adding billing", () => {
    const base = useDemoStore.getState();
    const v2 = {
      session: base.session,
      plan: base.plan,
      entitlement: { ...base.entitlement, core: true },
    };
    const m = migrate(v2, 2);
    expect(m.entitlement.core).toBe(true);
    expect(m.plan.planId).toBe(base.plan.planId);
    expect(m.billing.eventLog).toEqual([]);
    expect(m.checkoutDraft).toEqual({ kit: false, outcome: "success" });
  });

  it("billing and the checkout draft survive a reload", async () => {
    const { createSession, simulate } = await import("../payments/sandboxProvider");
    const s = useDemoStore.getState();
    s.setCheckoutDraft({ kit: true, outcome: "failed" });
    for (const e of simulate(createSession({ kit: true }).sessionId, "success"))
      s.applyCheckoutEvent(e);
    const saved = localStorage.getItem(STORE_KEY)!;
    useDemoStore.getState().resetBilling();
    localStorage.setItem(STORE_KEY, saved);
    await useDemoStore.persist.rehydrate();
    const r = useDemoStore.getState();
    expect(r.entitlement).toMatchObject({ core: true, kit: true });
    expect(r.billing.shadowKitCount).toBe(1);
    expect(r.checkoutDraft).toEqual({ kit: true, outcome: "failed" });
  });

  it("applyCheckoutEvent reports duplicates and does not change the entitlement twice", async () => {
    const { createSession, simulate, redeliver } = await import("../payments/sandboxProvider");
    const [e] = simulate(createSession({ kit: true }).sessionId, "success");
    const s = useDemoStore.getState();
    expect(s.applyCheckoutEvent(e)).toBe("processed");
    expect(s.applyCheckoutEvent(redeliver(e.eventId))).toBe("duplicate");
    expect(useDemoStore.getState().billing.shadowKitCount).toBe(1);
  });
});

describe("schema v4 chargeback statuses", () => {
  it("migrates v3 data, adding chargeback statuses and keeping the rest", () => {
    const base = useDemoStore.getState();
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { coreChargebackStatus: _c, kitChargebackStatus: _k, ...oldBilling } = base.billing;
    const m = migrate(
      {
        session: base.session,
        plan: base.plan,
        entitlement: { ...base.entitlement, core: true },
        billing: { ...oldBilling, shadowKitCount: 3 },
        checkoutDraft: { kit: true, outcome: "failed" },
      },
      3,
    );
    expect(m.entitlement.core).toBe(true);
    expect(m.billing.shadowKitCount).toBe(3);
    expect(m.billing.coreChargebackStatus).toBe("NONE");
    expect(m.billing.kitChargebackStatus).toBe("NONE");
    expect(m.checkoutDraft).toEqual({ kit: true, outcome: "failed" });
  });
});
