import { AppBar, PageShell, PrimaryButton, SurfaceCard } from "../components";

/** Unknown route: calm, with a way home. No advice, no redirect loop. */
export function NotFoundPage() {
  return (
    <PageShell appBar={<AppBar title="Page not found" showBack={false} />}>
      <SurfaceCard>
        <div data-testid="not-found" className="flex flex-col gap-space-md">
          <h2 className="m-0 font-headline-md text-headline-md text-ink">
            We couldn't find that page.
          </h2>
          <p className="m-0 font-body-sm text-body-sm text-ink-muted">
            The link may be old or mistyped. Nothing was changed.
          </p>
          <PrimaryButton to="/" trailingIcon="arrow_forward">
            Go to the start
          </PrimaryButton>
        </div>
      </SurfaceCard>
    </PageShell>
  );
}
