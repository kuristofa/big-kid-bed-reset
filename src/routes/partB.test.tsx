import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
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

function seedCompletePlan(caregivers: "solo" | "shared" = "shared") {
  const s = useDemoStore.getState();
  s.setEntitlement({ core: true, kit: false });
  s.setRoutineAnchor("bath");
  s.setPassFormat("digital");
  s.setCaregiverMode(caregivers);
  s.setSelectedResponse("option_c");
  for (const step of ["anchor", "pass", "caregivers", "decision"]) s.completeStep(step);
}
const rows = () =>
  ["anchor", "pass", "caregivers", "response"].map(
    (k) => screen.getByTestId(`summary-${k}`).textContent,
  );

beforeEach(() => {
  localStorage.clear();
  useDemoStore.getState().resetDemo();
});
afterEach(() => vi.useRealTimers());

describe("one summary for every screen", () => {
  it("/tonight, /handoff, /phone-away and /home show identical summary rows", () => {
    seedCompletePlan();
    const out: Record<string, (string | null)[]> = {};
    for (const path of ["/tonight", "/handoff", "/home"]) {
      const { unmount } = renderAt(path);
      out[path] = rows();
      unmount();
    }
    const { unmount } = renderAt("/phone-away");
    fireEvent.click(screen.getByRole("button", { name: "Glance at plan again" }));
    out["/phone-away"] = rows();
    unmount();
    const first = out["/tonight"];
    expect(first).toEqual([
      "Bath time",
      "Digital screen pass",
      "Another person handles or shares bedtime",
      "Option C",
    ]);
    for (const p of Object.keys(out)) expect(out[p]).toEqual(first);
  });
});

describe("pass control on /tonight", () => {
  it("needs a confirm step, goes unused -> used once, and cannot be used again", () => {
    seedCompletePlan();
    renderAt("/tonight");
    expect(screen.getByTestId("pass-state")).toHaveTextContent("Unused");
    fireEvent.click(screen.getByRole("button", { name: "Mark pass as used" }));
    expect(useDemoStore.getState().plan.passState).toBe("unused"); // not yet: confirm step
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(useDemoStore.getState().plan.passState).toBe("unused");
    fireEvent.click(screen.getByRole("button", { name: "Mark pass as used" }));
    fireEvent.click(screen.getByRole("button", { name: "Yes, mark as used" }));
    expect(useDemoStore.getState().plan.passState).toBe("used");
    expect(useDemoStore.getState().plan.passUsedAt).not.toBeNull();
    expect(screen.getByTestId("pass-state")).toHaveTextContent(/^Used/);
    expect(screen.queryByRole("button", { name: "Mark pass as used" })).not.toBeInTheDocument();
    expect(useDemoStore.getState().markPassUsed()).toBe(false);
  });

  it("'New night' (dev tool) resets the pass but keeps the plan", () => {
    seedCompletePlan();
    useDemoStore.getState().markPassUsed();
    useDemoStore.getState().resetNight();
    const p = useDemoStore.getState().plan;
    expect(p.passState).toBe("unused");
    expect(p.passUsedAt).toBeNull();
    expect(p.passFormat).toBe("digital");
  });
});

describe("/ready-check", () => {
  it("shows ready only when every item is ticked (handoff item only when caregivers are shared)", () => {
    seedCompletePlan("shared");
    renderAt("/ready-check");
    expect(screen.getByTestId("check-handoff")).toHaveTextContent("Not yet");
    expect(screen.getByTestId("ready-status")).toHaveTextContent("Not ready yet");
    fireEvent.click(screen.getByRole("checkbox"));
    expect(screen.getByTestId("ready-status")).toHaveTextContent("Not ready yet"); // handoff still unseen
    act(() => useDemoStore.getState().completeStep("handoff-viewed"));
    expect(screen.getByTestId("ready-status")).toHaveTextContent("Ready for tonight");
  });

  it("solo has no handoff item", () => {
    seedCompletePlan("solo");
    renderAt("/ready-check");
    expect(screen.queryByTestId("check-handoff")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("checkbox"));
    expect(screen.getByTestId("ready-status")).toHaveTextContent("Ready for tonight");
  });
});

