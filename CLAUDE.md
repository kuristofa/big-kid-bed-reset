# Bedtime Stays Bedtime: staging prototype

Mobile-first guided web app for parents of toddlers/preschoolers who repeatedly leave bed after
put-down and before falling asleep. This repo is a **STAGING DEMO**. See PLAN.md for phases and routes.

## Hard rules

1. Staging demo only. No real user data, no child names/ages/health details, no analytics, no external
   API calls, no paid services, no live payments, no Stripe.
2. Never write parent-facing sleep/behaviour guidance, fit/suitability rules, escalation criteria,
   refund policy or legal text. Every such spot is a content slot that renders
   `REQUIRES_CONTENT_APPROVAL` with its slot id (`<ContentSlot slotId="..." />`, data in
   `content/v0.json`). If design-export sample text gives actual advice (e.g. "guide them back to bed",
   "Expert-guided recommendation", "proven routine method"), replace it with a slot. Neutral UI copy
   (button labels, headings, navigation, "You can change this later") may be kept.
3. Every screen shows the persistent "DEMO · NOT CLINICALLY APPROVED" banner (PageShell does this).
4. Product name, prices ($49 Core, $17 Kit, one-time, no subscription) and feature flags live only in
   `src/config/offer.config.ts`. `ORIGINAL_RELEASE_CAP_ENABLED = false` (FOUNDER_DECISION_REQUIRED).
5. Reuse the approved design export's markup and tokens (internal, not in this repo). Do not redesign.
6. Free npm packages only. No dependency sprawl.

## Conventions

- Stack: React 18, Vite, TypeScript strict, Tailwind v3, React Router, Zustand (localStorage key `bsb-demo-v1`).
- Commands: `npm run dev | build | test | e2e | lint`. Build + test + e2e must pass before committing.
- Every interactive element: visible focus (`#FFD966` ring), label, min 48px target.
- Authority: AI drafts, a qualified human approves clinical/legal/commercial content. Never mark a slot APPROVED.
- Acceptance tests T01-T20 are reported in `docs/ACCEPTANCE_RESULTS.md`.
- Release state is `STAGING_DEMO`. Never promote it.
