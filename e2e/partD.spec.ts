import { test, expect } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import { doSetup, expectNoBlockingA11y, grant, loadFixture, readPdf } from "./helpers";

const PRINT_ROUTES = [
  "/print/playbook",
  "/print/caregiver-card",
  "/print/pass",
  "/print/ready-check",
  "/print/rehearsal",
] as const;
const DEMO = "DEMO · NOT CLINICALLY APPROVED";
const ANCHOR = "Bedtime story"; // doSetup picks the story anchor

async function setUpPlan(page: import("@playwright/test").Page) {
  await loadFixture(page);
  await doSetup(page);
}

async function coreRoutes() {
  const { ROUTES } = await import("../src/routes/routes");
  return ROUTES.filter((r) => !r.devOnly && r.access !== "open" && r.path !== "/start").map(
    (r) => r.path,
  );
}

test("Core-only user reaches every Core route and sees the Kit note on /print/*", async ({
  page,
}) => {
  await setUpPlan(page);
  await grant(page, "core");
  for (const p of await coreRoutes()) {
    await page.goto(p);
    await expect(page.getByTestId("core-gate"), p).toHaveCount(0);
    await expect(page.getByRole("heading", { level: 1 }), p).toBeVisible();
    await expect(page.getByTestId("demo-banner"), p).toBeVisible();
  }
  for (const p of PRINT_ROUTES) {
    await page.goto(p);
    await expect(page.getByTestId("kit-note"), p).toContainText(
      "The print-ready version is part of the optional Tonight-Ready Kit. Everything you need is already on the Core screens.",
    );
    await expect(page.getByTestId("print-sheet"), p).toHaveCount(0);
    await expect(page.getByTestId("kit-note").getByRole("link")).toBeVisible();
  }
});

test("Core screens are identical whether or not the Kit is granted", async ({ page }) => {
  test.setTimeout(120_000);
  await setUpPlan(page);
  const snap = async (p: string) => {
    await page.goto(p);
    await page.waitForLoadState("networkidle");
    return page.evaluate(() =>
      document.querySelector("#root")!.innerHTML.replace(/:r[0-9a-z]+:/g, ":r:"),
    );
  };
  const paths = await coreRoutes();
  await grant(page, "core");
  // Warm-up walk: visiting /handoff legitimately records "handoff viewed". After this the state is stable.
  for (const p of paths) await snap(p);
  const without: Record<string, string> = {};
  for (const p of paths) without[p] = await snap(p);
  await grant(page, "core+kit");
  for (const p of paths) expect(await snap(p), p).toBe(without[p]);
});

test("Print version links lead to the matching print route", async ({ page }) => {
  await setUpPlan(page);
  await grant(page, "core+kit");
  const pairs: [string, string][] = [
    ["/tonight", "/print/playbook"],
    ["/handoff", "/print/caregiver-card"],
    ["/ready-check", "/print/ready-check"],
    ["/rehearsal", "/print/rehearsal"],
    ["/setup/pass", "/print/pass"], // doSetup selected the printed format
  ];
  for (const [from, to] of pairs) {
    await page.goto(from);
    await page.getByRole("link", { name: "Print version" }).click();
    await expect(page).toHaveURL(new RegExp(`${to}$`));
    await expect(page.getByTestId("print-sheet")).toBeVisible();
  }
});

test("incomplete plan: print route lists missing steps instead of a half-empty page", async ({
  page,
}) => {
  await page.goto("/dev");
  await page.getByRole("button", { name: "Reset demo" }).click();
  await grant(page, "core+kit");
  await page.goto("/print/playbook");
  await expect(page.getByTestId("print-incomplete")).toBeVisible();
  await expect(page.getByTestId("print-sheet")).toHaveCount(0);
  await page.getByRole("link", { name: "Routine anchor" }).click();
  await expect(page).toHaveURL(/\/setup\/anchor$/);
});

