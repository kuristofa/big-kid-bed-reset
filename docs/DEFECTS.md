# Known issues and limits

Prioritised. None blocks the staging demo; items 1-3 block any release.

## High (before any real use)

1. **No approved content.** All 41 slots render `REQUIRES_CONTENT_APPROVAL` (`docs/CONTENT_SLOTS.csv`). The app cannot guide a parent yet.
2. **Founder decisions open** (`docs/FOUNDER_DECISIONS.md`): refund / chargeback access, "completed Kit purchase", release cap, prices.
3. **Privacy and legal review not done.** Terms and privacy text are placeholders. State lives only in the browser's localStorage; there is no backend, account or deletion path.

## Medium

4. **Printing is untested on a physical printer.** PDFs come from Chromium's print engine; fonts, page breaks and cut-mark alignment on paper are unchecked. The pass sheet fits one page on A4 and Letter in PDF only.
5. **No hosted staging URL.** `LOCAL_ONLY`: run it with `npm run dev` / `npm run preview`.
6. **Material Symbols font is about 4 MB** (`material-symbols-outlined` woff2 in `dist/assets`). Fine locally; slow on mobile data. Subsetting the icons used would fix it.
7. **Accessibility is automated only.** axe reports 0 serious/critical on every route and the keyboard journeys pass, but no manual screen-reader, zoom or high-contrast test was done.
8. **No design screens for some routes.** Built from the 42-screen approved design export (internal). Checkout, Kit printables, `/review/circumstance`, `/plan/edit` and `/dev*` have no design screen; they reuse existing components and tokens.
9. **Visual differences from the design export** were compared screen by screen in Phase 3 (3 match, 15 minor, 0 open). The export itself mixes serif and sans type between screens; the build uses Inter tokens throughout.

## Low

10. **`/dev` and `/dev/events` exist only in dev and e2e builds** (by design). A normal `npm run build` has no way to grant entitlement except the simulated checkout.
11. **Shadow Kit counter** is not decremented by refunds or chargebacks (the definition is undecided). It is shown in `/dev/events` only.
12. **Sandbox sessions are in memory.** A reload mid-purchase keeps the checkout choices but not an unfinished session (a purchase is atomic, so nothing is lost).
13. **Rehearsal timer uses real time** and pauses with the tab in some browsers.
14. **Full-page screenshots** show the sticky header in the middle of long pages (capture artifact, not a layout bug).
15. **Playwright browser** must be installed once (`npx playwright install chromium`); `pdfjs-dist` is a dev-only dependency used to read PDFs in tests.
16. **Line endings:** Git on Windows prints LF/CRLF warnings; harmless.
