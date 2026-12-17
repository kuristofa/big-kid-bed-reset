import { test, expect, type Page } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import { doSetup, expectNoBlockingA11y } from "./helpers";

const PRINT_ROUTES = [
  "/print/playbook",
  "/print/caregiver-card",
  "/print/pass",
  "/print/ready-check",
  "/print/rehearsal",
] as const;

async function freshCheckout(page: Page) {
  await page.goto("/dev");
  await page.getByRole("button", { name: "Reset demo" }).click();
  await page.goto("/checkout");
}
const kitBox = (page: Page) => page.getByRole("checkbox", { name: /Tonight-Ready Bedtime Kit/ });
const outcome = (page: Page, name: "Success" | "Failed" | "Cancelled") =>
  page.getByLabel(name, { exact: true }).check({ force: true });
const buy = (page: Page) => page.getByRole("button", { name: "Simulate purchase" }).click();
const entitlement = async (page: Page) => {
  await page.goto("/dev");
  return page.getByTestId("dev-entitlement").innerText();
};

async function coreRoutes() {
  const { ROUTES } = await import("../src/routes/routes");
  return ROUTES.filter((r) => !r.devOnly && r.access !== "open" && r.path !== "/start").map(
    (r) => r.path,
  );
}

test("Core-only purchase reaches /start and every Core route; /print shows the Kit note", async ({
  page,
}) => {
  await freshCheckout(page);
  await expect(kitBox(page)).not.toBeChecked();
  await buy(page);
  await expect(page).toHaveURL(/\/start$/);
  await expect(page.getByTestId("saved-banner")).toContainText("Saved");
  expect(await entitlement(page)).toContain("core=true kit=false");
  await doSetup(page);
  for (const p of await coreRoutes()) {
    await page.goto(p);
    await expect(page.getByTestId("core-gate"), p).toHaveCount(0);
    await expect(page.getByRole("heading", { level: 1 }), p).toBeVisible();
  }
  for (const p of PRINT_ROUTES) {
    await page.goto(p);
    await expect(page.getByTestId("kit-note"), p).toBeVisible();
    await expect(page.getByTestId("print-sheet"), p).toHaveCount(0);
  }
});

test("Core + Kit purchase opens all five print routes", async ({ page }) => {
  await freshCheckout(page);
  await kitBox(page).check();
  await buy(page);
  await expect(page).toHaveURL(/\/start$/);
  expect(await entitlement(page)).toContain("core=true kit=true");
  await doSetup(page);
  for (const p of PRINT_ROUTES) {
    await page.goto(p);
    await expect(page.getByTestId("print-sheet"), p).toBeVisible();
    await expect(page.getByTestId("kit-note"), p).toHaveCount(0);
  }
});

test("failed and cancelled leave access unchanged with the right message", async ({ page }) => {
  await freshCheckout(page);
  await kitBox(page).check();
  await outcome(page, "Failed");
  await buy(page);
  await expect(page).toHaveURL(/\/checkout$/);
  await expect(page.getByTestId("checkout-message")).toContainText("did not go through");
  await expect(page.getByTestId("checkout-message")).toContainText("No access was changed");
  await outcome(page, "Cancelled");
  await buy(page);
  await expect(page).toHaveURL(/\/checkout$/);
  await expect(page.getByTestId("checkout-message")).toContainText("Checkout cancelled");
  expect(await entitlement(page)).toContain("core=false kit=false");
  await page.goto("/tonight");
  await expect(page.getByTestId("core-gate")).toBeVisible();
  await page.getByRole("link", { name: "Go to demo checkout" }).click();
  await expect(page).toHaveURL(/\/checkout$/);
});

