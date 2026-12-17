import type { ReactNode } from "react";

/** Stitch status badge: pill with a dot. Never the sole carrier of meaning: always has text. */
export function StatusChip({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex self-start items-center gap-1.5 px-3 py-1 rounded-full bg-secondary-container/50">
      <span className="w-1.5 h-1.5 rounded-full bg-secondary" aria-hidden="true" />
      <span className="font-fine-print text-fine-print text-on-secondary-container font-medium tracking-wide">
        {children}
      </span>
    </span>
  );
}
