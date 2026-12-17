import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AppBar,
  ContentSlot,
  PageShell,
  PhoneAwayNote,
  PrimaryButton,
  SecondaryAction,
  StatusChip,
  SurfaceCard,
} from "../components";
import { formatClock, useCountdown } from "../routes/useCountdown";
import { useDemoStore } from "../state/store";

const STEPS = [
  { n: 1, title: "Start of night", slotId: "rehearsal.step_1" },
  { n: 2, title: "In flight", slotId: "rehearsal.step_2" },
];

/** f2_d_60_second_rehearsal (Core). Step text is slot-backed. No success claims. */
export function RehearsalPage() {
  const navigate = useNavigate();
  const shared = useDemoStore((s) => !!s.plan.caregiverMode && s.plan.caregiverMode !== "solo");
  const completeStep = useDemoStore((s) => s.completeStep);
  const { remaining, running, finished, start, pause, reset } = useCountdown(60);
  const [index, setIndex] = useState(0);
  const [announce, setAnnounce] = useState("");
  const step = STEPS[index];
  const last = index === STEPS.length - 1;

  // Polite announcements only at start/pause/reset/finish and every 15 s (not every second).
  useEffect(() => {
    if (finished) setAnnounce("Time is up.");
    else if (running && remaining % 15 === 0) setAnnounce(`${remaining} seconds left.`);
  }, [remaining, running, finished]);

  return (
    <PageShell appBar={<AppBar title="60-second rehearsal" />}>
      <div className="flex flex-col gap-space-base">
        <StatusChip>Practice · 60 seconds</StatusChip>
        <h2 className="font-headline-md text-headline-md text-ink tracking-tight">
          Quick rehearsal before tonight.
        </h2>
        <ContentSlot slotId="rehearsal.script_steps" />

        <SurfaceCard className="!p-space-base flex flex-col items-center gap-space-md">
          <div
            role="timer"
            aria-label="Rehearsal timer"
            data-testid="rehearsal-timer"
            className="font-display text-display text-ink tabular-nums"
          >
            {formatClock(remaining)}
          </div>
          <div className="flex w-full gap-space-sm">
            {running ? (
              <PrimaryButton
                onClick={() => {
                  pause();
                  setAnnounce("Timer paused.");
                }}
              >
                Pause
              </PrimaryButton>
            ) : (
              <PrimaryButton
                disabled={finished}
                onClick={() => {
                  start();
                  setAnnounce("Timer started.");
                }}
              >
                {remaining < 60 ? "Resume" : "Start"}
              </PrimaryButton>
            )}
            <SecondaryAction
              onClick={() => {
                reset();
                setAnnounce("Timer reset.");
              }}
            >
              Reset
            </SecondaryAction>
          </div>
          <p
            role="status"
            aria-live="polite"
            className="m-0 font-fine-print text-fine-print text-ink-muted min-h-[1.5em]"
          >
            {announce}
          </p>
        </SurfaceCard>

        <SurfaceCard
          as="section"
          className="!p-space-base flex flex-col gap-space-sm"
          aria-label={`Step ${step.n}`}
        >
          <div className="flex items-center gap-space-sm">
            <span className="w-7 h-7 rounded-full bg-surface-container-low flex items-center justify-center font-label text-label text-ink">
              {step.n}
            </span>
            <h3 className="font-headline-sm text-headline-sm text-ink">{step.title}</h3>
            <span className="ml-auto font-fine-print text-fine-print text-ink-muted">
              Step {step.n} of {STEPS.length}
            </span>
          </div>
          <ContentSlot slotId={step.slotId} />
        </SurfaceCard>

        <div className="flex gap-space-sm">
          <SecondaryAction disabled={index === 0} onClick={() => setIndex((i) => i - 1)}>
            Previous step
          </SecondaryAction>
          {!last && <PrimaryButton onClick={() => setIndex((i) => i + 1)}>Next step</PrimaryButton>}
        </div>

        {last && (
          <PrimaryButton
            trailingIcon="arrow_forward"
            onClick={() => {
              completeStep("rehearsal");
              navigate(shared ? "/handoff" : "/phone-away");
            }}
          >
            Rehearsal complete
          </PrimaryButton>
        )}
        <SecondaryAction to="/ready-check">Back to setup check</SecondaryAction>
        <SecondaryAction to="/print/rehearsal">Print version</SecondaryAction>
        <PhoneAwayNote />
      </div>
    </PageShell>
  );
}
