# Bedtime Stays Bedtime (staging prototype)

## What it is

Bedtime Stays Bedtime: staging prototype of a guided bedtime-response web app for caregivers of toddlers and preschoolers who repeatedly get out of bed after put-down and before falling asleep.

## Status

`TECHNICALLY_COMPLETE_PENDING_CONTENT`. Synthetic data only, no real payments, and all parent-facing guidance is placeholder content pending qualified review. Not a public launch.

## What works

- **Core journey:** fit check, four-step setup, Tonight Card with a single-use pass, ready check, rehearsal, caregiver handoff, review path, plan edit.
- **Kit printables:** five print-ready pages (playbook, caregiver card, pass, ready check, rehearsal) generated from the saved plan.
- **Simulated checkout:** a local simulator with Core and optional Kit, plus failed, cancelled, duplicate, refund and chargeback events. No provider and no network calls.

## Quick start (Windows)

```powershell
npm ci
npx playwright install chromium    # only needed for e2e tests, PDFs and the demo video
npm run dev                        # open the local URL it prints (http://localhost:5173)
```

Open `/dev` and press **Load demo fixture** to switch the demo on. Simulate purchases at `/checkout`, or send synthetic billing events at `/dev/events`. (`/dev` pages exist only in the dev server.)

## Where to look

- `docs/FINAL_CHECKPOINT.md`: final status, verification, module status
- `docs/ACCEPTANCE_RESULTS.md`: T01-T20 results with evidence
- `docs/FOUNDER_DECISIONS.md`: open commercial decisions and their config switches
- `docs/CONTENT_SLOTS.csv`: every placeholder content slot awaiting approval
- `docs/DEFECTS.md`: known issues and limits
- `docs/DEMO_SCRIPT.md`: presenter script
- `docs/samples/`: sample printable PDFs; `docs/demo/`: silent demo video

## Tests

```powershell
npm run build   # type-check + production build
npm test        # Vitest: 139 tests
npm run e2e     # Playwright, mobile + desktop, with axe: 76 pass, 8 skipped (opt-in generators and desktop-only PDF checks)
npm run lint
```

---

**STAGING DEMO. Not clinically approved. Synthetic data only.** No analytics, no network calls, no payments.

## Prerequisites (Windows 10/11)

- Node.js 20+ (verified with Node 22.18, npm 10.9)
- Git

## Run from a clean clone (PowerShell)

```powershell
git clone https://github.com/kuristofa/big-kid-bed-reset.git
cd big-kid-bed-reset
npm ci
npx playwright install chromium     # one-time, only needed for e2e / PDFs / demo video
npm run dev                         # http://localhost:5173
```

Other commands:

```powershell
npm run build      # type-check + production build into dist/
npm run preview    # serve dist/ at http://localhost:4173 (no reviewer tools)
npm test           # Vitest (139 tests)
npm run e2e        # Playwright, mobile 375x812 + desktop 1280x800, incl. axe; builds an e2e build and serves it on 4173
npm run lint
```

If port 4173 or 5173 is busy, stop the other process first (`Get-NetTCPConnection -LocalPort 4173`).

## Reviewer tools (dev server or e2e build only)

- `/dev`: **Load demo fixture**, **Grant Core (demo)**, **Grant Core + Kit (demo)**, **Revoke all (demo)**, **New night (demo reset)**, **Reset demo**.
- `/dev/events`: synthetic billing log, one button per event type (completed, failed, cancelled, refund core / kit, chargeback), **Redeliver last event**, **Reset billing (demo)**, and the policy / release-cap panel.
- A normal `npm run build` / `npm run preview` has neither page. To serve a build that has them: `npx vite build --mode e2e --outDir dist-e2e` then `npx vite preview --outDir dist-e2e`.
- Buyer path without the tools: `/fit` -> Continue -> **Go to demo checkout** -> **Simulate purchase**.

## Generate samples

```powershell
SAMPLES=1 npx playwright test partD partE     # docs/samples/*.pdf, docs/screenshots/phase4, docs/screenshots/phase5
SCREENSHOTS=1 npx playwright test screenshots --project=mobile    # docs/screenshots/phase3
npm run demo:record                           # docs/demo/demo-tour.webm (silent, mobile viewport, about 1.5 min)
```

(`SAMPLES=1` / `SCREENSHOTS=1` are bash syntax; in PowerShell use `$env:SAMPLES=1; npx playwright test partD partE`.)

## Layout

| Path                         | Purpose                                                   |
| ---------------------------- | --------------------------------------------------------- |
| `src/config/offer.config.ts` | Product name, prices, policy switches, flags (only place) |
| `src/components/`            | Shared UI components                                      |
| `src/state/store.ts`         | Zustand store, persisted to localStorage `bsb-demo-v1`    |
| `src/payments/`              | Synthetic payment simulator and the billing reducer       |
| `src/domain/`                | Plan summary and printables model                         |
| `src/routes/`, `src/pages/`  | Route table and screens                                   |
| `content/v0.json`            | Content slots, all `REQUIRES_CONTENT_APPROVAL`            |

## Documents

| Document                                                     | What it is                                             |
| ------------------------------------------------------------ | ------------------------------------------------------ |
| `docs/FINAL_CHECKPOINT.md`                                   | Final status packet, verification, clean-clone result  |
| `docs/ACCEPTANCE_RESULTS.md`                                 | T01-T20 with PASS / PARTIAL / FAIL / HOLD and evidence |
| `docs/CONTENT_SLOTS.csv`                                     | Every content slot a qualified reviewer must fill      |
| `docs/FOUNDER_DECISIONS.md`                                  | Open commercial decisions, switch and default          |
| `docs/DEFECTS.md`                                            | Known issues and limits, prioritised                   |
| `docs/DEMO_SCRIPT.md`, `docs/demo/`                          | Presenter script and silent demo video                 |
| `docs/PHASE3_NOTES.md`, `PHASE4_NOTES.md`, `PHASE5_NOTES.md` | Design notes per phase                                 |
| `docs/DESIGN_TOKENS.md`                                      | Design token sources and conflicts                     |
| `PLAN.md`, `CLAUDE.md`                                       | Route table, phases, project rules                     |

State is browser-only. Reset it with **Reset demo** on `/dev`, or clear the `bsb-demo-v1` key. Damaged saved data is reset automatically with a notice.
