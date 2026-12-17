import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

const KEY = "bsb-demo-v1";

/** Loads a fresh copy of the store (and recovery flag) against whatever localStorage holds. */
async function freshModules() {
  vi.resetModules();
  const store = await import("./store");
  const { recovery } = await import("./recovery");
  const { AppRoutes } = await import("../routes/AppRoutes");
  return { ...store, recovery, AppRoutes };
}

beforeEach(() => localStorage.clear());

describe("damaged or old saved data", () => {
  it("unreadable JSON: falls back to a fresh demo and raises the notice", async () => {
    localStorage.setItem(KEY, "{not json");
    const { useDemoStore, recovery } = await freshModules();
    expect(useDemoStore.getState().entitlement).toMatchObject({ core: false, kit: false });
    expect(recovery.happened).toBe(true);
  });

  it("a version this build does not know: reset and notice", async () => {
    localStorage.setItem(KEY, JSON.stringify({ state: { junk: true }, version: 1 }));
    const { useDemoStore, recovery } = await freshModules();
    expect(useDemoStore.getState().plan.routineAnchor).toBeNull();
    expect(recovery.happened).toBe(true);
  });

  it("current version but wrong shape: reset and notice, no crash", async () => {
    localStorage.setItem(KEY, JSON.stringify({ state: { plan: 5 }, version: 4 }));
    const { useDemoStore, recovery, STORE_SCHEMA_VERSION } = await freshModules();
    expect(STORE_SCHEMA_VERSION).toBe(4);
    expect(useDemoStore.getState().plan.passState).toBe("unused");
    expect(recovery.happened).toBe(true);
  });

  it("valid saved data is kept and raises no notice", async () => {
    const first = await freshModules();
    first.useDemoStore.getState().setEntitlement({ core: true });
    const saved = localStorage.getItem(KEY)!;
    localStorage.setItem(KEY, saved);
    const { useDemoStore, recovery } = await freshModules();
    expect(useDemoStore.getState().entitlement.core).toBe(true);
    expect(recovery.happened).toBe(false);
  });

  it("the notice is calm, visible on a page, and can be dismissed", async () => {
    localStorage.setItem(KEY, "}}}");
    const { AppRoutes } = await freshModules();
    render(
      <MemoryRouter initialEntries={["/fit"]}>
        <AppRoutes />
      </MemoryRouter>,
    );
    expect(screen.getByTestId("recovery-notice")).toHaveTextContent("reset to a fresh start");
    fireEvent.click(screen.getByRole("button", { name: "Dismiss" }));
    expect(screen.queryByTestId("recovery-notice")).not.toBeInTheDocument();
  });
});

describe("unknown route", () => {
  it("shows a calm not-found page with a link to the start", async () => {
    const { AppRoutes } = await freshModules();
    render(
      <MemoryRouter initialEntries={["/definitely/not/here"]}>
        <AppRoutes />
      </MemoryRouter>,
    );
    expect(screen.getByTestId("not-found")).toBeInTheDocument();
    expect(screen.getByTestId("demo-banner")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Go to the start/ })).toHaveAttribute("href", "/");
  });
});
