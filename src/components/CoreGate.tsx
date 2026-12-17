import type { ReactNode } from "react";
import { AppBar } from "./AppBar";
import { PageShell } from "./PageShell";
import { PrimaryButton } from "./PrimaryButton";
import { SecondaryAction } from "./SecondaryAction";
import { SurfaceCard } from "./SurfaceCard";
import { DEV_TOOLS_ENABLED } from "../config/devTools";
import { useDemoStore } from "../state/store";

/** Core routes need entitlement.core. The Kit flag never matters here. Checkout arrives in Phase 5. */
export function CoreGate({ children }: { children: ReactNode }) {
  const core = useDemoStore((s) => s.entitlement.core);
  if (core) return <>{children}</>;
  return (
    <PageShell appBar={<AppBar title="Core not active" showBack={false} />}>
      <div className="flex flex-col gap-space-lg" data-testid="core-gate">
        <SurfaceCard>
          <h2 className="font-headline-md text-headline-md text-ink">
            Core not active in this demo
          </h2>
          <p className="mt-space-sm font-body-sm text-body-sm text-ink-muted">
            This screen is part of Core. In this staging demo, Core is switched on by a simulated
            purchase (no real payment) or by the demo fixture.
          </p>
        </SurfaceCard>
        <PrimaryButton to="/checkout">Go to demo checkout</PrimaryButton>
        {DEV_TOOLS_ENABLED ? (
          <SecondaryAction to="/dev">Load demo fixture</SecondaryAction>
        ) : (
          <p className="font-fine-print text-fine-print text-ink-muted">
            Open the reviewer tools (dev build) to load the demo fixture.
          </p>
        )}
      </div>
    </PageShell>
  );
}
