import type { ReactNode } from "react";
import { DemoBanner } from "./DemoBanner";
import { RecoveryNotice } from "./RecoveryNotice";

/**
 * Single-column page frame: skip link, persistent DemoBanner, optional AppBar, <main>.
 * The <header> landmark wraps banner + app bar; <main id="main"> receives the skip link.
 */
export function PageShell({
  appBar,
  children,
  wide = false,
  printSheet = false,
}: {
  appBar?: ReactNode;
  children: ReactNode;
  /** Wider column for document previews (print routes). */
  wide?: boolean;
  /** Print routes: hide the app chrome (banner, app bar) when printing; the sheet prints its own label. */
  printSheet?: boolean;
}) {
  return (
    <div
      className={`min-h-screen flex flex-col bg-canvas ${printSheet ? "print:min-h-0 print:bg-white" : ""}`}
    >
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-space-sm focus:left-space-sm focus:z-[100] focus:bg-surface focus:text-ink focus:px-space-base focus:py-space-sm focus:rounded-xl font-label text-label no-print"
      >
        Skip to main content
      </a>
      <header
        className={`sticky top-0 z-50 w-full pt-safe bg-canvas/90 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)] ${printSheet ? "no-print" : ""}`}
      >
        <DemoBanner />
        {appBar && (
          <div className={`mx-auto w-full ${wide ? "max-w-[820px]" : "max-w-[480px]"}`}>
            {appBar}
          </div>
        )}
      </header>
      <main
        id="main"
        tabIndex={-1}
        className={`flex-1 w-full ${wide ? "max-w-[820px]" : "max-w-[480px]"} mx-auto px-margin pt-space-lg pb-space-xxl pb-safe focus:outline-none ${printSheet ? "print:max-w-none print:p-0" : ""}`}
      >
        <RecoveryNotice />
        {children}
      </main>
    </div>
  );
}
