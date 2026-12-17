import type { RefundAccessPolicy } from "../config/offer.config";

export type PurchaseItem = "core" | "kit";
export type SimulatedOutcome = "success" | "failed" | "cancelled";

export type CheckoutEventType =
  | "checkout.completed"
  | "payment.failed"
  | "checkout.cancelled"
  | "refund.core"
  | "refund.kit"
  | "chargeback";

export type CheckoutEventState = "completed" | "failed" | "cancelled" | "refunded" | "chargeback";

export interface LineItem {
  item: PurchaseItem;
  amountCents: number;
}

/** A local synthetic event. No provider, no card data, no personal fields, no subscription fields. */
export interface CheckoutEvent {
  kind: "synthetic";
  eventId: string;
  /** Same logical event delivered again under a new eventId carries the same key. */
  duplicateKey: string;
  type: CheckoutEventType;
  sessionId: string;
  items: LineItem[];
  /** Sum of the line items, in cents. */
  amountCents: number;
  currency: string;
  state: CheckoutEventState;
  createdAt: string;
}

export interface CheckoutSession {
  sessionId: string;
  items: LineItem[];
  amountCents: number;
  currency: string;
  createdAt: string;
}

export type RefundStatus =
  "NONE" | "RECORDED_POLICY_PENDING" | "REFUNDED_ACCESS_REVOKED" | "REFUNDED_ACCESS_KEPT";

/** FOUNDER_DECISION_REQUIRED: chargeback handling is undecided, so it is only ever recorded. */
export type ChargebackStatus = "NONE" | "RECORDED_POLICY_PENDING";

export const KIT_AFTER_CORE_REFUND_PENDING =
  "KIT_STATUS_AFTER_CORE_REFUND: FOUNDER_DECISION_REQUIRED";

export interface LoggedEvent {
  event: CheckoutEvent;
  result: "processed" | "duplicate";
  receivedAt: string;
  /** Neutral machine note, e.g. why a Kit line was not granted. */
  note: string | null;
}

export interface LastCheckout {
  status: "completed" | "failed" | "cancelled";
  eventId: string;
}

/** Everything the reducer owns. `core` / `kit` mirror the store's entitlement. */
export interface BillingState {
  core: boolean;
  kit: boolean;
  lastEventId: string | null;
  processedEventIds: string[];
  processedDuplicateKeys: string[];
  eventLog: LoggedEvent[];
  lastCheckout: LastCheckout | null;
  coreRefundStatus: RefundStatus;
  kitRefundStatus: RefundStatus;
  coreChargebackStatus: ChargebackStatus;
  kitChargebackStatus: ChargebackStatus;
  kitAfterCoreRefund: typeof KIT_AFTER_CORE_REFUND_PENDING | null;
  /** Dev display only. Never read by checkout. "definition pending". */
  shadowKitCount: number;
}

export interface BillingConfig {
  refundAccessPolicy: RefundAccessPolicy;
  releaseCapEnabled: boolean;
  releaseCap: number;
}
