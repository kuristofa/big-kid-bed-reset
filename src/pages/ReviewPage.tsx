import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AppBar,
  ContentSlot,
  PageShell,
  PhoneAwayNote,
  PrimaryButton,
  RadioCard,
  RadioCardGroup,
  SecondaryAction,
  StatusChip,
} from "../components";

const OPTIONS = [
  {
    value: "safety",
    title: "Safety / applicability concern",
    badge: "Priority check",
    to: "/stop",
  },
  { value: "execution", title: "Execution / practical issue", to: "/review/execution" },
  { value: "persistence", title: "Plan was followed, but the same problem continues", to: null },
  { value: "circumstance", title: "Meaningful circumstance changed", to: "/review/circumstance" },
  { value: "timing", title: "Bedtime already started / I forgot", to: "/review/late" },
];

/**
 * f4_a_recovery_entry. Options route to screens that show slot-backed guidance only.
 * Code never decides continue / stop. The safety option goes to /stop.
 */
export function ReviewPage() {
  const navigate = useNavigate();
  const [choice, setChoice] = useState<string | null>(null);
  const [shown, setShown] = useState(false);
  const selected = OPTIONS.find((o) => o.value === choice);

  return (
    <PageShell appBar={<AppBar title="Review" />}>
      <div className="flex flex-col gap-space-base">
        <StatusChip>Review path · Check what changed</StatusChip>
        <h2 className="font-headline-md text-headline-md text-ink tracking-tight">
          What would you like to review?
        </h2>
        <ContentSlot slotId="review.entry_guidance" />

        <RadioCardGroup
          legend="What would you like to review?"
          hideLegend
          value={choice}
          onChange={(v) => {
            setChoice(v);
            setShown(false);
          }}
        >
          {OPTIONS.map((o) => (
            <RadioCard
              indicator="left"
              key={o.value}
              value={o.value}
              title={o.title}
              badge={o.badge}
            />
          ))}
        </RadioCardGroup>

        {shown && selected && !selected.to && (
          <section
            aria-label="Guidance"
            className="flex flex-col gap-space-sm"
            data-testid="review-guidance"
          >
            <h3 className="font-label text-label text-ink">Guidance for: {selected.title}</h3>
            <ContentSlot slotId="review.continue_review_stop_criteria" />
          </section>
        )}

        <PrimaryButton
          trailingIcon="arrow_forward"
          disabled={!selected}
          onClick={() => (selected?.to ? navigate(selected.to) : setShown(true))}
        >
          Continue with selected issue
        </PrimaryButton>
        <SecondaryAction to="/tonight">Return to Tonight's plan unchanged</SecondaryAction>
        <PhoneAwayNote />
      </div>
    </PageShell>
  );
}
