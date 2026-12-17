import { FLAGS, OFFER, ORIGINAL_RELEASE_CAP } from "../config/offer.config";
import {
  KIT_AFTER_CORE_REFUND_PENDING,
  type BillingConfig,
  type BillingState,
  type CheckoutEvent,
} from "./types";

export const BILLING_CONFIG: BillingConfig = {
  refundAccessPolicy: OFFER.refundAccessPolicy,
  releaseCapEnabled: FLAGS.ORIGINAL_RELEASE_CAP_ENABLED,
  releaseCap: ORIGINAL_RELEASE_CAP,
};

export const MAX_LOG = 200;

export function initialBillingState(): BillingState {
  return {
    core: false,
    kit: false,
    lastEventId: null,
    processedEventIds: [],
    processedDuplicateKeys: [],
    eventLog: [],
    lastCheckout: null,
    coreRefundStatus: "NONE",
    kitRefundStatus: "NONE",
    coreChargebackStatus: "NONE",
    kitChargebackStatus: "NONE",
    kitAfterCoreRefund: null,
    shadowKitCount: 0,
  };
}

/**
 * The Original Release cap never blocks checkout. FOUNDER_DECISION_REQUIRED: what the cap would do
 * (review, retire, block) and how it counts is undecided, so even an enabled flag blocks nothing.
 */
export function capBlocksCheckout(_state: BillingState, _config: BillingConfig): boolean {
  void _state;
  void _config;
  return false;
}

function log(
  state: BillingState,
  event: CheckoutEvent,
  result: "processed" | "duplicate",
  receivedAt: string,
  note: string | null,
): BillingState["eventLog"] {
  return [...state.eventLog, { event, result, receivedAt, note }].slice(-MAX_LOG);
}

/**
 * Pure, idempotent billing reducer. An eventId (or duplicateKey) already processed changes nothing
 * except a "duplicate" log line. Entitlement only ever changes through this function.
 */
export function applyEvent(
  state: BillingState,
  event: CheckoutEvent,
  config: BillingConfig,
  receivedAt: string = event.createdAt,
): BillingState {
  if (
    state.processedEventIds.includes(event.eventId) ||
    state.processedDuplicateKeys.includes(event.duplicateKey)
  ) {
    return { ...state, eventLog: log(state, event, "duplicate", receivedAt, null) };
  }

  let { core, kit, shadowKitCount } = state;
  let { lastCheckout, coreRefundStatus, kitRefundStatus, kitAfterCoreRefund } = state;
  let { coreChargebackStatus, kitChargebackStatus } = state;
  let note: string | null = null;
  let changedAccess = false;

  switch (event.type) {
    case "checkout.completed": {
      const hasCore = event.items.some((i) => i.item === "core");
      const hasKit = event.items.some((i) => i.item === "kit");
      if (hasCore && !core) {
        core = true;
        changedAccess = true;
      }
      if (hasKit) {
        if (core) {
          // Core is active (this event or an earlier one), so the Kit may be granted.
          if (!kit) {
            kit = true;
            changedAccess = true;
            shadowKitCount += 1; // dev display only, "definition pending"
          }
        } else {
          note = "Kit line ignored: Core is not active";
        }
      }
      lastCheckout = { status: "completed", eventId: event.eventId };
      break;
    }
    case "payment.failed":
      lastCheckout = { status: "failed", eventId: event.eventId };
      break;
    case "checkout.cancelled":
      lastCheckout = { status: "cancelled", eventId: event.eventId };
      break;
    case "chargeback": {
      // FOUNDER_DECISION_REQUIRED: chargeback handling. Recorded only: no access change under any
      // current config, and the other item is never touched.
      if (event.items.some((i) => i.item === "core"))
        coreChargebackStatus = "RECORDED_POLICY_PENDING";
      if (event.items.some((i) => i.item === "kit"))
        kitChargebackStatus = "RECORDED_POLICY_PENDING";
      break;
    }
    case "refund.kit": {
      // FOUNDER_DECISION_REQUIRED: access after a refund. UNDECIDED records and changes nothing.
      if (config.refundAccessPolicy === "REVOKE_ON_REFUND") {
        kit = false;
        kitRefundStatus = "REFUNDED_ACCESS_REVOKED";
        changedAccess = true;
      } else if (config.refundAccessPolicy === "KEEP_ON_REFUND") {
        kitRefundStatus = "REFUNDED_ACCESS_KEPT";
      } else {
        kitRefundStatus = "RECORDED_POLICY_PENDING";
      }
      break;
    }
    case "refund.core": {
      if (config.refundAccessPolicy === "REVOKE_ON_REFUND") {
        core = false;
        coreRefundStatus = "REFUNDED_ACCESS_REVOKED";
        changedAccess = true;
        // Kit is deliberately left alone: what happens to it is not decided.
        kitAfterCoreRefund = KIT_AFTER_CORE_REFUND_PENDING;
      } else if (config.refundAccessPolicy === "KEEP_ON_REFUND") {
        coreRefundStatus = "REFUNDED_ACCESS_KEPT";
      } else {
        coreRefundStatus = "RECORDED_POLICY_PENDING";
      }
      break;
    }
  }

  return {
    core,
    kit,
    lastEventId: changedAccess ? event.eventId : state.lastEventId,
    processedEventIds: [...state.processedEventIds, event.eventId],
    processedDuplicateKeys: [...state.processedDuplicateKeys, event.duplicateKey],
    eventLog: log(state, event, "processed", receivedAt, note),
    lastCheckout,
    coreRefundStatus,
    kitRefundStatus,
    coreChargebackStatus,
    kitChargebackStatus,
    kitAfterCoreRefund,
    shadowKitCount,
  };
}
