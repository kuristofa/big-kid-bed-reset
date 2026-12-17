import { Navigate, useLocation } from "react-router-dom";
import {
  ContentSlot,
  PageShell,
  PhoneAwayNote,
  PrimaryButton,
  SecondaryAction,
  StatusChip,
  SurfaceCard,
} from "../components";
import { isSetupComplete, useDemoStore } from "../state/store";

const STEPS = [
  {
    n: 1,
    title: "A few quick choices",
    body: "Set tonight's routine anchor, pass format and caregivers.",
  },
  {
    n: 2,
    title: "Your Tonight Card",
    body: "One scannable card on your phone for quick reference.",
  },
  { n: 3, title: "Put the phone away", body: null },
];

/** f1_b_post_purchase_start. Returning users with a finished setup land on /home. */
export function StartPage() {
  const plan = useDemoStore((s) => s.plan);
  const purchased = (useLocation().state as { purchased?: boolean } | null)?.purchased;
  if (isSetupComplete(plan)) return <Navigate to="/home" replace />;
  const resume = plan.progress.lastRoute;

  return (
    <PageShell>
      <div className="flex flex-col w-full pb-8">
        {purchased && (
          <div
            role="status"
            data-testid="saved-banner"
            className="mb-4 rounded-xl bg-surface-subtle p-space-base font-label text-label text-ink"
          >
            Saved · Core is active
          </div>
        )}
        <div className="flex items-center gap-2 mb-6">
          <StatusChip>Core unlocked · Ready for tonight</StatusChip>
        </div>
        <div className="flex flex-col gap-3 mb-6">
          <h1 className="font-headline-lg text-headline-lg text-ink tracking-tight">
            Let's prepare tonight's plan.
          </h1>
          <ContentSlot slotId="start.what_happens_next" />
        </div>

        <SurfaceCard className="mb-6">
          <div className="flex items-center justify-between pb-4 mb-4">
            <h2 className="font-label text-label text-ink tracking-wide">What happens next</h2>
          </div>
          <ol className="flex flex-col gap-4 list-none m-0 p-0">
            {STEPS.map((s) => (
              <li key={s.n} className="flex items-start gap-3.5">
                <div className="w-7 h-7 rounded-full bg-surface-container-low flex items-center justify-center shrink-0 mt-0.5">
                  <span className="font-label text-label text-ink">{s.n}</span>
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="font-label text-label text-ink">{s.title}</span>
                  {s.body ? (
                    <span className="font-body-sm text-body-sm text-ink-muted mt-0.5">
                      {s.body}
                    </span>
                  ) : (
                    <div className="mt-1">
                      <ContentSlot slotId="start.closing_orientation" />
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </SurfaceCard>

        <div className="bg-surface-subtle rounded-xl p-4 mb-8 font-body-sm text-body-sm text-ink-muted">
          No courses to finish and no profile to build. You can change your choices later.
        </div>

        <div className="flex flex-col items-center gap-3 w-full">
          {resume && resume !== "/start" && (
            <PrimaryButton to={resume} trailingIcon="arrow_forward">
              Continue where you left off
            </PrimaryButton>
          )}
          {resume && resume !== "/start" ? (
            <SecondaryAction to="/safety">Start the safety step again</SecondaryAction>
          ) : (
            <PrimaryButton to="/safety" trailingIcon="arrow_forward">
              Build tonight's plan
            </PrimaryButton>
          )}
        </div>
        <PhoneAwayNote />
      </div>
    </PageShell>
  );
}
