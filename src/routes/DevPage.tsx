import { AppBar, PageShell, PrimaryButton, SecondaryAction, SurfaceCard } from "../components";
import { useDemoStore } from "../state/store";

/** Reviewer tools. Registered only when import.meta.env.DEV. */
export function DevPage() {
  const { resetDemo, resetNight, loadDemoFixture, setEntitlement, session, plan, entitlement } =
    useDemoStore();
  return (
    <PageShell appBar={<AppBar title="Dev tools" />}>
      <div className="flex flex-col gap-space-lg">
        <SurfaceCard>
          <h2 className="font-headline-sm text-headline-sm text-ink">Demo state</h2>
          <dl className="mt-space-sm font-body-sm text-body-sm text-ink-muted">
            <dt className="font-label">Session</dt>
            <dd data-testid="dev-session">{session.demoSessionId}</dd>
            <dt className="font-label mt-space-sm">Pass state</dt>
            <dd data-testid="dev-pass">{plan.passState}</dd>
            <dt className="font-label mt-space-sm">Entitlement</dt>
            <dd data-testid="dev-entitlement">
              core={String(entitlement.core)} kit={String(entitlement.kit)} ({entitlement.source})
            </dd>
          </dl>
        </SurfaceCard>
        <PrimaryButton onClick={loadDemoFixture}>Load demo fixture</PrimaryButton>
        <SurfaceCard>
          <h2 className="font-headline-sm text-headline-sm text-ink">Entitlement (demo)</h2>
          <div className="mt-space-sm flex flex-col gap-space-sm">
            <SecondaryAction onClick={() => setEntitlement({ core: true, kit: false })}>
              Grant Core (demo)
            </SecondaryAction>
            <SecondaryAction onClick={() => setEntitlement({ core: true, kit: true })}>
              Grant Core + Kit (demo)
            </SecondaryAction>
            <SecondaryAction onClick={() => setEntitlement({ core: false, kit: false })}>
              Revoke all (demo)
            </SecondaryAction>
          </div>
        </SurfaceCard>
        <SecondaryAction onClick={resetNight}>New night (demo reset)</SecondaryAction>
        <SecondaryAction onClick={resetDemo}>Reset demo</SecondaryAction>
      </div>
    </PageShell>
  );
}
