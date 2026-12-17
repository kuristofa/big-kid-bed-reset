import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("/start shows the demo banner and has no serious/critical a11y violations", async ({
  page,
}) => {
  await page.goto("/start");
  await expect(page.getByTestId("demo-banner")).toBeVisible();
  await expect(page.getByTestId("demo-banner")).toHaveText("DEMO · NOT CLINICALLY APPROVED");

  const results = await new AxeBuilder({ page }).analyze();
  const blocking = results.violations.filter(
    (v) => v.impact === "serious" || v.impact === "critical",
  );
  expect(blocking, JSON.stringify(blocking, null, 2)).toEqual([]);
});
