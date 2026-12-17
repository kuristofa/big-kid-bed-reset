import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type {
  CaregiverMode,
  DemoFixture,
  Entitlement,
  FitDemoSelection,
  HouseholdResponsePlan,
  PassFormat,
  PlanField,
  ResponseOptionId,
  RoutineAnchor,
  UserSession,
} from "../domain/types";
import { recovery } from "./recovery";
import { SETUP_STEPS } from "../domain/planSummary";
import { applyEvent, BILLING_CONFIG, initialBillingState } from "../payments/applyEvent";
import type { BillingState, CheckoutEvent, SimulatedOutcome } from "../payments/types";
import fixtureJson from "../fixtures/DEMO_SESSION.synthetic.json";

export const STORE_KEY = "bsb-demo-v1";
export const STORE_SCHEMA_VERSION = 4;
export const CONTENT_VERSION = "UNAPPROVED_PLACEHOLDERS_v0";
export const ANCHOR_TEXT_MAX = 40;

/** Billing record kept next to the entitlement (core / kit / lastEventId live in `entitlement`). */
export type BillingLedger = Omit<BillingState, "core" | "kit" | "lastEventId">;

/** What the buyer has chosen on /checkout so far (kept so a reload resumes it). */
export interface CheckoutDraft {
  kit: boolean;
  outcome: SimulatedOutcome;
}

export interface DemoData {
  session: UserSession;
  plan: HouseholdResponsePlan;
  entitlement: Entitlement;
  billing: BillingLedger;
  checkoutDraft: CheckoutDraft;
}

const initialLedger = (): BillingLedger => {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { core: _c, kit: _k, lastEventId: _l, ...ledger } = initialBillingState();
  return ledger;
};

export interface DemoActions {
  /** Merge non-choice fields into the plan (never touches passState: use markPassUsed). */
  updatePlan: (patch: Partial<Omit<HouseholdResponsePlan, "passState">>) => void;
  setRoutineAnchor: (anchor: RoutineAnchor, text?: string) => void;
  setPassFormat: (format: PassFormat) => void;
  setCaregiverMode: (mode: CaregiverMode) => void;
  setSelectedResponse: (option: ResponseOptionId) => void;
  setFitDemoSelection: (selection: FitDemoSelection) => void;
  setCaregiverHandoffText: (text: string | null) => void;
  setMockSelection: (key: string, value: string) => void;
  completeStep: (step: string) => void;
  setLastRoute: (route: string) => void;
  /** Staging entitlement simulation only. */
  setEntitlement: (patch: Partial<Pick<Entitlement, "core" | "kit" | "eventId">>) => void;
  /** Runs the idempotent billing reducer and mirrors the result into `entitlement`. */
  applyCheckoutEvent: (event: CheckoutEvent) => "processed" | "duplicate";
  setCheckoutDraft: (patch: Partial<CheckoutDraft>) => void;
  /** Dev only: clear the event log, refund records and entitlement. */
  resetBilling: () => void;
  /** unused -> used, once. Returns true if it changed state; a second call is a no-op returning false. */
  markPassUsed: () => boolean;
  /** Dev only: start a new night. Pass unused again, nightly checks cleared; the saved plan is kept. */
  resetNight: () => void;
  resetDemo: () => void;
  loadDemoFixture: () => void;
}

export type DemoStore = DemoData & DemoActions;

