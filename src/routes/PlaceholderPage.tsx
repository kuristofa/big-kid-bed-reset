import { AppBar, ContentSlot, PageShell, StatusChip, SurfaceCard } from "../components";
import type { RouteDef } from "./routes";

/** Phase 2 stand-in. Phase 3 converts the Stitch screen named in `route.screenId`. */
export function PlaceholderPage({ route }: { route: RouteDef }) {
  return (
    <PageShell appBar={<AppBar title={route.screenId} showBack={route.path !== "/start"} />}>
      <div className="flex flex-col gap-space-lg">
        <StatusChip>Placeholder · not yet converted</StatusChip>
        <SurfaceCard>
          <h2 className="font-headline-md text-headline-md text-ink">{route.path}</h2>
          <p className="mt-space-sm font-body-sm text-body-sm text-ink-muted">
            Offer item: {route.offerItem}
          </p>
        </SurfaceCard>
        {route.slotIds.length > 0 && (
          <section aria-label="Content slots" className="flex flex-col gap-space-md">
            <h2 className="font-label text-label text-ink">Content slots</h2>
            {route.slotIds.map((id) => (
              <ContentSlot key={id} slotId={id} />
            ))}
          </section>
        )}
      </div>
    </PageShell>
  );
}
