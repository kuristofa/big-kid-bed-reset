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
const pick = (name: string) => fireEvent.click(screen.getByLabelText(name));
const buy = () => fireEvent.click(screen.getByRole("button", { name: "Simulate purchase" }));
const ent = () => useDemoStore.getState().entitlement;

beforeEach(() => {
  localStorage.clear();
  useDemoStore.getState().resetDemo();
});

describe("/checkout", () => {
  it("shows the offer from config, the demo labels, an unchecked Kit and no scarcity text", () => {
    renderAt("/checkout");
    const text = document.body.textContent ?? "";
    expect(text).toContain("Bedtime Stays Bedtime");
    expect(text).toContain("Core · $49 one-time");
    expect(text).toContain("No subscription");
    expect(text).toContain("Tonight-Ready Bedtime Kit · +$17 one-time");
    expect(text).toContain("DEMO CHECKOUT · NO REAL PAYMENT");
    expect(text).toContain("Prices shown for staging, pending commercial verification");
    expect(screen.getByRole("checkbox", { name: /Tonight-Ready/ })).not.toBeChecked();
    expect(text).not.toMatch(/limited|\bonly\b|\bleft\b|countdown|20/i);
    for (const id of [
      "checkout.refund_policy",
      "checkout.legal_terms",
      "checkout.right_fit_safeguard",
    ])
      expect(text).toContain(`REQUIRES_CONTENT_APPROVAL · ${id}`);
    expect(screen.getByRole("link", { name: "Check if this is the right fit" })).toHaveAttribute(
      "href",
      "/fit",
    );
  });

  it("success with Core only -> /start, Core active, no Kit", () => {
    renderAt("/checkout");
    buy();
    expect(screen.getByTestId("loc")).toHaveTextContent("/start");
    expect(ent()).toMatchObject({ core: true, kit: false });
    expect(screen.getByTestId("saved-banner")).toBeInTheDocument();
  });

  it("success with the Kit ticked -> Core and Kit", () => {
    renderAt("/checkout");
    fireEvent.click(screen.getByRole("checkbox", { name: /Tonight-Ready/ }));
    buy();
    expect(ent()).toMatchObject({ core: true, kit: true });
  });

  it.each([
    ["Failed", "failed", /did not go through/],
    ["Cancelled", "cancelled", /Checkout cancelled/],
  ])("%s keeps access unchanged and stays on /checkout", (label, kind, text) => {
    renderAt("/checkout");
    fireEvent.click(screen.getByRole("checkbox", { name: /Tonight-Ready/ }));
    pick(label);
    buy();
    expect(screen.getByTestId("loc")).toHaveTextContent("/checkout");
    expect(screen.getByTestId("checkout-message")).toHaveAttribute("data-kind", kind);
    expect(screen.getByTestId("checkout-message")).toHaveTextContent(text);
    expect(ent()).toMatchObject({ core: false, kit: false });
  });

  it("with Core already active: 'Already purchased' and only the Kit add-on", () => {
    useDemoStore.getState().setEntitlement({ core: true, kit: false });
    renderAt("/checkout");
    expect(screen.getByTestId("already-purchased")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Go to your plan" })).toHaveAttribute("href", "/home");
    expect(screen.getByRole("button", { name: "Simulate purchase" })).toBeDisabled();
    fireEvent.click(screen.getByRole("checkbox", { name: /Tonight-Ready/ }));
    buy();
    expect(ent()).toMatchObject({ core: true, kit: true });
    expect(useDemoStore.getState().billing.eventLog[0].event.items.map((i) => i.item)).toEqual([
      "kit",
    ]);
  });

  it("with both owned there is nothing left to buy", () => {
    useDemoStore.getState().setEntitlement({ core: true, kit: true });
    renderAt("/checkout");
    expect(screen.queryByRole("button", { name: "Simulate purchase" })).not.toBeInTheDocument();
  });

  it("the Core gate links to /checkout", () => {
    renderAt("/tonight");
    expect(screen.getByRole("link", { name: "Go to demo checkout" })).toHaveAttribute(
      "href",
      "/checkout",
    );
  });
});

describe("/dev/events", () => {
  it("shows the cap as disabled with a shadow count, and redelivery changes nothing", () => {
    renderAt("/dev/events");
    fireEvent.click(screen.getByRole("button", { name: "checkout.completed (Core + Kit)" }));
    expect(screen.getByTestId("ev-entitlement")).toHaveTextContent("core=true kit=true");
    expect(screen.getByTestId("ev-cap")).toHaveTextContent(
      "Release cap: DISABLED · FOUNDER_DECISION_REQUIRED · shadow count 1 (definition pending)",
    );
    fireEvent.click(screen.getByRole("button", { name: "Redeliver last event" }));
    expect(screen.getByTestId("ev-cap")).toHaveTextContent("shadow count 1");
    expect(
      screen.getAllByRole("row").some((r) => r.getAttribute("data-result") === "duplicate"),
    ).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "refund.kit" }));
    expect(screen.getByTestId("ev-kit-refund")).toHaveTextContent("RECORDED_POLICY_PENDING");
    expect(screen.getByTestId("ev-entitlement")).toHaveTextContent("kit=true");
  });
});
