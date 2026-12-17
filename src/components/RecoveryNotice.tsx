import { useState } from "react";
import { recovery } from "../state/recovery";

/** Calm notice after saved demo data had to be reset. Dismissible; shown once per load. */
export function RecoveryNotice() {
  const [open, setOpen] = useState(recovery.happened);
  if (!open) return null;
  return (
    <div
      role="status"
      data-testid="recovery-notice"
      className="mb-space-base flex items-start gap-space-md rounded-xl bg-surface-subtle p-space-base"
    >
      <p className="m-0 flex-1 font-body-sm text-body-sm text-ink">
        The saved demo data could not be read, so the demo was reset to a fresh start. This is demo
        data only; nothing real was lost.
      </p>
      <button
        type="button"
        onClick={() => {
          recovery.happened = false;
          setOpen(false);
        }}
        className="min-h-12 min-w-12 rounded-xl px-space-sm font-label text-label text-ink"
      >
        Dismiss
      </button>
    </div>
  );
}
