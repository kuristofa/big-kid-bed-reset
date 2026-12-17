# Phase 4 notes: Kit printables

## What exists

- `/dev`: **Grant Core (demo)**, **Grant Core + Kit (demo)**, **Revoke all (demo)** next to the fixture loader.
- Quiet **Print version** link on /tonight, /handoff, /ready-check, /rehearsal and /setup/pass (only while the printed format is selected). The link is always present, whatever the Kit state, so Core screens render identically with or without the Kit (unit test + e2e check).
- Five print routes (open access, Kit-gated content): `/print/playbook`, `/print/caregiver-card`, `/print/pass`, `/print/ready-check`, `/print/rehearsal`.
  - Kit not granted: calm note ("The print-ready version is part of the optional Tonight-Ready Kit. Everything you need is already on the Core screens.") and a link back to the Core screen. Nothing on a Core screen is blocked, hidden or degraded.
  - Plan incomplete: lists the missing setup steps with links; no half-empty document.
  - Kit granted and plan complete: the sheet plus a **Print / Save as PDF** button (hidden when printing).

## How the content stays Core-only

`src/domain/printables.ts` has a `coreRowCatalog(summary, content)`: every row any Core screen shows (field rows from `buildPlanSummary`, slot rows from existing slots, the ready-check items). `buildPrintables` only picks rows from that catalogue by id and throws on an unknown id, so a printable cannot carry text that is not on a Core screen. Tests check (1) printable rows equal catalogue rows, (2) every slot in a printable is rendered by its Core route (`/rehearsal` is stepped through), (3) kit=false vs kit=true Core HTML is identical.

| Printable                 | Core screen it re-lays-out | Rows                                                                                                                    |
| ------------------------- | -------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Bedside Bedtime Playbook  | /tonight                   | anchor, pass, caregivers, response option, selected response, quick reference, pass rules, parent care, exceptions note |
| Same-Page Caregiver Card  | /handoff                   | anchor, pass, caregivers, response option, selected response, shared response, sequence steps (half-page frame)         |
| Ready-to-Use Bedtime Pass | /setup/pass, /tonight      | product name, anchor, pass rules slot; four cut-out cards per page with cut marks                                       |
| Before-Bed Ready Check    | /ready-check               | tick boxes: plan saved, pass format chosen, handoff viewed (shared only), approved checklist slot                       |
| First-Exit Rehearsal      | /rehearsal                 | rehearsal sequence slot, step 1 and step 2 slots; no timer                                                              |

## Print CSS

`@page { size: auto; margin: 12mm }` (A4 and Letter), black on white, app chrome hidden (`no-print`), unapproved slots as solid bordered `REQUIRES_CONTENT_APPROVAL · <slotId>` boxes. Every printed page repeats a header with `DEMO · NOT CLINICALLY APPROVED` and a footer with the same label, the content version and the generated date (fixed elements plus spacer rows). Verified with `page.pdf()` for A4 and Letter; the pass sheet is exactly one page on both.

## Removed

The five `print_*.body` placeholder slots from Phase 2 were removed from `content/v0.json`: printables are generated from existing slots, so a "print body" slot would only invite new guidance text there. Slot count is now 41 (Phase 3: 45, +1 `review_circumstance.guidance`, -5).

## Tests and samples

- Vitest: `src/domain/printables.test.ts`, `src/routes/partD.test.tsx`.
- Playwright: `e2e/partD.spec.ts` (PDF text is read with `pdfjs-dist`, a dev-only dependency).
- `SAMPLES=1 npx playwright test partD` regenerates `docs/samples/*.pdf` (desktop project) and `docs/screenshots/phase4/*.png` (mobile project). Fixture data only.

## Open points

- The PDFs are generated from the browser's print engine. Fonts, page breaks and cut-mark alignment on a physical printer are untested.
- `/print/*` stay `access: "open"` (like /fit and /stop) so the Kit note can be shown to anyone; the Kit entitlement gates the printable content itself.