const newId = (prefix: string) =>
  `${prefix}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;

export function createInitialData(): DemoData {
  return {
    session: {
      demoSessionId: newId("DEMO"),
      contentVersion: CONTENT_VERSION,
      lastOpenedAt: new Date().toISOString(),
    },
    plan: {
      planId: newId("PLAN"),
      mockSelections: {},
      routineAnchor: null,
      routineAnchorText: "",
      passFormat: null,
      caregiverMode: null,
      selectedResponseOption: null,
      passState: "unused",
      passUsedAt: null,
      caregiverHandoffText: null,
      approvedContentVersion: null,
      reviewStatus: "REQUIRES_CONTENT_APPROVAL",
      progress: { completedSteps: [], lastRoute: null },
      planHistory: null,
      fit: { status: "REQUIRES_QUALIFIED_REVIEW", demoSelection: null },
    },
    entitlement: { core: false, kit: false, source: "STAGING_SYNTHETIC", eventId: null },
    billing: initialLedger(),
    checkoutDraft: { kit: false, outcome: "success" },
  };
}

export function dataFromFixture(f: DemoFixture): DemoData {
  const base = createInitialData();
  return {
    ...base,
    session: { ...base.session, demoSessionId: f.session_id, contentVersion: f.content_version },
    plan: {
      ...base.plan,
      planId: `PLAN-${f.session_id}`,
      mockSelections: { selected_response: f.plan.selected_response },
      passState: f.plan.pass_state === "used" ? "used" : "unused",
      caregiverHandoffText: f.plan.caregiver_handoff,
    },
    entitlement: {
      core: f.entitlements.core,
      kit: f.entitlements.kit,
      source: "STAGING_SYNTHETIC",
      eventId: null,
    },
  };
}

/** True once every setup step has been saved. */
export function isSetupComplete(plan: HouseholdResponsePlan): boolean {
  return SETUP_STEPS.every((s) => plan.progress.completedSteps.includes(s));
}

/** Migration stub: bump STORE_SCHEMA_VERSION and branch on `version` when the shape changes. */
const hasShape = (v: unknown): v is DemoData =>
  !!v &&
  typeof v === "object" &&
  ["session", "plan", "entitlement", "billing", "checkoutDraft"].every(
    (k) =>
      !!(v as Record<string, unknown>)[k] && typeof (v as Record<string, unknown>)[k] === "object",
  );

/** localStorage that treats unreadable JSON as "nothing saved" and flags the reset for the UI. */
const safeStorage = {
  getItem: (name: string) => {
    const raw = localStorage.getItem(name);
    if (raw === null) return null;
    try {
      JSON.parse(raw);
      return raw;
    } catch {
      localStorage.removeItem(name);
      recovery.happened = true;
      return null;
    }
  },
  setItem: (name: string, value: string) => localStorage.setItem(name, value),
  removeItem: (name: string) => localStorage.removeItem(name),
};

export function migrate(persisted: unknown, version: number): DemoData {
  if (version === STORE_SCHEMA_VERSION && hasShape(persisted)) return persisted;
  // v3 -> v4: the ledger gained chargeback statuses; everything else is kept.
  if (version === 3 && persisted && typeof persisted === "object") {
    const old = persisted as Partial<DemoData>;
    const fresh = createInitialData();
    return {
      session: old.session ?? fresh.session,
      plan: old.plan ?? fresh.plan,
      entitlement: old.entitlement ?? fresh.entitlement,
      billing: { ...fresh.billing, ...old.billing },
      checkoutDraft: old.checkoutDraft ?? fresh.checkoutDraft,
    };
  }
  // v2 -> v3: add the billing ledger and checkout draft; session, plan and entitlement are kept.
  if (version === 2 && persisted && typeof persisted === "object") {
    const old = persisted as Partial<DemoData>;
    const fresh = createInitialData();
    return {
      session: old.session ?? fresh.session,
      plan: old.plan ?? fresh.plan,
      entitlement: old.entitlement ?? fresh.entitlement,
      billing: fresh.billing,
      checkoutDraft: fresh.checkoutDraft,
    };
  }
  // Unknown/older/damaged shape: discard (staging demo data only) rather than guess, and say so.
  recovery.happened = true;
  return createInitialData();
}

export const useDemoStore = create<DemoStore>()(
  persist(
    (set, get) => {
      /** Set one plan choice. After setup is complete, a real change is recorded in planHistory. */
      const change = (
        field: PlanField,
        updated: string | null,
        apply: Partial<HouseholdResponsePlan>,
      ) =>
        set((s) => {
          const previous = (s.plan[field] as string | null) ?? null;
          const record =
            isSetupComplete(s.plan) && previous !== null && previous !== updated
              ? { field, previous, updated, changedAt: new Date().toISOString() }
              : s.plan.planHistory;
          return { plan: { ...s.plan, ...apply, planHistory: record } };
        });

      return {
        ...createInitialData(),

        updatePlan: (patch) =>
          set((s) => {
            // Runtime guard: the pass state only changes through markPassUsed / resetDemo.
            // eslint-disable-next-line @typescript-eslint/no-unused-vars
            const { passState: _blocked, ...safe } = patch as Partial<HouseholdResponsePlan>;
            return { plan: { ...s.plan, ...safe } };
          }),
        setRoutineAnchor: (anchor, text = "") => {
          const clean = anchor === "other" ? text.slice(0, ANCHOR_TEXT_MAX) : "";
          const anchorChanged = get().plan.routineAnchor !== anchor;
          change("routineAnchor", anchor, { routineAnchor: anchor });
          if (get().plan.routineAnchorText !== clean) {
            // Only "other" carries text; text edits are history-worthy only while the anchor stays "other".
            if (anchor === "other" && !anchorChanged)
              change("routineAnchorText", clean, { routineAnchorText: clean });
            else set((s) => ({ plan: { ...s.plan, routineAnchorText: clean } }));
          }
        },
        setPassFormat: (passFormat) => change("passFormat", passFormat, { passFormat }),
        setCaregiverMode: (caregiverMode) =>
          change("caregiverMode", caregiverMode, { caregiverMode }),
        setSelectedResponse: (o) =>
          change("selectedResponseOption", o, { selectedResponseOption: o }),
        setFitDemoSelection: (demoSelection) =>
          set((s) => ({ plan: { ...s.plan, fit: { ...s.plan.fit, demoSelection } } })),
        setCaregiverHandoffText: (text) =>
          set((s) => ({ plan: { ...s.plan, caregiverHandoffText: text } })),
        setMockSelection: (key, value) =>
          set((s) => ({
            plan: { ...s.plan, mockSelections: { ...s.plan.mockSelections, [key]: value } },
          })),
        completeStep: (step) =>
          set((s) =>
            s.plan.progress.completedSteps.includes(step)
              ? s
              : {
                  plan: {
                    ...s.plan,
                    progress: {
                      ...s.plan.progress,
                      completedSteps: [...s.plan.progress.completedSteps, step],
                    },
                  },
                },
          ),
        setLastRoute: (lastRoute) =>
          set((s) =>
            s.plan.progress.lastRoute === lastRoute
              ? s
              : { plan: { ...s.plan, progress: { ...s.plan.progress, lastRoute } } },
          ),
        setEntitlement: (patch) => set((s) => ({ entitlement: { ...s.entitlement, ...patch } })),

        markPassUsed: () => {
          if (get().plan.passState !== "unused") return false;
          set((s) => ({
            plan: { ...s.plan, passState: "used", passUsedAt: new Date().toISOString() },
          }));
          return true;
        },

        resetNight: () =>
          set((s) => ({
            plan: {
              ...s.plan,
              passState: "unused",
              passUsedAt: null,
              mockSelections: Object.fromEntries(
                Object.entries(s.plan.mockSelections).filter(([k]) => !k.startsWith("night_")),
              ),
              progress: {
                ...s.plan.progress,
                completedSteps: s.plan.progress.completedSteps.filter(
                  (x) => !["ready-check", "rehearsal", "handoff-viewed", "plan-known"].includes(x),
                ),
              },
            },
          })),
        applyCheckoutEvent: (event) => {
          const s = get();
          const before: BillingState = {
            ...s.billing,
            core: s.entitlement.core,
            kit: s.entitlement.kit,
            lastEventId: s.entitlement.eventId,
          };
          const after = applyEvent(before, event, BILLING_CONFIG);
          const duplicate = after.eventLog[after.eventLog.length - 1].result === "duplicate";
          const { core, kit, lastEventId, ...ledger } = after;
          set({
            billing: ledger,
            entitlement: { ...s.entitlement, core, kit, eventId: lastEventId },
          });
          return duplicate ? "duplicate" : "processed";
        },
        setCheckoutDraft: (patch) =>
          set((s) => ({ checkoutDraft: { ...s.checkoutDraft, ...patch } })),
        resetBilling: () =>
          set((s) => ({
            billing: initialLedger(),
            entitlement: { ...s.entitlement, core: false, kit: false, eventId: null },
          })),
        resetDemo: () => set(createInitialData()),
        loadDemoFixture: () => set(dataFromFixture(fixtureJson as DemoFixture)),
      };
    },
    {
      name: STORE_KEY,
      version: STORE_SCHEMA_VERSION,
      storage: createJSONStorage(() => safeStorage),
      partialize: (s): DemoData => ({
        session: s.session,
        plan: s.plan,
        entitlement: s.entitlement,
        billing: s.billing,
        checkoutDraft: s.checkoutDraft,
      }),
      migrate: (persisted, version) => migrate(persisted, version),
      // migrate only runs when the version differs, so check the shape of same-version data here.
      merge: (persisted, current) => {
        if (persisted == null) return current;
        if (hasShape(persisted)) return { ...current, ...persisted };
        recovery.happened = true;
        return current;
      },
    },
  ),
);
