import { test, expect, type Page } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import { doSetup, expectNoBlockingA11y, grant, readPdf, tabTo } from "./helpers";

const PRINT_ROUTES = [
  "/print/playbook",
  "/print/caregiver-card",
  "/print/pass",
  "/print/ready-check",
  "/print/rehearsal",
] as const;
const DEMO = "DEMO · NOT CLINICALLY APPROVED";

async function resetDemo(page: Page) {
  await page.goto("/dev");
  await page.getByRole("button", { name: "Reset demo" }).click();
}

/** Journey a/b up to Core (and optionally Kit) being active: /fit -> gate -> /checkout -> /start. */
async function buy(page: Page, kit: boolean) {
  await resetDemo(page);
  await page.goto("/fit");
  await page.getByLabel("I have read the scope information above").check();
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByTestId("core-gate")).toBeVisible(); // /start needs Core
  await page.getByRole("link", { name: "Go to demo checkout" }).click();
  await expect(page).toHaveURL(/\/checkout$/);
  if (kit) await page.getByRole("checkbox", { name: /Tonight-Ready Bedtime Kit/ }).check();
  await page.getByRole("button", { name: "Simulate purchase" }).click();
  await expect(page).toHaveURL(/\/start$/);
  await expect(page.getByTestId("saved-banner")).toBeVisible();
}

/** setup -> /tonight -> /ready-check -> /rehearsal -> /handoff -> /phone-away -> reload -> /home. */
async function useCore(page: Page) {
  await doSetup(page);
  await page.getByRole("link", { name: "I know the plan" }).click();
  await expect(page).toHaveURL(/\/ready-check$/);
  await page.goto("/handoff"); // shared caregivers: "handoff viewed" is a ready-check item
  await page.goto("/ready-check");
  await page.getByRole("checkbox").check();
  await expect(page.getByTestId("ready-status")).toContainText("Ready for tonight");
  await page.getByRole("link", { name: "Continue to rehearsal" }).click();
  await expect(page).toHaveURL(/\/rehearsal$/);
  await page.getByRole("button", { name: "Next step" }).click();
  await page.getByRole("button", { name: "Rehearsal complete" }).click();
  await expect(page).toHaveURL(/\/handoff$/);
  await page.getByRole("link", { name: "I have the plan" }).click();
  await expect(page).toHaveURL(/\/phone-away$/);
  await page.reload();
  await expect(page.getByTestId("demo-banner")).toBeVisible();
  await page.goto("/");
  await expect(page).toHaveURL(/\/home$/);
  await expect(page.getByTestId("summary-anchor")).toHaveText("Bedtime story");
}

test("journey a: new buyer, Core only, from /fit to /home", async ({ page }) => {
  await buy(page, false);
  await useCore(page);
  await page.goto("/print/playbook");
  await expect(page.getByTestId("kit-note")).toBeVisible();
});

test("journey b: Core + Kit buyer, then all five print routes and their PDFs", async ({
  page,
}, info) => {
  await buy(page, true);
  await useCore(page);
  const outDir = info.outputPath("journey-pdf");
  fs.mkdirSync(outDir, { recursive: true });
  for (const p of PRINT_ROUTES) {
    await page.goto(p);
    await expect(page.getByTestId("print-sheet"), p).toBeVisible();
    if (info.project.name === "desktop") {
      const buf = await page.pdf({ format: "A4" });
      fs.writeFileSync(path.join(outDir, `${p.split("/").pop()}.pdf`), buf);
      const { text } = await readPdf(buf);
      expect(text, p).toContain(DEMO);
      expect(text, p).toContain("Bedtime story");
    }
  }
});

for (const [label, name] of [
  ["Out of scope", /Out of scope/],
  ["Unsure", /Unsure/],
] as const) {
  test(`journey c: "${label}" ends on /stop with no advice shown`, async ({ page }) => {
    await grant(page, "core");
    await page.goto("/safety");
    await page.getByLabel(name).check({ force: true });
    await page.getByRole("button", { name: /Continue to tonight/ }).click();
    await expect(page).toHaveURL(/\/stop$/);
    const main = await page.locator("main").innerText();
    expect(main).toContain("REQUIRES_QUALIFIED_REVIEW");
    expect(main).toContain("REQUIRES_CONTENT_APPROVAL · stop.escalation_message");
    expect(main).not.toMatch(/\b(consult|emergency|doctor|pediatric|should|recommend|try)\b/i);
    // the way on is the fit check, not the plan
    await expect(page.getByRole("link", { name: "Back to fit check" })).toBeVisible();
    await expect(page.getByRole("link", { name: /tonight|setup/i })).toHaveCount(0);
  });
}

