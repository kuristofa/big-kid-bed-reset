import type { ReactNode } from "react";

/** Stitch step badge, e.g. "Step 2 of 2 · Tonight's format". */
export function StepLabel({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-space-xs self-start px-space-sm py-0.5 rounded-full bg-surface-subtle text-ink-muted font-fine-print text-fine-print font-medium">
      {children}
    </span>
  );
}
