import { beforeEach, describe, expect, it } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { AppRoutes } from "./AppRoutes";
import { ROUTES } from "./routes";
import { CONTENT } from "../domain/contentSource";
import { buildPlanSummary } from "../domain/planSummary";
import { buildPrintables } from "../domain/printables";
import { useDemoStore } from "../state/store";

/** React useId values differ between renders; they are not part of the output. */
const norm = (html: string) => html.replace(/:r[0-9a-z]+:/g, ":r:");

const renderAt = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <AppRoutes />
    </MemoryRouter>,
  );

function seed(kit: boolean, complete = true) {
  const s = useDemoStore.getState();
  s.setEntitlement({ core: true, kit });
  s.setRoutineAnchor("teeth");
  s.setPassFormat("printed");
  s.setCaregiverMode("shared");
  if (complete) s.setSelectedResponse("option_b");
  for (const step of ["anchor", "pass", "caregivers", ...(complete ? ["decision"] : [])])
    s.completeStep(step);
}

beforeEach(() => {
  localStorage.clear();
  useDemoStore.getState().resetDemo();
});

const PRINT = [
  ["/print/playbook", "/tonight"],
  ["/print/caregiver-card", "/handoff"],
  ["/print/pass", "/setup/pass"],
  ["/print/ready-check", "/ready-check"],
  ["/print/rehearsal", "/rehearsal"],
] as const;

describe("Kit note (kit = false)", () => {
  it.each(PRINT)("%s shows the calm note and a link back to %s, no printable", (path, core) => {
    seed(false);
    renderAt(path);
    expect(screen.getByTestId("kit-note")).toHaveTextContent(
      "The print-ready version is part of the optional Tonight-Ready Kit. Everything you need is already on the Core screens.",
    );
    expect(within(screen.getByTestId("kit-note")).getByRole("link")).toHaveAttribute("href", core);
    expect(screen.queryByTestId("print-sheet")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Print \/ Save as PDF/ })).not.toBeInTheDocument();
  });
});

describe("Printables (kit = true)", () => {
  it.each(PRINT)("%s renders the sheet, demo label, version and print button", (path) => {
    seed(true);
    renderAt(path);
    expect(screen.getByTestId("print-sheet")).toBeInTheDocument();
    expect(screen.getByTestId("print-footer")).toHaveTextContent("DEMO · NOT CLINICALLY APPROVED");
    expect(screen.getByTestId("print-footer")).toHaveTextContent(CONTENT.version);
    expect(screen.getByRole("button", { name: /Print \/ Save as PDF/ })).toBeInTheDocument();
    expect(screen.getByTestId("print-sheet")).toHaveTextContent("Brushing teeth");
  });

  it("pass prints four cards", () => {
    seed(true);
    renderAt("/print/pass");
    expect(screen.getAllByTestId("pass-card")).toHaveLength(4);
  });

  it("ready check has tickable boxes for the Core ready-check items", () => {
    seed(true);
    renderAt("/print/ready-check");
    expect(screen.getAllByTestId("tick-box").length).toBe(4); // saved, pass, handoff, approved list
  });

  it("every slot in a printable is also rendered by its Core screen", () => {
    seed(true);
    const summary = buildPlanSummary(useDemoStore.getState().plan, CONTENT);
    const printables = buildPrintables(summary, CONTENT);
    const coreFor: Record<string, string[]> = {
      playbook: ["/tonight"],
      "caregiver-card": ["/handoff"],
      pass: ["/setup/pass", "/tonight"],
      "ready-check": ["/ready-check"],
      rehearsal: ["/rehearsal"],
    };
    for (const p of Object.values(printables)) {
      const coreIds = new Set<string>();
      for (const path of coreFor[p.id]) {
        const { container, unmount } = renderAt(path);
        const collect = () =>
          container
            .querySelectorAll("[data-slot-id]")
            .forEach((el) => coreIds.add(el.getAttribute("data-slot-id")!));
        collect();
        // /rehearsal shows one step at a time: step through them all.
        for (let n = 0; n < 3; n++) {
          const next = screen.queryByRole("button", { name: "Next step" });
          if (!next) break;
          fireEvent.click(next);
          collect();
        }
        unmount();
      }
      for (const row of p.rows) {
        if (row.kind !== "field" && row.slot)
          expect(coreIds, `${p.id}: ${row.id}`).toContain(row.slot.slotId);
      }
    }
  });

  it("an incomplete plan lists the missing steps with links instead of a half-empty document", () => {
    seed(true, false);
    renderAt("/print/playbook");
    expect(screen.queryByTestId("print-sheet")).not.toBeInTheDocument();
    const box = screen.getByTestId("print-incomplete");
    expect(within(box).getByRole("link", { name: "Response option" })).toHaveAttribute(
      "href",
      "/setup/decision",
    );
    expect(within(box).queryByRole("link", { name: "Routine anchor" })).not.toBeInTheDocument();
  });
});

describe("Core screens never depend on the Kit", () => {
  const corePaths = ROUTES.filter(
    (r) =>
      !r.devOnly && !r.path.startsWith("/print/") && r.path !== "/checkout" && r.path !== "/start",
  ).map((r) => r.path);
  it.each(corePaths)("%s renders identically with kit false and kit true", (path) => {
    seed(false);
    const a = renderAt(path);
    const off = norm(a.container.innerHTML);
    a.unmount();
    useDemoStore.getState().setEntitlement({ kit: true });
    const b = renderAt(path);
    expect(norm(b.container.innerHTML)).toBe(off);
  });

  it("Print version links are present on the five Core screens regardless of kit", () => {
    const links: Record<string, string> = {
      "/tonight": "/print/playbook",
      "/handoff": "/print/caregiver-card",
      "/ready-check": "/print/ready-check",
      "/rehearsal": "/print/rehearsal",
      "/setup/pass": "/print/pass",
    };
    for (const kit of [false, true]) {
      useDemoStore.getState().resetDemo();
      seed(kit);
      for (const [path, to] of Object.entries(links)) {
        const { unmount } = renderAt(path);
        expect(screen.getByRole("link", { name: "Print version" })).toHaveAttribute("href", to);
        unmount();
      }
    }
  });

  it("/setup/pass only offers the print link when the printed format is selected", () => {
    seed(false);
    useDemoStore.getState().setPassFormat("digital");
    renderAt("/setup/pass");
    expect(screen.queryByRole("link", { name: "Print version" })).not.toBeInTheDocument();
  });
});