test("journey d: reload mid-setup and mid-checkout both resume", async ({ page }) => {
  // mid-checkout
  await resetDemo(page);
  await page.goto("/checkout");
  await page.getByRole("checkbox", { name: /Tonight-Ready Bedtime Kit/ }).check();
  await page.getByLabel(/^Failed/).check({ force: true });
  await page.reload();
  await expect(page.getByRole("checkbox", { name: /Tonight-Ready Bedtime Kit/ })).toBeChecked();
  await expect(page.getByLabel(/^Failed/)).toBeChecked();
  await page.getByLabel(/^Success/).check({ force: true });
  await page.getByRole("button", { name: "Simulate purchase" }).click();
  await expect(page).toHaveURL(/\/start$/);
  // mid-setup
  await page.goto("/setup/anchor");
  await page.getByLabel(/Bath time/).check({ force: true });
  await page.getByRole("button", { name: "Use this routine anchor" }).click();
  await page.getByLabel(/Digital screen pass/).check({ force: true });
  await expect(page).toHaveURL(/\/setup\/pass$/);
  await page.reload();
  await page.goto("/start");
  await page.getByRole("link", { name: "Continue where you left off" }).click();
  await expect(page).toHaveURL(/\/setup\/pass$/);
  await page.goto("/setup/anchor");
  await expect(page.getByLabel(/Bath time/)).toBeChecked();
});

test("damaged saved data resets calmly with a notice; unknown route is calm", async ({ page }) => {
  await page.goto("/fit");
  await page.evaluate(() => localStorage.setItem("bsb-demo-v1", "{broken json"));
  await page.reload();
  await expect(page.getByTestId("recovery-notice")).toContainText("reset to a fresh start");
  await expect(page.getByTestId("demo-banner")).toBeVisible();
  await page.getByRole("button", { name: "Dismiss" }).click();
  await expect(page.getByTestId("recovery-notice")).toHaveCount(0);
  await page.goto("/no/such/page");
  await expect(page.getByTestId("not-found")).toBeVisible();
  await page.getByRole("link", { name: "Go to the start" }).click();
  await expect(page).toHaveURL(/\/start$/);
});

test("journey e: billing edge cases leave access as the config says", async ({ page }) => {
  await page.goto("/dev/events");
  const click = (n: string) => page.getByRole("button", { name: n, exact: true }).click();
  const ent = page.getByTestId("ev-entitlement");
  await expect(page.getByTestId("ev-policy")).toHaveText("UNDECIDED");

  await click("payment.failed");
  await click("checkout.cancelled");
  await expect(ent).toContainText("core=false kit=false");

  await click("checkout.completed (Core + Kit)");
  await expect(ent).toContainText("core=true kit=true");
  await expect(page.getByTestId("ev-cap")).toContainText("shadow count 1 (definition pending)");

  await click("Redeliver last event"); // duplicate
  await expect(page.locator('tr[data-result="duplicate"]')).toHaveCount(1);
  await expect(page.getByTestId("ev-cap")).toContainText("shadow count 1");

  await click("refund.core");
  await expect(page.getByTestId("ev-core-refund")).toHaveText("RECORDED_POLICY_PENDING");
  await expect(page.getByTestId("ev-kit-refund")).toHaveText("NONE");
  await click("refund.kit");
  await expect(page.getByTestId("ev-kit-refund")).toHaveText("RECORDED_POLICY_PENDING");
  await expect(ent).toContainText("core=true kit=true"); // policy undecided: nothing revoked

  await click("chargeback (Core)");
  await click("chargeback (Kit)");
  await expect(page.getByTestId("ev-core-chargeback")).toHaveText("RECORDED_POLICY_PENDING");
  await expect(page.getByTestId("ev-kit-chargeback")).toHaveText("RECORDED_POLICY_PENDING");
  await expect(ent).toContainText("core=true kit=true");
  await expect(page.getByTestId("ev-cap")).toContainText("shadow count 1");

  // survives a reload
  await page.reload();
  await expect(ent).toContainText("core=true kit=true");
  await expect(page.getByTestId("ev-kit-chargeback")).toHaveText("RECORDED_POLICY_PENDING");
});

test("journey f: checkout and setup steps with the keyboard only", async ({ page }) => {
  await resetDemo(page);
  await page.goto("/checkout");
  await tabTo(page, "Simulate purchase");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/start$/);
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

test("axe: every route (Core + Kit, complete plan) plus not-found has no serious/critical issues", async ({
  page,
}) => {
  test.setTimeout(180_000);
  const { ROUTES } = await import("../src/routes/routes");
  await buy(page, true);
  await doSetup(page);
  await page.goto("/dev/events");
  await page.getByRole("button", { name: "refund.kit" }).click(); // a populated log
  const paths = [...ROUTES.map((r) => r.path), "/no/such/page"];
  for (const p of paths) {
    await page.goto(p);
    await expect(page.getByTestId("demo-banner"), p).toBeVisible();
    await page.waitForLoadState("networkidle");
    await expectNoBlockingA11y(page, p);
  }
});
