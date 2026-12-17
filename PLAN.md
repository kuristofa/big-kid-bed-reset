# PLAN: Bedtime Stays Bedtime staging prototype

**Stack:** React 18 + Vite + TS + Tailwind v3, React Router, Zustand + localStorage, print CSS for
printables, Vitest + Playwright + axe. Local-only staging, private repo.

## Routes (route | design screen | offer item)

| Route                                                                                     | Design screen                         | Offer item                                                                       |
| ----------------------------------------------------------------------------------------- | ------------------------------------- | -------------------------------------------------------------------------------- |
| /fit                                                                                      | f1_a_fit_confirmation                 | Core 6 Right Fit guide                                                           |
| /start                                                                                    | f1_b_post_purchase_start              | Core 1 Guided System                                                             |
| /safety                                                                                   | f1_c_safety_applicability_placeholder | Right-Fit Safeguard (stub, out-of-scope -> /stop with REQUIRES_QUALIFIED_REVIEW) |
| /stop                                                                                     | f4_d_safety_escalation_placeholder    | out-of-scope stop                                                                |
| /setup/anchor                                                                             | f1_f_routine_trigger                  | Core 1                                                                           |
| /setup/pass                                                                               | f1_d_artifact_pass_setup              | Core 4 Bedtime Pass Setup                                                        |
| /setup/caregivers                                                                         | f1_g_caregiver_coordination           | Core 3                                                                           |
| /setup/decision                                                                           | c1_setup_decision_a_r1                | Core 1                                                                           |
| /tonight                                                                                  | c1_tonight_card_c_r1                  | Core 2 Quick Reference                                                           |
| /ready-check                                                                              | f2_c_tonight_ready_setup_check        | Core 7 (the design labels it Kit, the offer says Core)                           |
| /rehearsal                                                                                | f2_d_60_second_rehearsal              | Core 8 (the design labels it Kit, the offer says Core)                           |
| /handoff                                                                                  | f2_e_caregiver_handoff                | Core 3 (moved to Core)                                                           |
| /phone-away                                                                               | f1_i_phone_away                       | Core 1                                                                           |
| /home                                                                                     | f3_a_returning_home_2                 | Core 2 returning use                                                             |
| /review, /review/execution, /review/change, /review/circumstance, /review/late            | f4_a, f4_b, f4_c, (new), f4_e         | Core 5 Review Path                                                               |
| /print/playbook, /print/caregiver-card, /print/pass, /print/ready-check, /print/rehearsal | new, generated from plan data         | Kit 1-5                                                                          |
| /checkout                                                                                 | new                                   | Core $49 + optional Kit $17, simulated                                           |
| /dev, /dev/events                                                                         | new                                   | reviewer tools                                                                   |

**Excluded** (kept in `design/` only, not in offer): f1_e_reward_setup, f2_a_kit_preset_picker, f2_b_preset_configured_summary.

Machine-readable copy: `src/routes/routes.ts`. Content slots: `content/v0.json` (checked against the route table by a unit test).

## Phases and hour ceilings

| Phase | Scope                                                                                                                                           | Ceiling |
| ----- | ----------------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| 1     | Setup                                                                                                                                           | 2h      |
| 2     | Shared foundations                                                                                                                              | 4h      |
| 3     | Core journey (Checkpoint B)                                                                                                                     | 12h     |
| 4     | Core vs Kit printables + entitlement gate                                                                                                       | 8h      |
| 5     | Simulated checkout with idempotent events (paid, paid+kit, failed, cancelled, duplicate, refund core, refund kit) and disabled release-cap stub | 6h      |
| 6     | QA, Playwright journeys, screenshots, demo video, final checkpoint                                                                              | 4h      |

## Acceptance tests (internal matrix, results in docs/ACCEPTANCE_RESULTS.md) mapped to work

| Test                                            | Phase                         | How                                                                  |
| ----------------------------------------------- | ----------------------------- | -------------------------------------------------------------------- |
| T01 product identity, T02 source access         | 1                             | Approved design export (internal) inspected (42 screens)             |
| T03 core journey, no dead ends + DEMO watermark | 3, 6                          | Converted screens + Playwright journey; DemoBanner (done in 2)       |
| T04 fit boundary, no autonomous advice          | 3                             | /safety stub -> /stop with REQUIRES_QUALIFIED_REVIEW                 |
| T05 single-use pass unused->used once           | 2 (store + unit test), 3 (UI) | `markPassUsed`; guarded reset in /dev                                |
| T06 Core without bump                           | 4                             | Entitlement gate: Core-only reaches plan and quick reference         |
| T07 caregiver summary from same plan            | 3                             | /handoff generated from plan state                                   |
| T08 review path placeholders                    | 3                             | /review/* render slots only                                          |
| T09 Kit optionality                             | 4                             | Kit adds printables only; nothing essential gated                    |
| T10 print/download                              | 4                             | /print/* with print CSS, generated from plan data                    |
| T11 pricing display                             | 5                             | /checkout reads prices from offer.config.ts, "no subscription"       |
| T12 sandbox payment                             | 5                             | Core-only and Core+Kit mock entitlements                             |
| T13 idempotency                                 | 5                             | Duplicate event IDs cannot duplicate entitlement or counter          |
| T14 release limit disabled                      | 2 (flag), 5 (stub)            | `ORIGINAL_RELEASE_CAP_ENABLED = false`, FOUNDER_DECISION_REQUIRED    |
| T15 refund/chargeback                           | 5                             | Record "founder decision needed"; no invented rules                  |
| T16 clinical copy                               | 2, 3                          | ContentSlot for every action-guiding paragraph                       |
| T17 data minimisation                           | all                           | Synthetic fixture only; no logging of plan content; no network calls |
| T18 mobile / a11y                               | 2, 6                          | 375x812 + 1280x800 projects, axe scan per route, keyboard pass       |
| T19 repo reproduction                           | 1, 6                          | README, clean clone build                                            |
| T20 handoff integrity                           | 6                             | Demo video, test logs, module statuses, defect list                  |

## Status

- Phase 1: done. Phase 2: done. Phase 3 (Core journey): done, see docs/PHASE3_NOTES.md. Phase 4 (Kit printables): done, see docs/PHASE4_NOTES.md. Phase 5 (simulated checkout): done, see docs/PHASE5_NOTES.md. Phase 6 (QA and final handoff): done, see docs/FINAL_CHECKPOINT.md.
