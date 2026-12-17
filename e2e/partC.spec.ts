import { test, expect } from "@playwright/test";
import { doSetup, expectNoBlockingA11y, loadFixture } from "./helpers";

test("review path: every branch is slot-backed and the safety option stops", async ({ page }) => {
  await loadFixture(page);
  await doSetup(page);

  await page.goto("/review");
  await page.getByLabel(/Safety \/ applicability/).check({ force: true });
  await page.getByRole("button", { name: "Continue with selected issue" }).click();
  await expect(page).toHaveURL(/\/stop$/);

  await page.goto("/review");
  await page.getByLabel(/Execution \/ practical/).check({ force: true });
  await page.getByRole("button", { name: "Continue with selected issue" }).click();
  await expect(page).toHaveURL(/\/review\/execution$/);
  await page.getByLabel(/misplaced or unavailable/).check();
  await page.getByRole("button", { name: "Show guidance" }).click();
  await expect(page.getByTestId("review-guidance")).toContainText(
    "REQUIRES_CONTENT_APPROVAL · review_execution.guidance",
  );
  await expectNoBlockingA11y(page, "review execution");

  await page.goto("/review/late");
  await expect(page.getByTestId("review-guidance")).toContainText("review_late.guidance");
});

test("/review/change shows the real last change, plan stays saved", async ({ page }) => {
  await loadFixture(page);
  await doSetup(page);
  await page.goto("/setup/pass?from=edit");
  await page.getByLabel(/Digital screen pass/).check({ force: true });
  await page.getByRole("button", { name: "Save changes" }).click();
  await page.goto("/review/change");
  await expect(page.getByTestId("change-previous")).toHaveText("Printed template pass");
  await expect(page.getByTestId("change-updated")).toHaveText("Digital screen pass");
  await expect(page.getByTestId("summary-anchor")).toHaveText("Bedtime story");
  await page.reload();
  await expect(page.getByTestId("change-updated")).toHaveText("Digital screen pass");
});