describe("/rehearsal timer", () => {
  it("counts down from 1:00 with start / pause / reset", () => {
    vi.useFakeTimers();
    seedCompletePlan();
    renderAt("/rehearsal");
    const timer = screen.getByTestId("rehearsal-timer");
    expect(timer).toHaveTextContent("1:00");
    fireEvent.click(screen.getByRole("button", { name: "Start" }));
    act(() => void vi.advanceTimersByTime(5000));
    expect(timer).toHaveTextContent("0:55");
    fireEvent.click(screen.getByRole("button", { name: "Pause" }));
    act(() => void vi.advanceTimersByTime(5000));
    expect(timer).toHaveTextContent("0:55");
    expect(screen.getByRole("status")).toHaveTextContent("Timer paused.");
    fireEvent.click(screen.getByRole("button", { name: "Reset" }));
    expect(timer).toHaveTextContent("1:00");
  });

  it("stops at 0:00 and announces it", () => {
    vi.useFakeTimers();
    seedCompletePlan();
    renderAt("/rehearsal");
    fireEvent.click(screen.getByRole("button", { name: "Start" }));
    act(() => void vi.advanceTimersByTime(61000));
    expect(screen.getByTestId("rehearsal-timer")).toHaveTextContent("0:00");
    expect(screen.getByRole("status")).toHaveTextContent("Time is up.");
  });
});

describe("/handoff", () => {
  it("saves the generated text and copies it to the clipboard", async () => {
    seedCompletePlan();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
    renderAt("/handoff");
    expect(screen.getByTestId("handoff-status")).toHaveTextContent("Saved");
    const text = screen.getByTestId("handoff-text").textContent!;
    expect(useDemoStore.getState().plan.caregiverHandoffText).toBe(text);
    expect(text).toContain("DEMO · NOT CLINICALLY APPROVED");
    expect(text).toContain("REQUIRES_CONTENT_APPROVAL · handoff.shared_response");
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Copy handoff text" }));
    });
    expect(writeText).toHaveBeenCalledWith(text);
    expect(screen.getByTestId("handoff-status")).toHaveTextContent("Copied");
  });
});

describe("/home and returning use", () => {
  it("offers the five documented links", () => {
    seedCompletePlan();
    renderAt("/home");
    const hrefs = (name: string | RegExp) =>
      screen.getByRole("link", { name }).getAttribute("href");
    expect(hrefs("YES — READY")).toBe("/tonight");
    expect(hrefs("Something changed")).toBe("/review/change");
    expect(hrefs("Last night was difficult")).toBe("/review");
    expect(hrefs(/Bedtime already started/)).toBe("/review/late");
    expect(hrefs("View or edit plan")).toBe("/plan/edit");
  });

  it("/start sends returning users with a finished setup to /home", () => {
    seedCompletePlan();
    renderAt("/start");
    expect(screen.getByTestId("loc")).toHaveTextContent("/home");
  });
});

describe("/plan/edit", () => {
  it("links to each step with return-to-tonight and shows the recorded last change", () => {
    seedCompletePlan();
    useDemoStore.getState().setPassFormat("printed");
    renderAt("/plan/edit");
    const hrefs = screen.getAllByRole("link").map((a) => a.getAttribute("href"));
    expect(hrefs).toEqual(
      expect.arrayContaining([
        "/setup/anchor?from=edit",
        "/setup/pass?from=edit",
        "/setup/caregivers?from=edit",
        "/setup/decision?from=edit",
      ]),
    );
    expect(
      within(screen.getByTestId("last-change")).getByText(/Digital screen pass/),
    ).toBeInTheDocument();
  });

  it("editing a step saves and returns to /tonight", () => {
    seedCompletePlan();
    renderAt("/setup/pass?from=edit");
    fireEvent.click(screen.getByLabelText(/Printed template pass/));
    fireEvent.click(screen.getByRole("button", { name: "Save changes" }));
    expect(screen.getByTestId("loc")).toHaveTextContent("/tonight");
    expect(useDemoStore.getState().plan.planHistory).toMatchObject({
      field: "passFormat",
      previous: "digital",
      updated: "printed",
    });
  });
});
