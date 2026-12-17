import { test, expect, type Page } from "@playwright/test";
import fs from "node:fs";

/**
 * Silent walkthrough for the presenter (see docs/DEMO_SCRIPT.md). Same path as the script:
 * buy Core -> setup -> use -> out-of-scope stop -> Kit add-on and printables -> billing panel.
 * Fixed pauses ("beats") keep it readable; nothing here asserts product behaviour beyond arriving.
 */
const beat = (page: Page, ms = 1600) => page.waitForTimeout(ms);
const scroll = async (page: Page, by: number) => {
  await page.evaluate((y) => window.scrollBy({ top: y, behavior: "smooth" }), by);
  await beat(page, 1400);
};
const pick = (page: Page, label: string | RegExp) => page.getByLabel(label).check({ force: true });

test("demo tour", async ({ page }) => {
  // Reviewer tools: start from a clean demo (not part of the buyer story).
  await page.goto("/dev");
  await page.getByRole("button", { name: "Reset demo" }).click();

  // 1. Fit -> checkout (Core only) -> start
  await page.goto("/fit");
  await beat(page);
  await scroll(page, 500);
  await page.getByLabel("I have read the scope information above").check();
  await page.getByRole("button", { name: "Continue" }).click();
  await beat(page);
  await page.getByRole("link", { name: "Go to demo checkout" }).click();
  await beat(page, 2200);
  await scroll(page, 450);
  await scroll(page, 450);
  await pick(page, /^Success/);
  await page.getByRole("button", { name: "Simulate purchase" }).click();
  await expect(page).toHaveURL(/\/start$/);
  await beat(page, 2200);

  // 2. Setup
  await page.getByRole("link", { name: "Build tonight's plan" }).click();
  await beat(page);
  await pick(page, "In scope");
  await beat(page, 900);
  await page.getByRole("button", { name: /Continue to tonight/ }).click();
  await beat(page);
  await pick(page, /Bedtime story/);
  await beat(page, 900);
  await page.getByRole("button", { name: "Use this routine anchor" }).click();
  await beat(page);
  await pick(page, /Printed template pass/);
  await beat(page, 900);
  await page.getByRole("button", { name: "Use this format" }).click();
  await beat(page);
  await pick(page, /Another person handles/);
  await beat(page, 900);
  await page.getByRole("button", { name: "Save and continue" }).click();
  await beat(page);
  await pick(page, /Option B/);
  await beat(page, 900);
  await page.getByRole("button", { name: "Use this" }).click();

  // 3. Use it
  await expect(page).toHaveURL(/\/tonight$/);
  await beat(page, 2000);
  await scroll(page, 600);
  await scroll(page, 600);
  await page.getByRole("link", { name: "I know the plan" }).click();
  await beat(page);
  await page.goto("/handoff");
  await beat(page, 2000);
  await scroll(page, 600);
  await page.goto("/ready-check");
  await page.getByRole("checkbox").check();
  await beat(page, 1800);
  await page.getByRole("link", { name: "Continue to rehearsal" }).click();
  await beat(page, 1800);
  await page.getByRole("button", { name: "Next step" }).click();
  await beat(page);
  await page.getByRole("button", { name: "Rehearsal complete" }).click();
  await beat(page);
  await page.getByRole("link", { name: "I have the plan" }).click();
  await beat(page, 2200);
  await page.goto("/");
  await expect(page).toHaveURL(/\/home$/);
  await beat(page, 2200);

  // 4. Out of scope stops
  await page.goto("/safety");
  await beat(page);
  await pick(page, /Out of scope/);
  await beat(page, 900);
  await page.getByRole("button", { name: /Continue to tonight/ }).click();
  await expect(page).toHaveURL(/\/stop$/);
  await beat(page, 2800);

  // 5. Core is complete without the Kit; Kit add-on gives print versions
  await page.goto("/print/playbook");
  await beat(page, 2600);
  await page.goto("/checkout");
  await beat(page, 1600);
  await page.getByRole("checkbox", { name: /Tonight-Ready Bedtime Kit/ }).check();
  await beat(page, 1200);
  await page.getByRole("button", { name: "Simulate purchase" }).click();
  await beat(page, 2200);
  for (const route of ["/print/playbook", "/print/pass"]) {
    await page.goto(route);
    await beat(page, 1800);
    await scroll(page, 600);
    await beat(page, 800);
  }

  // 6. Billing panel
  await page.goto("/dev/events");
  await beat(page, 2000);
  await scroll(page, 400);
  await page.getByRole("button", { name: "Redeliver last event", exact: true }).click();
  await beat(page, 1600);
  await page.getByRole("button", { name: "refund.kit", exact: true }).click();
  await beat(page, 1600);
  await page.getByRole("button", { name: "chargeback (Kit)", exact: true }).click();
  await beat(page, 1600);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "smooth" }));
  await beat(page, 2600);

  const video = page.video();
  await page.close();
  fs.mkdirSync("docs/demo", { recursive: true });
  await video!.saveAs("docs/demo/demo-tour.webm");
});
