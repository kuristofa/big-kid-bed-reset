import { beforeEach, describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, useLocation } from "react-router-dom";
import { AppRoutes } from "./AppRoutes";
import { AppBar } from "../components";
import { useDemoStore } from "../state/store";
import { buildPlanSummary } from "../domain/planSummary";
import { CONTENT } from "../domain/contentSource";

function Loc() {
  return <div data-testid="loc">{useLocation().pathname}</div>;
}
const renderAt = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <AppRoutes />
      <Loc />
    </MemoryRouter>,
  );

beforeEach(() => {
  localStorage.clear();
  useDemoStore.getState().resetDemo();
});

describe("entitlement gate", () => {
  it("blocks Core routes when core is false", () => {
    renderAt("/safety");
    expect(screen.getByText("Core not active in this demo")).toBeInTheDocument();
    expect(screen.queryByText("Safety & applicability check")).not.toBeInTheDocument();
  });

  it("never blocks Core because kit is false", () => {
    useDemoStore.getState().setEntitlement({ core: true, kit: false });
    renderAt("/safety");
    expect(screen.getByText("Safety & applicability check")).toBeInTheDocument();
  });

  it("keeps /fit and /stop open without entitlement", () => {
    renderAt("/fit");
    expect(screen.getByText(/the right fit for tonight/)).toBeInTheDocument();
  });
});

describe("safety demo routing", () => {
  const choose = (label: string) => {
    fireEvent.click(screen.getByLabelText(label));
    fireEvent.click(screen.getByRole("button", { name: /Continue to tonight/ }));
  };
  beforeEach(() => useDemoStore.getState().setEntitlement({ core: true }));

  it.each(["Out of scope", "Unsure"])("%s goes to /stop", (label) => {
    renderAt("/safety");
    choose(label);
    expect(screen.getByTestId("loc")).toHaveTextContent("/stop");
    expect(useDemoStore.getState().plan.progress.completedSteps).not.toContain("safety");
  });

  it("In scope continues but fit status stays REQUIRES_QUALIFIED_REVIEW", () => {
    renderAt("/safety");
    choose("In scope");
    expect(screen.getByTestId("loc")).toHaveTextContent("/setup/anchor");
    expect(useDemoStore.getState().plan.fit.status).toBe("REQUIRES_QUALIFIED_REVIEW");
    expect(useDemoStore.getState().plan.fit.demoSelection).toBe("in_scope");
  });

  it("the stop screen's only way back is the fit check", () => {
    renderAt("/stop");
    const links = screen
      .getAllByRole("link")
      .map((a) => a.getAttribute("href"))
      .filter((h) => h !== "#main");
    expect(links).toEqual(["/fit"]);
  });
});

describe("plan data and resume", () => {
  it("records lastRoute for visited Core routes", () => {
    useDemoStore.getState().setEntitlement({ core: true });
    renderAt("/setup/pass");
    expect(useDemoStore.getState().plan.progress.lastRoute).toBe("/setup/pass");
  });

  it("/start offers 'Continue where you left off' when progress exists", () => {
    useDemoStore.getState().setEntitlement({ core: true });
    useDemoStore.getState().setLastRoute("/setup/caregivers");
    renderAt("/start");
    expect(screen.getByRole("link", { name: /Continue where you left off/ })).toHaveAttribute(
      "href",
      "/setup/caregivers",
    );
  });

  it("anchor free text is capped at 40 characters", () => {
    useDemoStore.getState().setRoutineAnchor("other", "x".repeat(60));
    expect(useDemoStore.getState().plan.routineAnchorText).toHaveLength(40);
  });

  it("records planHistory only for real changes after setup is complete", () => {
    const s = useDemoStore.getState();
    s.setPassFormat("handwritten");
    s.setPassFormat("digital"); // during setup: no history
    expect(useDemoStore.getState().plan.planHistory).toBeNull();
    for (const step of ["anchor", "pass", "caregivers", "decision"]) s.completeStep(step);
    s.setPassFormat("digital"); // same value: no history
    expect(useDemoStore.getState().plan.planHistory).toBeNull();
    s.setPassFormat("printed");
    const h = useDemoStore.getState().plan.planHistory!;
    expect(h).toMatchObject({ field: "passFormat", previous: "digital", updated: "printed" });
    expect(Date.parse(h.changedAt)).not.toBeNaN();
  });
});

describe("buildPlanSummary", () => {
  it("is pure and never invents guidance text", () => {
    const s = useDemoStore.getState();
    s.setRoutineAnchor("story");
    s.setPassFormat("printed");
    s.setCaregiverMode("shared");
    s.setSelectedResponse("option_b");
    const plan = useDemoStore.getState().plan;
    const a = buildPlanSummary(plan, CONTENT);
    expect(a).toEqual(buildPlanSummary(plan, CONTENT));
    expect(a.complete).toBe(true);
    expect(a.anchor.label).toBe("Bedtime story");
    expect(a.caregivers.shared).toBe(true);
    expect(a.response.content).toMatchObject({
      slotId: "decision.option_b",
      approved: false,
      text: null,
    });
    expect(a.quickReference.text).toBeNull();
  });
  it("lists missing setup fields", () => {
    const a = buildPlanSummary(useDemoStore.getState().plan, CONTENT);
    expect(a.missing).toEqual(["anchor", "pass", "caregivers", "decision"]);
  });
});

describe("AppBar", () => {
  it("back button is at least 48x48 (min-w-12 min-h-12)", () => {
    render(
      <MemoryRouter>
        <AppBar title="T" />
      </MemoryRouter>,
    );
    const back = screen.getByRole("button", { name: "Go back" });
    expect(back.className).toContain("min-w-12");
    expect(back.className).toContain("min-h-12");
  });
});
