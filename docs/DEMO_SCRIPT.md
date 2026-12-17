# Demo script (5-8 minutes, presenter reads aloud)

Setup: `npm run dev`, open http://localhost:5173/dev on a phone-sized window (375 px wide) and press **Reset demo**. Keep `docs/FOUNDER_DECISIONS.md` open for questions. A silent version of this path is `docs/demo/demo-tour.webm` (`npm run demo:record`).

Say up front: "This is a staging demo with fake data. Every screen carries the DEMO banner. The wording that tells a parent what to do is not written yet. Where it will go, you will see a boxed placeholder. Nothing here is clinical advice."

## 1. New buyer: Core only (about 2 min)

1. **/fit.** "First the fit check. The scope text is a placeholder box: a qualified reviewer writes it." Tick the confirmation, Continue.
2. **Gate panel.** "Core is not active yet, so Core screens are closed. Everything before payment stays open." Tap **Go to demo checkout**.
3. **/checkout.** Point out the **DEMO CHECKOUT · NO REAL PAYMENT** label, $49 one-time, no subscription, and the Kit unchecked. "The Core is complete without the Kit. The prices are staging labels until the founder verifies them." Point at the three boxed slots (refund terms, legal terms, right-fit text): "Placeholders; I do not write these." Leave outcome on Success, **Simulate purchase**.
4. **/start.** "Saved. Core is active. No card, no network call: a local simulator."
5. **Setup, four steps** (Build tonight's plan, then In scope): routine anchor, pass format, caregivers, response option. "These are choices only. The wording behind Option A / B / C is a placeholder slot." _Founder decision / content hold: the recommended default is a slot, so nothing is pre-selected._
6. **/tonight.** "One card built from the saved plan. The same data feeds the handoff and the printables, so they cannot disagree." Show Mark pass as used once (cannot be used twice).

## 2. Using it (about 1.5 min)

7. **/handoff.** "Same-page summary for a second caregiver. No names, no personal details." Tap Copy handoff text.
8. **/ready-check → /rehearsal → /phone-away.** Tick the checklist, start the 60-second timer, step through, finish. "The step wording is a slot." On /phone-away: "Then the phone goes away."
9. **Reload, then open `/`.** "It lands on /home with the same plan: nothing was lost."
10. **/review** (optional): "If something changed. Every branch is a placeholder; the safety branch goes to /stop."

## 3. Out of scope (about 1 min)

11. **/safety.** "The real suitability questions do not exist yet. This DEMO INPUT selector stands in." Choose **Out of scope** (or **Unsure**), Continue.
12. **/stop.** "The app stops. It gives no advice and no diagnosis; it says REQUIRES_QUALIFIED_REVIEW and points back to the fit check." _Content hold: stop and referral wording belongs to a qualified reviewer._

## 4. Core + Kit (about 1.5 min)

13. Open **/print/playbook** before buying the Kit. "Without the Kit you get this calm note and a link back. Core screens are unchanged." Go to **/checkout** (it says Already purchased), tick the Kit, Simulate purchase.
14. **/print/playbook**, **/print/pass**. "Five printables: playbook, caregiver card, pass (four cut-outs a page), ready check, rehearsal. They are generated from the same plan, with nothing the Core does not show." Press **Print / Save as PDF**; show the DEMO label and the version and date in the footer. Samples: `docs/samples/`.

## 5. Billing panel (about 1.5 min)

15. **/dev/events** (dev builds only). "This is for reviewers." Show entitlement, `refundAccessPolicy: UNDECIDED`, and the cap line **DISABLED · FOUNDER_DECISION_REQUIRED · shadow count 1 (definition pending)**.
16. Tap **Redeliver last event**: "Same event again: logged as duplicate, nothing changes." Tap **refund.kit**: "Recorded, policy pending, access stays." Tap **chargeback (Kit)**: same.
17. Close: "Three kinds of open item: approved content (`docs/CONTENT_SLOTS.csv`), founder decisions (`docs/FOUNDER_DECISIONS.md`), and known limits (`docs/DEFECTS.md`). Release state is TECHNICALLY_COMPLETE_PENDING_CONTENT."

## Questions you will get

- _Can a customer pay?_ No. A local simulator only; no provider, no card fields.
- _Is the limit of 20 Kits live?_ No. It is off, never shown to buyers and never blocks a purchase.
- _What if someone refunds?_ Recorded; access rules are a founder decision.
