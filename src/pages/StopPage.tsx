import {
  AppBar,
  ContentSlot,
  PageShell,
  PhoneAwayNote,
  PrimaryButton,
  SurfaceCard,
} from "../components";

/**
 * f4_d. Pause screen. The only way back into setup is the explicit "Back to fit check".
 * No escalation or referral wording is written in code: slots only. Open to everyone (a stop screen
 * must always be reachable).
 */
export function StopPage() {
  return (
    <PageShell appBar={<AppBar title="Plan paused" showBack={false} />}>
      <div className="flex flex-col">
        <div className="flex items-center gap-space-xs px-space-md py-1.5 rounded-full bg-surface-container-high w-fit mt-space-sm mb-space-base shadow-sm">
          <span className="material-symbols-outlined text-[18px] text-warning" aria-hidden="true">
            pause_circle
          </span>
          <span className="font-fine-print text-fine-print font-medium text-warning tracking-wide">
            Paused · REQUIRES_QUALIFIED_REVIEW
          </span>
        </div>
        <h2 className="font-headline-lg text-headline-lg text-ink tracking-tight mb-space-sm">
          Tonight's plan is paused.
        </h2>
        <p className="font-body-md text-body-md text-ink-muted mb-space-lg leading-relaxed">
          This demo does not assess any situation. Qualified review is required before this step can
          continue.
        </p>

        <SurfaceCard className="!p-space-base mb-space-lg overflow-hidden relative">
          <div className="absolute top-0 left-0 right-0 h-1 bg-warning" aria-hidden="true" />
          <div className="pt-1 flex flex-col gap-space-sm">
            <h3 className="font-label text-label text-ink">Escalation</h3>
            <ContentSlot slotId="stop.escalation_message" />
          </div>
        </SurfaceCard>
        <SurfaceCard className="!p-space-base mb-space-xl">
          <div className="flex flex-col gap-space-sm">
            <h3 className="font-label text-label text-ink">Where to seek qualified guidance</h3>
            <ContentSlot slotId="stop.referral_guidance" />
          </div>
        </SurfaceCard>

        <PrimaryButton to="/fit" trailingIcon="arrow_back">
          Back to fit check
        </PrimaryButton>
        <PhoneAwayNote />
      </div>
    </PageShell>
  );
}
