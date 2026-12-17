import { test, expect } from "@playwright/test";
import { expectNoBlockingA11y, loadFixture, tabTo } from "./helpers";

test("without entitlement a Core route shows the gate panel; /fit stays open", async ({ page }) => {
  await page.goto("/safety");
  await expect(page.getByTestId("core-gate")).toBeVisible();
  await expect(page.getByText("Core not active in this demo")).toBeVisible();
  await expectNoBlockingA11y(page, "gate");
  await page.goto("/fit");
  await expect(page.getByRole("heading", { level: 2 })).toContainText("right fit for tonight");
});

test("Part A journey with fixture: /fit -> /tonight", async ({ page }) => {
  await loadFixture(page);
  await page.goto("/fit");
  await page.getByLabel("I have read the scope information above").check();
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page).toHaveURL(/\/start$/);
  await page.getByRole("link", { name: "Build tonight's plan" }).click();
  await expect(page).toHaveURL(/\/safety$/);
  await page.getByLabel("In scope").check({ force: true });
  await page.getByRole("button", { name: /Continue to tonight/ }).click();
  await expect(page).toHaveURL(/\/setup\/anchor$/);
  await page.getByLabel(/Bedtime story/).check({ force: true });
  await page.getByRole("button", { name: "Use this routine anchor" }).click();
  await expect(page).toHaveURL(/\/setup\/pass$/);
  await page.getByLabel(/Printed template pass/).check({ force: true });
  await page.getByRole("button", { name: "Use this format" }).click();
  await expect(page).toHaveURL(/\/setup\/caregivers$/);
  await page.getByLabel(/Another person handles/).check({ force: true });
  await page.getByRole("button", { name: "Save and continue" }).click();
  await expect(page).toHaveURL(/\/setup\/decision$/);
  await page.getByLabel(/Option B/).check({ force: true });
  await page.getByRole("button", { name: "Use this" }).click();
  await expect(page).toHaveURL(/\/tonight$/);
  // Returning users with a finished setup land on /home
  await page.goto("/start");
  await expect(page).toHaveURL(/\/home$/);
});

test("out-of-scope journey ends on /stop, whose only way back is the fit check", async ({
  page,
}) => {
  await loadFixture(page);
  await page.goto("/safety");
  await page.getByLabel("Out of scope").check({ force: true });
  await page.getByRole("button", { name: /Continue to tonight/ }).click();
  await expect(page).toHaveURL(/\/stop$/);
  await expect(page.getByText(/REQUIRES_QUALIFIED_REVIEW/).first()).toBeVisible();
  await expectNoBlockingA11y(page, "stop");
  await page.getByRole("link", { name: "Back to fit check" }).click();
  await expect(page).toHaveURL(/\/fit$/);
});

test("reload mid-setup resumes where you left off", async ({ page }) => {
  await loadFixture(page);
  await page.goto("/setup/anchor");
  await page.getByLabel(/Bath time/).check({ force: true });
  await page.getByRole("button", { name: "Use this routine anchor" }).click();
  await expect(page).toHaveURL(/\/setup\/pass$/);
  await page.reload();
  await page.goto("/start");
  await page.getByRole("link", { name: "Continue where you left off" }).click();
  await expect(page).toHaveURL(/\/setup\/pass$/);
  // saved choice survived the reload
  await page.goto("/setup/anchor");
  await expect(page.getByLabel(/Bath time/)).toBeChecked();
});

test("Part A can be completed with the keyboard only", async ({ page }) => {
  await loadFixture(page);
  await page.goto("/fit");
  await tabTo(page, "I have read the scope information");
  await page.keyboard.press("Space");
  await tabTo(page, "Continue");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/start$/);
  await tabTo(page, "Build tonight's plan");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/safety$/);
  await tabTo(page, "In scope");
  await page.keyboard.press("Space");
  await tabTo(page, "Continue to tonight");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/setup\/anchor$/);
  for (const [first, button, next] of [
    ["Bedtime story", "Use this routine anchor", /\/setup\/pass$/],
    ["Handwritten or index card", "Use this format", /\/setup\/caregivers$/],
    ["Just me tonight", "Save and continue", /\/setup\/decision$/],
    ["Option A", "Use this", /\/tonight$/],
  ] as const) {
    await tabTo(page, first);
    await page.keyboard.press("Space");
    await expect(page.getByRole("button", { name: button, exact: true })).toBeEnabled();
    await tabTo(page, button);
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(next);
  }
});

test("AppBar back button is at least 48x48", async ({ page }) => {
  await loadFixture(page);
  await page.goto("/safety");
  const box = await page.getByRole("button", { name: "Go back" }).boundingBox();
  expect(box!.width).toBeGreaterThanOrEqual(48);
  expect(box!.height).toBeGreaterThanOrEqual(48);
});

test("axe: no serious/critical violations on every Core route", async ({ page }) => {
  const { ROUTES } = await import("../src/routes/routes");
  await loadFixture(page);
  for (const r of ROUTES.filter((x) => !x.devOnly)) {
    await page.goto(r.path);
    await expect(page.getByTestId("demo-banner")).toBeVisible();
    await expectNoBlockingA11y(page, r.path);
  }
});