test("axe: every /print route, Kit note and printable", async ({ page }) => {
  await setUpPlan(page);
  await grant(page, "core");
  for (const p of PRINT_ROUTES) {
    await page.goto(p);
    await page.waitForLoadState("networkidle");
    await expectNoBlockingA11y(page, `${p} (kit note)`);
  }
  await grant(page, "core+kit");
  for (const p of PRINT_ROUTES) {
    await page.goto(p);
    await expect(page.getByTestId("print-sheet")).toBeVisible();
    await page.waitForLoadState("networkidle");
    await expectNoBlockingA11y(page, p);
  }
});

test("print media hides the app chrome and the button, and prints the demo label", async ({
  page,
}) => {
  await setUpPlan(page);
  await grant(page, "core+kit");
  await page.goto("/print/playbook");
  await page.emulateMedia({ media: "print" });
  await expect(page.getByRole("button", { name: "Print / Save as PDF" })).toBeHidden();
  await expect(page.getByTestId("demo-banner")).toBeHidden();
  await expect(page.getByTestId("print-footer")).toContainText(DEMO);
  await expect(page.getByTestId("print-footer")).toBeVisible(); // the sheet's own footer
});

test("PDF of each printable: non-empty, demo label, routine anchor, version, date", async ({
  page,
}, info) => {
  test.skip(info.project.name !== "desktop", "PDF generation runs in the desktop Chromium project");
  await setUpPlan(page);
  await grant(page, "core+kit");
  const outDir = process.env.SAMPLES ? "docs/samples" : info.outputPath("pdf");
  fs.mkdirSync(outDir, { recursive: true });
  const today = new Date().toISOString().slice(0, 10);
  for (const p of PRINT_ROUTES) {
    await page.goto(p);
    await expect(page.getByTestId("print-sheet")).toBeVisible();
    const buf = await page.pdf({ format: "Letter", printBackground: true });
    fs.writeFileSync(path.join(outDir, `${p.split("/").pop()}.pdf`), buf);
    expect(buf.length, p).toBeGreaterThan(2000);
    const { text, pages } = await readPdf(buf);
    expect(text, p).toContain(DEMO);
    expect(text, p).toContain(ANCHOR);
    expect(text, p).toContain("Bedtime Stays Bedtime");
    expect(text, p).toContain("UNAPPROVED_PLACEHOLDERS_v0");
    expect(text, p).toContain(today);
    expect(text, p).toContain("REQUIRES_CONTENT_APPROVAL");
    expect(text, p).not.toContain("Print / Save as PDF"); // button is not printed
    expect(pages, p).toBeGreaterThanOrEqual(1);
  }
});

test("pass sheet is one page with four cards on both A4 and Letter", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop", "PDF generation runs in the desktop Chromium project");
  await setUpPlan(page);
  await grant(page, "core+kit");
  await page.goto("/print/pass");
  await expect(page.getByTestId("pass-card")).toHaveCount(4);
  for (const format of ["A4", "Letter"] as const) {
    const { pages } = await readPdf(await page.pdf({ format }));
    expect(pages, format).toBe(1);
  }
});

test("save mobile screenshots of the print routes (opt-in: SAMPLES=1)", async ({ page }, info) => {
  test.skip(!process.env.SAMPLES, "set SAMPLES=1 to regenerate docs/screenshots/phase4");
  test.skip(info.project.name !== "mobile");
  const out = "docs/screenshots/phase4";
  fs.mkdirSync(out, { recursive: true });
  await setUpPlan(page);
  await grant(page, "core+kit");
  let i = 0;
  for (const p of PRINT_ROUTES) {
    i++;
    await page.goto(p);
    await expect(page.getByTestId("print-sheet")).toBeVisible();
    await page.waitForTimeout(300);
    await page.screenshot({
      path: path.join(out, `${String(i).padStart(2, "0")}_${p.split("/").pop()}__mobile.png`),
      fullPage: true,
    });
  }
  await grant(page, "core");
  await page.goto("/print/playbook");
  await page.screenshot({ path: path.join(out, "06_kit-note__mobile.png"), fullPage: true });
});
