import type { ReactNode } from "react";
import { useNavigate } from "react-router-dom";

export interface AppBarProps {
  title: string;
  /** e.g. "Step 1 of 3" (Stitch: fine-print under the title) */
  stepLabel?: string;
  showBack?: boolean;
  onBack?: () => void;
  trailing?: ReactNode;
}

/** Stitch header: h-16, back arrow + title (+ step label). The title is the page's <h1>. */
export function AppBar({ title, stepLabel, showBack = true, onBack, trailing }: AppBarProps) {
  const navigate = useNavigate();
  return (
    <div className="h-16 px-margin flex items-center justify-between">
      <div className="flex items-center gap-space-sm">
        {showBack && (
          <button
            type="button"
            aria-label="Go back"
            onClick={onBack ?? (() => navigate(-1))}
            className="min-w-12 min-h-12 -ml-space-sm flex items-center justify-center text-ink rounded-full hover:bg-surface-subtle transition-colors"
          >
            <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
              arrow_back
            </span>
          </button>
        )}
        <div className="flex flex-col">
          <h1 className="font-headline-sm text-headline-sm text-ink">{title}</h1>
          {stepLabel && (
            <span className="font-fine-print text-fine-print text-ink-muted leading-none">
              {stepLabel}
            </span>
          )}
        </div>
      </div>
      {trailing && <div className="flex items-center gap-space-base">{trailing}</div>}
    </div>
  );
}
