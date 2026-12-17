import { beforeEach, describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, useLocation } from "react-router-dom";
import { AppRoutes } from "./AppRoutes";
import { useDemoStore } from "../state/store";

const Loc = () => <div data-testid="loc">{useLocation().pathname}</div>;
const renderAt = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <AppRoutes />
      <Loc />
    </MemoryRouter>,
  );

function seed() {
  const s = useDemoStore.getState();
  s.setEntitlement({ core: true });
  s.setRoutineAnchor("teeth");
  s.setPassFormat("handwritten");
  s.setCaregiverMode("solo");
  s.setSelectedResponse("option_a");
  for (const step of ["anchor", "pass", "caregivers", "decision"]) s.completeStep(step);
}

beforeEach(() => {
  localStorage.clear();
  useDemoStore.getState().resetDemo();
  seed();
});

describe("/review routing", () => {
  const go = (label: RegExp | string) => {
    fireEvent.click(screen.getByLabelText(label));
    fireEvent.click(screen.getByRole("button", { name: "Continue with selected issue" }));
  };
  it.each([
    [/Safety \/ applicability/, "/stop"],
    [/Execution \/ practical/, "/review/execution"],
    [/Meaningful circumstance/, "/review/circumstance"],
    [/Bedtime already started/, "/review/late"],
  ])("option %s -> %s", (label, to) => {
    renderAt("/review");
    go(label);
    expect(screen.getByTestId("loc")).toHaveTextContent(to);
  });

  it("'same problem continues' stays put and shows only a content slot, no instruction from code", () => {
    renderAt("/review");
    go(/same problem continues/);
    expect(screen.getByTestId("loc")).toHaveTextContent("/review");
    const g = screen.getByTestId("review-guidance");
    expect(g).toHaveTextContent("REQUIRES_CONTENT_APPROVAL · review.continue_review_stop_criteria");
  });
});

describe("/review/circumstance", () => {
  it("shows only the approval slot and a quiet Edit my plan link", () => {
    renderAt("/review/circumstance");
    expect(
      screen.getByText(/REQUIRES_CONTENT_APPROVAL · review_circumstance.guidance/),
    ).toBeInTheDocument();
    const edit = screen.getByRole("link", { name: "Edit my plan" });
    expect(edit).toHaveAttribute("href", "/plan/edit");
  });
});

describe("/review/change", () => {
  it("shows the real last change and what stays the same", () => {
    useDemoStore.getState().setPassFormat("printed");
    renderAt("/review/change");
    expect(screen.getByTestId("change-previous")).toHaveTextContent("Handwritten or index card");
    expect(screen.getByTestId("change-updated")).toHaveTextContent("Printed template pass");
    expect(screen.getByTestId("summary-anchor")).toHaveTextContent("Brushing teeth");
    expect(screen.queryByTestId("summary-pass")).not.toBeInTheDocument(); // changed field is not "unchanged"
  });
  it("says so when nothing changed (no invented change)", () => {
    renderAt("/review/change");
    expect(screen.getByTestId("no-change")).toBeInTheDocument();
    expect(screen.getByTestId("summary-pass")).toBeInTheDocument();
  });
});

describe("saved core choices stay intact after any review", () => {
  it("visiting and using every review screen does not change the plan", () => {
    const before = JSON.stringify(useDemoStore.getState().plan);
    for (const path of [
      "/review",
      "/review/execution",
      "/review/change",
      "/review/circumstance",
      "/review/late",
    ]) {
      const { unmount } = renderAt(path);
      for (const box of screen.queryAllByRole("checkbox")) fireEvent.click(box);
      for (const radio of screen.queryAllByRole("radio")) fireEvent.click(radio);
      for (const b of screen.queryAllByRole("button", {
        name: /Show guidance|Continue with selected/,
      })) {
        if (!(b as HTMLButtonElement).disabled) fireEvent.click(b);
      }
      unmount();
    }
    const after = useDemoStore.getState().plan;
    // Only the resume pointer may differ; every core choice is identical.
    const strip = (p: unknown) => ({ ...(p as object), progress: undefined });
    expect(strip(after)).toEqual(strip(JSON.parse(before)));
  });
});
