import { Fragment } from "react";
import content from "../../content/v0.json";

import type { ContentFile } from "../domain/content";

export type { ContentFile, SlotEntry, SlotStatus } from "../domain/content";

const DEFAULT_CONTENT = content as ContentFile;

/** Allows a line break after "_" and "." so long ids wrap at word edges, not mid-word. */
export function BreakableId({ id }: { id: string }) {
  const parts = id.split(/(?<=[_.])/);
  return (
    <>
      {parts.map((part, i) => (
        <Fragment key={i}>
          {part}
          {i < parts.length - 1 && <wbr />}
        </Fragment>
      ))}
    </>
  );
}

/**
 * Renders approved text only when the slot exists AND status === "APPROVED" AND text is present.
 * Anything else (unknown id, unapproved, missing text) renders the clearly marked placeholder.
 * Never put parent-facing guidance in code: it belongs in content/*.json after qualified approval.
 */
export function ContentSlot({
  slotId,
  source = DEFAULT_CONTENT,
}: {
  slotId: string;
  source?: ContentFile;
}) {
  const slot = source.slots.find((s) => s.id === slotId);
  if (slot && slot.status === "APPROVED" && slot.text) {
    return (
      <div
        className="font-body-md text-body-md text-ink"
        data-slot-id={slotId}
        data-slot-status="APPROVED"
      >
        {slot.text}
      </div>
    );
  }
  if (!slot) {
    // Unknown slot id: a visible, harmless box. Never throws, never invents text.
    return (
      <div
        role="note"
        data-slot-id={slotId}
        data-slot-status="MISSING_SLOT"
        className="rounded-xl border-2 border-dashed border-error bg-surface-subtle p-space-base"
      >
        <p className="font-label text-label text-error break-words">
          MISSING_SLOT · <BreakableId id={slotId} />
        </p>
      </div>
    );
  }
  return (
    <div
      role="note"
      data-slot-id={slotId}
      data-slot-status="REQUIRES_CONTENT_APPROVAL"
      className="rounded-xl border-2 border-dashed border-warning bg-surface-subtle p-space-base"
    >
      <p className="font-label text-label text-warning break-words">
        <BreakableId id="REQUIRES_CONTENT_APPROVAL" /> · <BreakableId id={slotId} />
      </p>
      {slot && (
        <p className="mt-space-xs font-fine-print text-fine-print text-ink-muted">
          {slot.purpose} · Owner: {slot.owner}
        </p>
      )}
    </div>
  );
}
