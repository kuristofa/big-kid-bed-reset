/**
 * Single source of truth for product name, prices and feature flags.
 * Nothing else in the codebase may hard-code these values.
 * STAGING DEMO ONLY - commercial terms are unconfirmed.
 */

/** Access rule after a refund. FOUNDER_DECISION_REQUIRED: undecided, so nothing is assumed. */
export type RefundAccessPolicy = "UNDECIDED" | "REVOKE_ON_REFUND" | "KEEP_ON_REFUND";
/** What counts as a "completed Kit purchase". FOUNDER_DECISION_REQUIRED. */
export type CompletedKitPurchaseDefinition = "UNDECIDED";

export const OFFER = {
  productName: "Bedtime Stays Bedtime",
  currency: "USD",
  core: { id: "core", label: "Core", priceCents: 4900, oneTime: true },
  kit: { id: "kit", label: "Tonight-Ready Bedtime Kit", priceCents: 1700, oneTime: true },
  subscription: false,
  releaseState: "STAGING_DEMO",
  demoBannerText: "DEMO · NOT CLINICALLY APPROVED",
  /**
   * FOUNDER_DECISION_REQUIRED: what happens to access when a purchase is refunded (30-day refund
   * language is a source claim, not a confirmed rule). UNDECIDED = refunds are recorded and
   * access is not changed. Future values: "REVOKE_ON_REFUND" | "KEEP_ON_REFUND".
   */
  refundAccessPolicy: "UNDECIDED" as RefundAccessPolicy,
  /**
   * FOUNDER_DECISION_REQUIRED: the meaning of "completed Kit purchase" (paid? after the refund
   * window? net of refunds / chargebacks?). Until decided, the dev-only shadow counter is labelled
   * "definition pending".
   */
  completedKitPurchaseDefinition: "UNDECIDED" as CompletedKitPurchaseDefinition,
  /** Prices are staging labels until the commercial owner verifies them. */
  PRICE_DISPLAY_STATUS: "STAGING_PENDING_COMMERCIAL_VERIFICATION",
} as const;

/** "$49", "$17", "$49.50": whole dollars have no decimals. */
export const formatPrice = (cents: number) =>
  `$${cents % 100 === 0 ? cents / 100 : (cents / 100).toFixed(2)}`;

export const FLAGS = {
  /**
   * FOUNDER_DECISION_REQUIRED: "first 20 completed Kit purchases" Original Release rule.
   * The definition of "completed", refund/chargeback effects, concurrency handling and launch
   * policy are undecided. Keep false: no counter, timer or scarcity claim may be shown to buyers.
   */
  ORIGINAL_RELEASE_CAP_ENABLED: false,
  /** Staging only. Never true in this prototype: no live payments, no Stripe. */
  LIVE_PAYMENTS_ENABLED: false,
} as const;

/**
 * FOUNDER_DECISION_REQUIRED - inert while ORIGINAL_RELEASE_CAP_ENABLED is false. Counting rules,
 * refunds / chargebacks and concurrency handling are all undecided; this number is never shown to
 * a buyer and never blocks checkout.
 */
export const ORIGINAL_RELEASE_CAP = 20;
