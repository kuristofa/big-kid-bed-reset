import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import {
  AppBar,
  PageShell,
  PrimaryButton,
  SecondaryAction,
  StatusChip,
  SurfaceCard,
} from "../components";
import { BreakableId } from "../components/ContentSlot";
import { OFFER } from "../config/offer.config";
import type { ResolvedSlot } from "../domain/content";
import { CONTENT } from "../domain/contentSource";
import { buildPlanSummary } from "../domain/planSummary";
import {
  buildPrintables,
  SETUP_STEP_ROUTES,
  type Printable,
  type PrintableId,
  type PrintRow,
} from "../domain/printables";
import { useDemoStore } from "../state/store";

/** A slot inside a printable: approved text as-is, otherwise a plain bordered placeholder box. */
function PrintSlot({ slot }: { slot: ResolvedSlot }) {
  return (
    <div
      role="note"
      data-slot-id={slot.slotId}
      data-slot-status={slot.approved ? "APPROVED" : "REQUIRES_CONTENT_APPROVAL"}
      className="print-avoid-break rounded-lg border-2 border-dashed border-warning bg-surface-subtle p-space-sm font-body-sm text-body-sm text-ink break-words"
    >
      {slot.approved ? (
        slot.text
      ) : (
        <>
          <BreakableId id="REQUIRES_CONTENT_APPROVAL" /> · <BreakableId id={slot.slotId} />
        </>
      )}
    </div>
  );
}

function Box() {
  return (
    <span
      aria-hidden="true"
      data-testid="tick-box"
      className="mt-0.5 inline-block h-6 w-6 shrink-0 rounded border-2 border-ink"
    />
  );
}

function Row({ row }: { row: PrintRow }) {
  if (row.kind === "field") {
    return (
      <div className="print-avoid-break flex flex-wrap gap-x-space-sm py-space-xs border-b border-border-soft">
        <dt className="font-fine-print text-fine-print text-ink-muted min-w-[9rem]">{row.label}</dt>
        <dd
          className="m-0 font-body-md text-body-md text-ink font-medium"
          data-print-field={row.id}
        >
          {row.value ?? "Not set"}
        </dd>
      </div>
    );
  }
  if (row.kind === "slot") {
    return (
      <div className="print-avoid-break flex flex-col gap-space-xs py-space-xs">
        <dt className="font-label text-label text-ink">{row.label}</dt>
        <dd className="m-0">
          <PrintSlot slot={row.slot} />
        </dd>
      </div>
    );
  }
  return (
    <div className="print-avoid-break flex flex-col gap-space-xs py-space-xs">
      <dt className="flex items-start gap-space-md font-label text-label text-ink">
        <Box />
        <span className="min-w-0 flex-1">{row.label}</span>
      </dt>
      {row.slot && (
        <dd className="m-0 pl-[calc(1.5rem+var(--space-md,12px))]">
          <PrintSlot slot={row.slot} />
        </dd>
      )}
    </div>
  );
}

const today = () => new Date().toISOString().slice(0, 10);

/**
 * The paper: repeated header (demo label) and footer (content version, generated date) on every
 * printed page via fixed elements plus spacer rows, so content never runs under them.
 */
function Sheet({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div
      data-testid="print-sheet"
      className="print-sheet rounded-2xl bg-surface p-space-base shadow-sm print:rounded-none print:p-0 print:shadow-none"
    >
      <div className="print-fixed-header hidden print:block font-label text-label tracking-wide">
        {OFFER.demoBannerText}
      </div>
      <table role="presentation" className="w-full border-collapse">
        <thead className="hidden print:table-header-group">
          <tr>
            <td className="p-0">
              <div style={{ height: "8mm" }} />
            </td>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td className="p-0 align-top">
              <h2 className="m-0 mb-space-sm font-headline-md text-headline-md text-ink">
                {OFFER.productName}
                <span className="block font-headline-sm text-headline-sm">{title}</span>
              </h2>
              {children}
            </td>
          </tr>
        </tbody>
        <tfoot className="hidden print:table-footer-group">
          <tr>
            <td className="p-0">
              <div style={{ height: "10mm" }} />
            </td>
          </tr>
        </tfoot>
      </table>
      <p
        data-testid="print-footer"
        className="print-fixed-footer m-0 mt-space-base font-fine-print text-fine-print text-ink-muted"
      >
        {OFFER.demoBannerText} · Content version {CONTENT.version} · Generated {today()}
      </p>
    </div>
  );
}

