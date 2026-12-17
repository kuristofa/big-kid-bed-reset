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

/**
 * Review path: "Meaningful circumstance changed". The guidance is a slot (never written in code).
 * Editing the plan is a quiet secondary action; nothing here changes the saved plan.
 */
export function ReviewCircumstancePage() {
  return (
    <PageShell appBar={<AppBar title="Circumstance changed" />}>
      <div className="flex flex-col gap-space-base">
        <StatusChip>Review path</StatusChip>
        <h2 className="font-headline-md text-headline-md text-ink tracking-tight">
          A meaningful circumstance changed.
        </h2>
        <SurfaceCard className="!p-space-base flex items-start gap-space-md">
          <span className="material-symbols-outlined text-secondary" aria-hidden="true">
            verified_user
          </span>
          <div>
            <h3 className="font-headline-sm text-headline-sm text-ink">
              Your core setup remains saved
            </h3>
            <p className="m-0 mt-1 font-body-sm text-body-sm text-ink-muted">
              Reviewing does not change your saved plan.
            </p>
          </div>
        </SurfaceCard>
        <section
          aria-label="Guidance"
          data-testid="review-guidance"
          className="flex flex-col gap-space-sm"
        >
          <ContentSlot slotId="review_circumstance.guidance" />
        </section>
        <PrimaryButton to="/tonight" trailingIcon="arrow_forward">
          Return to Tonight Card unchanged
        </PrimaryButton>
        <SecondaryAction to="/plan/edit">Edit my plan</SecondaryAction>
        <PhoneAwayNote />
      </div>
    </PageShell>
  );
}
