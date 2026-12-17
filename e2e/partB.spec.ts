import { test, expect } from "@playwright/test";
import { doSetup, expectNoBlockingA11y, loadFixture } from "./helpers";

test("full Core journey /fit -> /phone-away, then returning use", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await loadFixture(page);
  await doSetup(page);

  // Tonight card: pass can be marked used once, with a confirm step
  await expect(page.getByTestId("pass-state")).toHaveText("Unused");
  await page.getByRole("button", { name: "Mark pass as used" }).click();
  await page.getByRole("button", { name: "Yes, mark as used" }).click();
  await expect(page.getByTestId("pass-state")).toContainText("Used");
  await expect(page.getByRole("button", { name: "Mark pass as used" })).toHaveCount(0);
  await page.reload();
  await expect(page.getByTestId("pass-state")).toContainText("Used");

  await page.getByRole("link", { name: "I know the plan" }).click();
  await expect(page).toHaveURL(/\/ready-check$/);
  await expect(page.getByTestId("ready-status")).toContainText("Not ready yet");
  await page.getByRole("checkbox").check();
  await expect(page.getByTestId("ready-status")).toContainText("Not ready yet"); // handoff not viewed

  // Visit handoff (shared caregivers), copy text
  await page.goto("/handoff");
  await page.getByRole("button", { name: "Copy handoff text" }).click();
  await expect(page.getByTestId("handoff-status")).toHaveText("Copied");
  const clip = await page.evaluate(() => navigator.clipboard.readText());
  expect(clip).toContain("DEMO · NOT CLINICALLY APPROVED");
  expect(clip).toContain("Bedtime story");

  await page.goto("/ready-check");
  await expect(page.getByTestId("ready-status")).toContainText("Ready for tonight");
  await page.getByRole("link", { name: "Continue to rehearsal" }).click();
  await expect(page).toHaveURL(/\/rehearsal$/);

  // timer
  await expect(page.getByTestId("rehearsal-timer")).toHaveText("1:00");
  await page.getByRole("button", { name: "Start" }).click();
  await expect(page.getByTestId("rehearsal-timer")).not.toHaveText("1:00", { timeout: 4000 });
  await page.getByRole("button", { name: "Pause" }).click();
  await page.getByRole("button", { name: "Reset" }).click();
  await expect(page.getByTestId("rehearsal-timer")).toHaveText("1:00");
  await page.getByRole("button", { name: "Next step" }).click();
  await page.getByRole("button", { name: "Rehearsal complete" }).click();
  await expect(page).toHaveURL(/\/handoff$/);
  await page.getByRole("link", { name: "I have the plan" }).click();
  await expect(page).toHaveURL(/\/phone-away$/);
  await page.getByRole("button", { name: "Glance at plan again" }).click();
  await expect(page.getByTestId("summary-anchor")).toHaveText("Bedtime story");
  await page.getByRole("link", { name: "Open Tonight Card" }).click();
  await expect(page).toHaveURL(/\/tonight$/);
  await expectNoBlockingA11y(page, "tonight after journey");
});

test("returning /home links", async ({ page }) => {
  await loadFixture(page);
  await doSetup(page);
  await page.goto("/start");
  await expect(page).toHaveURL(/\/home$/);
  const targets: [string | RegExp, RegExp][] = [
    ["YES — READY", /\/tonight$/],
    ["Something changed", /\/review\/change$/],
    ["Last night was difficult", /\/review$/],
    [/Bedtime already started/, /\/review\/late$/],
    ["View or edit plan", /\/plan\/edit$/],
  ];
  for (const [name, url] of targets) {
    await page.goto("/home");
    await page.getByRole("link", { name }).click();
    await expect(page).toHaveURL(url);
  }
});

test("edit flow returns to /tonight and records the change", async ({ page }) => {
  await loadFixture(page);
  await doSetup(page);
  await page.getByRole("link", { name: "Edit something" }).click();
  await expect(page).toHaveURL(/\/plan\/edit$/);
  await page.getByRole("link", { name: /Bedtime pass format/ }).click();
  await page.getByLabel(/Digital screen pass/).check({ force: true });
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page).toHaveURL(/\/tonight$/);
  await expect(page.getByTestId("summary-pass")).toHaveText("Digital screen pass");
  await page.goto("/plan/edit");
  await expect(page.getByTestId("last-change")).toContainText("Printed template pass");
});
