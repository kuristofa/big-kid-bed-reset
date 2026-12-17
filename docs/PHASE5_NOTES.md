# Phase 5 notes: simulated checkout and entitlements

Everything here is a **local synthetic simulator**. No payment provider, no Stripe SDK or test mode, no card / bank / personal fields, no network calls (an e2e test watches for external requests).

## Event model (`src/payments/`)

`CheckoutEvent`: `kind: "synthetic"`, `eventId` (unique), `duplicateKey`, `type`, `sessionId`, `items[]` (`core` / `kit`, amount in cents), `amountCents` (sum), `currency`, `state`, `createdAt`. There is no subscription, recurring or customer field.

| Type                         | Emitted when                                                  | `state`     |
| ---------------------------- | ------------------------------------------------------------- | ----------- |
| `checkout.completed`         | simulated success; Core + Kit are two line items in one event | `completed` |
| `payment.failed`             | simulated failure                                             | `failed`    |
| `checkout.cancelled`         | simulated cancel                                              | `cancelled` |
| `refund.core` / `refund.kit` | reviewer tools only (`/dev/events`)                           | `refunded`  |

`sandboxProvider.ts`: `createSession({ kit, core = true })`, `simulate(sessionId, outcome)`, `simulateRefund(item)`, `redeliver(eventId, known?)` (replays an event unchanged). `createSession({ kit: true, core: false })` is the Kit add-on after Core.

`applyEvent(state, event, config)` is a pure reducer:

- **Idempotent.** An `eventId` or `duplicateKey` already processed changes nothing except a `duplicate` line in the log (no second entitlement, no second shadow count).
- `checkout.completed`: Core line -> `core`; Kit line -> `kit` **only if Core is active** in that event or an earlier one (otherwise the line is ignored and noted).
- `payment.failed` / `checkout.cancelled`: no access change; `lastCheckout` records the status for the UI.
- Refunds follow the policy switch below; a refund of one item never changes the other.
- The shadow Kit counter increments when a Kit is actually granted. It is read only by `/dev/events` and never by checkout (`capBlocksCheckout` always returns false).

State lives in the store (`bsb-demo-v1`, schema **4**; v2 -> v3 added the `billing` ledger and `checkoutDraft`, v3 -> v4 added the chargeback statuses; session, plan and entitlement are always kept). The draft (Kit ticked, chosen outcome) persists so a reload mid-checkout resumes.

## Policy switches (`src/config/offer.config.ts`) and defaults

| Switch                                 | Default                                                          | Effect                                                                                                                          |
| -------------------------------------- | ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `OFFER.refundAccessPolicy`             | `"UNDECIDED"` (future: `"REVOKE_ON_REFUND"`, `"KEEP_ON_REFUND"`) | UNDECIDED: refund recorded (`RECORDED_POLICY_PENDING`), access unchanged. REVOKE: that item only is removed. KEEP: access kept. |
| `OFFER.completedKitPurchaseDefinition` | `"UNDECIDED"`                                                    | Only labels the shadow counter "definition pending".                                                                            |
| `FLAGS.ORIGINAL_RELEASE_CAP_ENABLED`   | `false`                                                          | Inert. Even `true` blocks nothing, as the behaviour is undecided.                                                               |
| `ORIGINAL_RELEASE_CAP`                 | `20`                                                             | Never rendered to a buyer.                                                                                                      |
| `OFFER.PRICE_DISPLAY_STATUS`           | `"STAGING_PENDING_COMMERCIAL_VERIFICATION"`                      | Drives the "Prices shown for staging, pending commercial verification" note.                                                    |

Prices: Core 4900 cents, Kit 1700 cents, USD, one-time, no subscription.

## Screens

- `/checkout`: offer from config, Kit box unchecked by default, "DEMO CHECKOUT · NO REAL PAYMENT", link to `/fit`, the three existing checkout slots, an outcome selector and "Simulate purchase". Success -> `/start` with a "Saved" banner; failed / cancelled stay with a calm message and no access change. Core already active: "Already purchased" + link to `/home`, and only the Kit add-on (a Kit add-on success stays on `/checkout` with "Saved · Kit added", since `/start` would redirect to `/home` for a finished setup).
- Core gate panel now links to `/checkout` (and keeps the `/dev` hint in dev builds).
- `/dev/events` (dev and e2e builds only): event log table with duplicate / processed result, a button per event type, Redeliver last event, Reset billing, and the billing / policy / cap panel.

## FOUNDER_DECISION_REQUIRED items

1. Access after a refund (`refundAccessPolicy`), for Core and for the Kit separately. The 30-day refund wording itself is the `checkout.refund_policy` slot.
2. What happens to the Kit after a Core refund (recorded as `KIT_STATUS_AFTER_CORE_REFUND: FOUNDER_DECISION_REQUIRED` under REVOKE; never decided in code).
3. Meaning of a "completed Kit purchase" (payment captured? after the refund window? net of refunds and chargebacks?).
4. Original Release cap: whether and how it counts, what happens at the cap (block, review, retire), refund / chargeback effects, concurrency handling, launch policy. No buyer-visible counter, timer or scarcity text exists.
5. Chargebacks: the `chargeback` event is recorded only (`coreChargebackStatus` / `kitChargebackStatus` = `RECORDED_POLICY_PENDING`) and never changes access, under any refund policy. What a chargeback should do is undecided.
6. Final prices, currency display and their commercial verification before any public display.
7. Terms, privacy and right-fit text (slots `checkout.legal_terms`, `checkout.right_fit_safeguard`).

## Tests and screenshots

- Vitest: `src/payments/applyEvent.test.ts`, `src/routes/partE.test.tsx`, schema v3 cases in `src/state/store.test.ts`.
- Playwright: `e2e/partE.spec.ts`. `SAMPLES=1 npx playwright test partE --project=mobile` regenerates `docs/screenshots/phase5/`.
