import { OFFER } from "../config/offer.config";

/** Persistent on every screen (hard rule 3). Not dismissible. Shown in print too. */
export function DemoBanner() {
  return (
    <div
      data-testid="demo-banner"
      role="note"
      aria-label="Demo notice"
      className="w-full bg-warning px-margin py-space-xs text-center font-label text-label tracking-wide text-on-primary"
    >
      {OFFER.demoBannerText}
    </div>
  );
}
