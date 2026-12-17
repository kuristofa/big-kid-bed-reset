import { expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

/** Loads the synthetic demo fixture (core entitlement) through the reviewer tools. */
export async function loadFixture(page: Page) {
  await page.goto("/dev");
  await page.getByRole("button", { name: "Load demo fixture" }).click();
  await expect(page.getByTestId("dev-entitlement")).toContainText("core=true");
}

export async function expectNoBlockingA11y(page: Page, label = "") {
  const results = await new AxeBuilder({ page }).analyze();
  const blocking = results.violations.filter(
    (v) => v.impact === "serious" || v.impact === "critical",
  );
  expect(blocking, `${label}\n${JSON.stringify(blocking, null, 2)}`).toEqual([]);
}

/** Tab forward until the focused element's accessible text contains `text`. */
export async function tabTo(page: Page, text: string, max = 60) {
  for (let i = 0; i < max; i++) {
    await page.keyboard.press("Tab");
    const t = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement | null;
      if (!el || el === document.body || el === document.documentElement) return "";
      const label = el.closest("label")?.textContent ?? "";
      return `${el.getAttribute("aria-label") ?? ""} ${label} ${el.textContent ?? ""}`.replace(
        /\s+/g,
        " ",
      );
    });
    if (t.includes(text)) return;
  }
  throw new Error(`Could not reach "${text}" by keyboard`);
}

/** Walks /fit -> /tonight through the real UI (fixture must already be loaded). */
export async function doSetup(page: Page, opts: { caregivers?: RegExp } = {}) {
  await page.goto("/fit");
  await page.getByLabel("I have read the scope information above").check();
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByRole("link", { name: "Build tonight's plan" }).click();
  await page.getByLabel("In scope").check({ force: true });
  await page.getByRole("button", { name: /Continue to tonight/ }).click();
  await page.getByLabel(/Bedtime story/).check({ force: true });
  await page.getByRole("button", { name: "Use this routine anchor" }).click();
  await page.getByLabel(/Printed template pass/).check({ force: true });
  await page.getByRole("button", { name: "Use this format" }).click();
  await page.getByLabel(opts.caregivers ?? /Another person handles/).check({ force: true });
  await page.getByRole("button", { name: "Save and continue" }).click();
  await page.getByLabel(/Option B/).check({ force: true });
  await page.getByRole("button", { name: "Use this" }).click();
  await expect(page).toHaveURL(/\/tonight$/);
}

/** Demo entitlement through the reviewer tools (no checkout exists before Phase 5). */
export async function grant(page: Page, which: "core" | "core+kit" | "none") {
  await page.goto("/dev");
  const name =
    which === "core"
      ? "Grant Core (demo)"
      : which === "core+kit"
        ? "Grant Core + Kit (demo)"
        : "Revoke all (demo)";
  await page.getByRole("button", { name }).click();
  const expected =
    which === "core"
      ? "core=true kit=false"
      : which === "core+kit"
        ? "core=true kit=true"
        : "core=false kit=false";
  await expect(page.getByTestId("dev-entitlement")).toContainText(expected);
}

/** Text and page count of a PDF buffer (pdfjs-dist, dev dependency only). */
export async function readPdf(buf: Buffer): Promise<{ text: string; pages: number }> {
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  const doc = await pdfjs.getDocument({ data: new Uint8Array(buf) }).promise;
  let text = "";
  for (let n = 1; n <= doc.numPages; n++) {
    const page = await doc.getPage(n);
    const content = await page.getTextContent();
    text += content.items.map((i) => ("str" in i ? i.str : "")).join(" ") + "\n";
  }
  return { text: text.replace(/\s+/g, " "), pages: doc.numPages };
}
