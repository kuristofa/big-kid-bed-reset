export type SlotStatus = "REQUIRES_CONTENT_APPROVAL" | "APPROVED";
export interface SlotEntry {
  id: string;
  screen: string;
  purpose: string;
  status: SlotStatus;
  owner: string;
  text: string | null;
}
export interface ContentFile {
  version: string;
  slots: SlotEntry[];
}

export interface ResolvedSlot {
  slotId: string;
  approved: boolean;
  /** Non-null only when the slot is APPROVED and has text. */
  text: string | null;
}

export function resolveSlot(content: ContentFile, slotId: string): ResolvedSlot {
  const s = content.slots.find((x) => x.id === slotId);
  const approved = !!s && s.status === "APPROVED" && !!s.text;
  return { slotId, approved, text: approved ? s!.text : null };
}
