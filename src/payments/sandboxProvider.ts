import { OFFER } from "../config/offer.config";
import type {
  CheckoutEvent,
  CheckoutEventType,
  CheckoutSession,
  LineItem,
  PurchaseItem,
  SimulatedOutcome,
} from "./types";

/**
 * Local synthetic payment simulator. No provider, no network, no card / bank / personal fields.
 * Everything it returns is plain data for `applyEvent`.
 */

const sessions = new Map<string, CheckoutSession>();
const emitted = new Map<string, CheckoutEvent>();
let counter = 0;
const uid = (prefix: string) =>
  `${prefix}_${Date.now().toString(36)}${(counter++).toString(36)}${Math.random()
    .toString(36)
    .slice(2, 6)}`;

const line = (item: PurchaseItem): LineItem => ({
  item,
  amountCents: item === "core" ? OFFER.core.priceCents : OFFER.kit.priceCents,
});
const total = (items: LineItem[]) => items.reduce((n, i) => n + i.amountCents, 0);

/** `core` defaults to true; pass core:false for a Kit add-on bought after Core. */
export function createSession({
  kit,
  core = true,
}: {
  kit: boolean;
  core?: boolean;
}): CheckoutSession {
  const items = [...(core ? [line("core")] : []), ...(kit ? [line("kit")] : [])];
  const session: CheckoutSession = {
    sessionId: uid("cs_synthetic"),
    items,
    amountCents: total(items),
    currency: OFFER.currency,
    createdAt: new Date().toISOString(),
  };
  sessions.set(session.sessionId, session);
  return session;
}

function emit(
  type: CheckoutEventType,
  state: CheckoutEvent["state"],
  sessionId: string,
  items: LineItem[],
): CheckoutEvent {
  const event: CheckoutEvent = {
    kind: "synthetic",
    eventId: uid("evt_synthetic"),
    duplicateKey: `${type}:${sessionId}:${items.map((i) => i.item).join("+")}`,
    type,
    sessionId,
    items,
    amountCents: total(items),
    currency: OFFER.currency,
    state,
    createdAt: new Date().toISOString(),
  };
  emitted.set(event.eventId, event);
  return event;
}

const OUTCOME_TYPE: Record<SimulatedOutcome, [CheckoutEventType, CheckoutEvent["state"]]> = {
  success: ["checkout.completed", "completed"],
  failed: ["payment.failed", "failed"],
  cancelled: ["checkout.cancelled", "cancelled"],
};

/** Emits the event(s) a provider would send for this session and outcome. */
export function simulate(sessionId: string, outcome: SimulatedOutcome): CheckoutEvent[] {
  const session = sessions.get(sessionId);
  if (!session) throw new Error(`Unknown synthetic session: ${sessionId}`);
  const [type, state] = OUTCOME_TYPE[outcome];
  return [emit(type, state, session.sessionId, session.items)];
}

/** Refund of one item, for the reviewer tools. */
export function simulateRefund(item: PurchaseItem, sessionId = uid("cs_synthetic")): CheckoutEvent {
  return emit(item === "core" ? "refund.core" : "refund.kit", "refunded", sessionId, [line(item)]);
}

/** Chargeback of one item (reviewer tools). Recorded only; see applyEvent. */
export function simulateChargeback(
  item: PurchaseItem,
  sessionId = uid("cs_synthetic"),
): CheckoutEvent {
  return emit("chargeback", "chargeback", sessionId, [line(item)]);
}

/** Replays an existing event unchanged (same eventId). `known` is searched first, then this run. */
export function redeliver(eventId: string, known: readonly CheckoutEvent[] = []): CheckoutEvent {
  const found = known.find((e) => e.eventId === eventId) ?? emitted.get(eventId);
  if (!found) throw new Error(`Unknown synthetic event: ${eventId}`);
  return { ...found, items: found.items.map((i) => ({ ...i })) };
}

/** Test helper. */
export function _resetSandbox() {
  sessions.clear();
  emitted.clear();
}