test("already purchased: link to /home and only the Kit add-on", async ({ page }) => {
  await freshCheckout(page);
  await buy(page);
  await page.goto("/checkout");
  await expect(page.getByTestId("already-purchased")).toBeVisible();
  await expect(page.getByRole("link", { name: "Go to your plan" })).toHaveAttribute(
    "href",
    "/home",
  );
  await expect(page.getByText("Core · $49 one-time")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Simulate purchase" })).toBeDisabled();
  await kitBox(page).check();
  await buy(page);
  await expect(page.getByTestId("checkout-message")).toContainText("Saved");
  expect(await entitlement(page)).toContain("core=true kit=true");
});

test("redelivering the last event on /dev/events changes nothing", async ({ page }) => {
  await freshCheckout(page);
  await kitBox(page).check();
  await buy(page);
  await page.goto("/dev/events");
  await expect(page.getByTestId("ev-cap")).toContainText("shadow count 1 (definition pending)");
  const before = await page.getByTestId("ev-entitlement").innerText();
  await page.getByRole("button", { name: "Redeliver last event" }).click();
  await page.getByRole("button", { name: "Redeliver last event" }).click();
  await expect(page.locator('tr[data-result="duplicate"]')).toHaveCount(2);
  await expect(page.locator('tr[data-result="processed"]')).toHaveCount(1);
  expect(await page.getByTestId("ev-entitlement").innerText()).toBe(before);
  await expect(page.getByTestId("ev-cap")).toContainText("shadow count 1");
  await page.getByRole("button", { name: "refund.kit" }).click();
  await expect(page.getByTestId("ev-kit-refund")).toContainText("RECORDED_POLICY_PENDING");
  await expect(page.getByTestId("ev-entitlement")).toContainText("core=true kit=true");
  await page.getByRole("button", { name: "Reset billing (demo)" }).click();
  await expect(page.getByTestId("ev-entitlement")).toContainText("core=false kit=false");
});

test("/checkout has no scarcity text and the Kit box is unchecked on load", async ({ page }) => {
  await freshCheckout(page);
  await expect(kitBox(page)).not.toBeChecked();
  const text = await page.locator("body").innerText();
  expect(text).not.toMatch(/limited|\bonly\b|\bleft\b|countdown|20/i);
  expect(text).toContain("No subscription");
  expect(text).toContain("DEMO CHECKOUT · NO REAL PAYMENT");
  expect(text).toContain("pending commercial verification");
});

test("resume after a reload mid-checkout", async ({ page }) => {
  await freshCheckout(page);
  await kitBox(page).check();
  await outcome(page, "Cancelled");
  await page.reload();
  await expect(kitBox(page)).toBeChecked();
  await expect(page.getByLabel(/^Cancelled/)).toBeChecked();
  await outcome(page, "Success");
  await buy(page);
  await expect(page).toHaveURL(/\/start$/);
  await page.reload();
  expect(await entitlement(page)).toContain("core=true kit=true");
});

test("makes no network requests to anything but the app itself", async ({ page, baseURL }) => {
  const external: string[] = [];
  page.on("request", (r) => {
    const u = r.url();
    if (!u.startsWith(baseURL!) && !u.startsWith("data:") && !u.startsWith("blob:"))
      external.push(u);
  });
  await freshCheckout(page);
  await buy(page);
  await page.goto("/dev/events");
  expect(external).toEqual([]);
});

test("axe: /checkout (default, failed, already purchased) and /dev/events", async ({ page }) => {
  await freshCheckout(page);
  await page.waitForLoadState("networkidle");
  await expectNoBlockingA11y(page, "/checkout default");
  await outcome(page, "Failed");
  await buy(page);
  await expect(page.getByTestId("checkout-message")).toBeVisible();
  await expectNoBlockingA11y(page, "/checkout failed");
  await outcome(page, "Success");
  await buy(page);
  await page.goto("/checkout");
  await page.waitForLoadState("networkidle");
  await expectNoBlockingA11y(page, "/checkout already purchased");
  await page.goto("/dev/events");
  await page.getByRole("button", { name: "refund.kit" }).click();
  await page.waitForLoadState("networkidle");
  await expectNoBlockingA11y(page, "/dev/events");
});

test("save mobile screenshots (opt-in: SAMPLES=1)", async ({ page }, info) => {
  test.skip(!process.env.SAMPLES, "set SAMPLES=1 to regenerate docs/screenshots/phase5");
  test.skip(info.project.name !== "mobile");
  const out = "docs/screenshots/phase5";
  fs.mkdirSync(out, { recursive: true });
  const shot = (name: string) =>
    page.screenshot({ path: path.join(out, `${name}__mobile.png`), fullPage: true });
  await freshCheckout(page);
  await page.waitForTimeout(300);
  await shot("01_checkout-default");
  await kitBox(page).check();
  await outcome(page, "Failed");
  await buy(page);
  await expect(page.getByTestId("checkout-message")).toBeVisible();
  await shot("02_checkout-failed");
  await outcome(page, "Cancelled");
  await buy(page);
  await expect(page.getByTestId("checkout-message")).toContainText("cancelled");
  await shot("03_checkout-cancelled");
  await outcome(page, "Success");
  await buy(page);
  await page.goto("/checkout");
  await page.waitForTimeout(300);
  await shot("04_checkout-already-purchased");
  await page.goto("/dev/events");
  await page.getByRole("button", { name: "Redeliver last event" }).click();
  await page.getByRole("button", { name: "refund.kit" }).click();
  await shot("05_dev-events");
});
