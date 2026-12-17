import {
  AppBar,
  ContentSlot,
  PageShell,
  PhoneAwayNote,
  PrimaryButton,
  SecondaryAction,
  StatusChip,
} from "../components";
import { CONTENT } from "../domain/contentSource";
import { buildPlanSummary } from "../domain/planSummary";
import { isSetupComplete, useDemoStore } from "../state/store";

const SLOT_ITEM_KEY = "night_ready_slot_item";

/** f2_c_tonight_ready_setup_check (Core). Neutral system items are computed; slot items are ticked by the user. */
export function ReadyCheckPage() {
  const plan = useDemoStore((s) => s.plan);
  const setMockSelection = useDemoStore((s) => s.setMockSelection);
  const completeStep = useDemoStore((s) => s.completeStep);
  const summary = buildPlanSummary(plan, CONTENT);

  const slotTicked = plan.mockSelections[SLOT_ITEM_KEY] === "1";
  const items = [
    { id: "saved", label: "Plan saved", done: isSetupComplete(plan) },
    { id: "pass", label: "Pass format chosen", done: !!plan.passFormat },
    ...(summary.caregivers.shared
      ? [
          {
            id: "handoff",
            label: "Handoff viewed",
            done: plan.progress.completedSteps.includes("handoff-viewed"),
          },
        ]
      : []),
  ];
  const ready = items.every((i) => i.done) && slotTicked;

  return (
    <PageShell appBar={<AppBar title="Ready check" />}>
      <div className="flex flex-col gap-space-base">
        <StatusChip>Before bedtime · Setup check</StatusChip>
        <h2 className="font-headline-md text-headline-md text-ink tracking-tight">
          Quick setup check before bedtime.
        </h2>

        <ul role="list" className="flex flex-col gap-space-md list-none m-0 p-0">
          {items.map((i) => (
            <li
              key={i.id}
              className="flex items-center gap-space-md rounded-xl bg-surface p-space-base shadow-sm min-h-12"
            >
              <span
                className={`material-symbols-outlined ${i.done ? "text-secondary" : "text-ink-muted"}`}
                aria-hidden="true"
              >
                {i.done ? "check_circle" : "radio_button_unchecked"}
              </span>
              <span className="font-label text-label text-ink flex-1">{i.label}</span>
              <span
                className="font-fine-print text-fine-print text-ink-muted"
                data-testid={`check-${i.id}`}
              >
                {i.done ? "Done" : "Not yet"}
              </span>
            </li>
          ))}
          <li className="rounded-xl bg-surface p-space-base shadow-sm">
            <label className="flex min-h-12 cursor-pointer items-start gap-space-md">
              <input
                type="checkbox"
                checked={slotTicked}
                onChange={(e) => setMockSelection(SLOT_ITEM_KEY, e.target.checked ? "1" : "0")}
                className="mt-1 h-6 w-6 rounded-lg border-field-border text-secondary focus:ring-0"
              />
              <span className="flex flex-col gap-space-xs min-w-0 flex-1">
                <span className="font-label text-label text-ink">
                  Checklist items from the approved list
                </span>
                <ContentSlot slotId="readycheck.checklist_items" />
              </span>
            </label>
          </li>
        </ul>

        <div
          role="status"
          data-testid="ready-status"
          className="rounded-xl bg-surface-subtle p-space-base flex items-center gap-space-md"
        >
          <span className="material-symbols-outlined text-secondary" aria-hidden="true">
            {ready ? "favorite" : "pending"}
          </span>
          <span className="font-label text-label text-ink">
            {ready ? "Ready for tonight." : "Not ready yet: tick every item above."}
          </span>
        </div>

        <PrimaryButton
          to="/rehearsal"
          trailingIcon="arrow_forward"
          onClick={() => ready && completeStep("ready-check")}
        >
          Continue to rehearsal
        </PrimaryButton>
        <SecondaryAction to="/tonight">Back to Tonight Card</SecondaryAction>
        <SecondaryAction to="/print/ready-check">Print version</SecondaryAction>
        <PhoneAwayNote />
      </div>
    </PageShell>
  );
}