function PassCards({ printable }: { printable: Printable }) {
  return (
    <div
      data-testid="pass-grid"
      className="grid grid-cols-1 sm:grid-cols-2 gap-space-lg print:grid-cols-2 print:gap-[8mm]"
    >
      {[0, 1, 2, 3].map((i) => (
        <article
          key={i}
          aria-label={`Bedtime pass ${i + 1} of 4`}
          data-testid="pass-card"
          className="print-avoid-break relative flex flex-col gap-space-sm rounded-xl border-2 border-dashed border-ink p-space-base print:h-[100mm] print:w-[85mm] print:rounded-none"
        >
          <span
            aria-hidden="true"
            className="absolute -left-[3mm] -top-[3mm] h-[3mm] w-[3mm] border-b border-r border-ink"
          />
          <span
            aria-hidden="true"
            className="absolute -right-[3mm] -top-[3mm] h-[3mm] w-[3mm] border-b border-l border-ink"
          />
          <span
            aria-hidden="true"
            className="absolute -bottom-[3mm] -left-[3mm] h-[3mm] w-[3mm] border-r border-t border-ink"
          />
          <span
            aria-hidden="true"
            className="absolute -bottom-[3mm] -right-[3mm] h-[3mm] w-[3mm] border-l border-t border-ink"
          />
          <p className="m-0 font-label text-label text-ink">{OFFER.productName}</p>
          <p className="m-0 font-headline-sm text-headline-sm text-ink">Bedtime pass</p>
          <dl className="m-0 flex flex-col gap-space-xs">
            {printable.rows.map((r) => (
              <Row key={r.id} row={r} />
            ))}
          </dl>
        </article>
      ))}
    </div>
  );
}

function SheetBody({ printable }: { printable: Printable }) {
  if (printable.id === "pass") return <PassCards printable={printable} />;
  const compact = printable.id === "caregiver-card";
  return (
    <dl
      className={`m-0 flex flex-col gap-space-xs ${
        compact
          ? "rounded-xl border-2 border-ink p-space-base print:max-h-[125mm] print:overflow-hidden"
          : ""
      }`}
    >
      {printable.rows.map((r) => (
        <Row key={r.id} row={r} />
      ))}
    </dl>
  );
}

function PrintRoute({ id }: { id: PrintableId }) {
  const plan = useDemoStore((s) => s.plan);
  const kit = useDemoStore((s) => s.entitlement.kit);
  const summary = buildPlanSummary(plan, CONTENT);
  const printable = buildPrintables(summary, CONTENT)[id];

  return (
    <PageShell wide printSheet appBar={<AppBar title={printable.title} />}>
      <div className="flex flex-col gap-space-base">
        {!kit ? (
          <SurfaceCard>
            <div data-testid="kit-note" className="flex flex-col gap-space-md">
              <StatusChip>Optional Kit</StatusChip>
              <p className="m-0 font-body-md text-body-md text-ink">
                The print-ready version is part of the optional Tonight-Ready Kit. Everything you
                need is already on the Core screens.
              </p>
              <PrimaryButton to={printable.coreRoute} trailingIcon="arrow_forward">
                {printable.coreLabel}
              </PrimaryButton>
            </div>
          </SurfaceCard>
        ) : !summary.complete ? (
          <SurfaceCard>
            <div data-testid="print-incomplete" className="flex flex-col gap-space-md">
              <StatusChip>Setup not finished</StatusChip>
              <p className="m-0 font-body-md text-body-md text-ink">
                Finish these setup steps first. The printable is made from your saved plan.
              </p>
              <ul className="m-0 flex list-none flex-col gap-space-sm p-0">
                {summary.missing.map((m) => (
                  <li key={m}>
                    <Link
                      to={SETUP_STEP_ROUTES[m].to}
                      className="flex min-h-12 items-center rounded-xl bg-surface-subtle px-space-base font-label text-label text-ink"
                    >
                      {SETUP_STEP_ROUTES[m].label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </SurfaceCard>
        ) : (
          <>
            <div className="no-print flex flex-col gap-space-sm">
              <PrimaryButton onClick={() => window.print()} trailingIcon="print">
                Print / Save as PDF
              </PrimaryButton>
              <SecondaryAction to={printable.coreRoute}>{printable.coreLabel}</SecondaryAction>
            </div>
            <Sheet title={printable.title}>
              <SheetBody printable={printable} />
            </Sheet>
          </>
        )}
      </div>
    </PageShell>
  );
}

export const PrintPlaybookPage = () => <PrintRoute id="playbook" />;
export const PrintCaregiverCardPage = () => <PrintRoute id="caregiver-card" />;
export const PrintPassPage = () => <PrintRoute id="pass" />;
export const PrintReadyCheckPage = () => <PrintRoute id="ready-check" />;
export const PrintRehearsalPage = () => <PrintRoute id="rehearsal" />;
