import { Link, Navigate } from "react-router-dom";
import {
  AppBar,
  ContentSlot,
  PageShell,
  PhoneAwayNote,
  PrimaryButton,
  SecondaryAction,
  StatusChip,
  SummaryRows,
} from "../components";
import { CONTENT } from "../domain/contentSource";
import { buildPlanSummary } from "../domain/planSummary";
import { isSetupComplete, useDemoStore } from "../state/store";

const CHOICES = [
  { to: "/review/change", icon: "tune", label: "Something changed" },
  { to: "/review", icon: "refresh", label: "Last night was difficult" },
  { to: "/review/late", icon: "fast_forward", label: "Bedtime already started / I forgot" },
];

/** f3_a_returning_home_2. Returning use must feel smaller than setup. */
export function HomePage() {
  const plan = useDemoStore((s) => s.plan);
  if (!isSetupComplete(plan)) return <Navigate to="/start" replace />;
  const summary = buildPlanSummary(plan, CONTENT);

  return (
    <PageShell appBar={<AppBar title="Tonight" showBack={false} />}>
      <div className="flex flex-col gap-space-base">
        <StatusChip>Tonight · Quick check</StatusChip>
        <h2 className="font-headline-lg text-headline-lg text-ink tracking-tight">
          Same plan tonight?
        </h2>
        <PrimaryButton to="/tonight" trailingIcon="arrow_forward">
          YES — READY
        </PrimaryButton>

        <section
          aria-label="Active bedtime plan"
          className="bg-surface rounded-2xl shadow-sm p-space-base flex flex-col gap-space-md"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-label text-label text-ink">Active bedtime plan</h3>
            <span className="font-fine-print text-fine-print text-ink-muted">Saved</span>
          </div>
          <SummaryRows summary={summary} />
          <ContentSlot slotId="home.returning_use_note" />
        </section>

        <h3 className="font-fine-print text-fine-print text-ink-muted uppercase tracking-wide pt-space-sm">
          If things shifted tonight
        </h3>
        <ul className="flex flex-col gap-space-sm list-none m-0 p-0">
          {CHOICES.map((c) => (
            <li key={c.to}>
              <Link
                to={c.to}
                className="flex min-h-12 items-center gap-space-md rounded-xl bg-surface p-space-base shadow-sm"
              >
                <span className="material-symbols-outlined text-ink-muted" aria-hidden="true">
                  {c.icon}
                </span>
                <span className="font-label text-label text-ink">{c.label}</span>
              </Link>
            </li>
          ))}
        </ul>
        <SecondaryAction to="/plan/edit">View or edit plan</SecondaryAction>
        <PhoneAwayNote />
      </div>
    </PageShell>
  );
}
