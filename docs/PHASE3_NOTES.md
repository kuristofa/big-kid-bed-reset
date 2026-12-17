# Phase 3 notes: Core journey

Routes converted (gated by `entitlement.core` unless noted): `/fit` (open), `/start`, `/safety`, `/stop` (open),
`/setup/anchor|pass|caregivers|decision`, `/tonight`, `/plan/edit`, `/ready-check`, `/rehearsal`, `/handoff`,
`/phone-away`, `/home`, `/review`, `/review/execution|change|late`. `/print/*` and `/checkout` are still Phase 2
placeholders (Phases 4 and 5). Screenshots: `docs/screenshots/phase3/`.

## Design-export text replaced with content slots

- f1_a: scope intro, "built for" and "not built for" lists, "Zero guesswork or diagnostic labeling" -> `fit.*`
- f1_b: reassurance headline/paragraph, step 3 text ("execute calmly") -> `start.*`; "~90 seconds" / "about 2 minutes" timing claims dropped
- f1_c: "We verify that tonight is safe and suitable" intro, both question cards, stopping criteria -> `safety.*`
- f4_d: "Pause tonight's plan. A different next step is required", pediatric / emergency cards, "plan is placed on hold" -> `stop.*`
- f1_f: "Anchor tonight's cue to a habit...", cue-sequence card ("Your child's standard signal...", "10-second reference check on phrasing") -> `anchor.routine_trigger_guidance`
- f1_d: format descriptions ("Write tonight's agreed cue...") and "Recommended starting point" -> `pass.*`
- f1_g: "routines work best when everyone uses the same cues" -> `caregivers.coordination_guidance`
- c1_setup_decision: "Recommended option" -> `decision.recommended_default`, `decision.option_a|b|c`
- c1_tonight_card: caregiver cue, parent care, "if another ordinary exit happens", approved pass request -> `tonight.*`, `pass.single_use_rules`
- f2_c: all checklist advice ("Resting flat on bedside table...", boundary protocol) -> `readycheck.checklist_items`
- f2_d: both scripted moments ("give your 1-line neutral script... guide them back to bed") -> `rehearsal.step_1|2`
- f2_e: "3 Invariant Steps", verified cue and verbatim response scripts -> `handoff.*`
- f1_i: "Resting now, see you at sunup", "Gentle exit without negotiation", "Soft lighting & two stories" -> removed; summary comes from `buildPlanSummary`, closing note -> `phoneaway.closing_note`
- f3_a: "Keep your verbal cue short and consistent" -> `home.returning_use_note`; sample cues removed
- f4_a/b/c/e: option descriptions, intro reassurance, "Compress tonight to essentials", "Jump directly to boundary protocol" -> `review.*`, `review_*.guidance`

## Removed (excluded features / not in offer)

Morning reward / reinforcement / token rows and presets (f2_d step 3, f2_c, f2_e, f1_e-related, f4_b, f4_c), caregiver
contact (SMS / call) block and fixed bedtime clock times in f2_e, "Screen light set to minimal" in f1_i,
external hero images (googleusercontent URLs: no external requests allowed).

## Deviations from the design export

- Step labels unified ("Step n of 4"); the design was inconsistent (1 of 2, 1 of 3, 2 of 2).
- No "Recommended starting point" badges (a recommendation is content). Pre-selected defaults removed; user must choose.
- No "Decide later / Decide at bedtime" skips (they would leave the plan incomplete).
- Header avatar icon omitted; back button 48x48; app bar sticky under the DEMO banner.
- /fit: the design's "My situation matches tonight's departure scope" toggle became "I have read the scope information above" (the original asked the parent to self-assess fit).
- /stop is open without entitlement (a stop screen must always be reachable); /fit is open by spec.
- `?from=edit` on setup routes returns to /tonight after saving.
- e2e runs against `vite build --mode e2e` (`.env.e2e` enables /dev). Normal builds never expose /dev.

## Phase 3 fixes (follow-up)

- Radio cards: indicator side now follows the design (left on /setup/anchor and the review screens, right elsewhere); native radio inputs kept.
- /review "Meaningful circumstance changed" now opens `/review/circumstance` (slot `review_circumstance.guidance`, quiet "Edit my plan" link to /plan/edit). `/review/change` stays reachable from "Something changed" on /tonight and /home.
- /safety carries a labelled "DEMO INPUT ONLY" selector so the stub flow can be exercised; it never produces a fit verdict.
- Visual check results: `docs/VISUAL_CHECK_PHASE3.md`.
