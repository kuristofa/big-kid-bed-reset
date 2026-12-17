import { test } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import { doSetup, loadFixture } from "./helpers";

/**
 * Writes a mobile screenshot of every route .
 * Opt-in:  SCREENSHOTS=1 npx playwright test screenshots --project=mobile
 */
test.skip(!process.env.SCREENSHOTS, "set SCREENSHOTS=1 to regenerate docs/screenshots/phase3");

const OUT = "docs/screenshots/phase3";

test("screenshot every route (mobile)", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile");
  const { ROUTES } = await import("../src/routes/routes");
  fs.mkdirSync(OUT, { recursive: true });
  // /start redirects once setup is complete, so capture it first with Core granted and no plan yet.
  await page.goto("/dev");
  await page.getByRole("button", { name: "Reset demo" }).click();
  await page.getByRole("button", { name: "Grant Core (demo)" }).click();
  await page.goto("/start");
  await page.waitForTimeout(300);
  await page.screenshot({
    path: path.join(OUT, "02_start__impl.png"),
    fullPage: true,
  });
  await loadFixture(page);
  await doSetup(page);
  // give the review/change screen a real change to show
  await page.goto("/setup/pass?from=edit");
  await page.getByLabel(/Digital screen pass/).check({ force: true });
  await page.getByRole("button", { name: "Save changes" }).click();

  let i = 0;
  for (const r of ROUTES.filter((x) => !x.devOnly)) {
    i++;
    // /start is captured above; print routes: docs/screenshots/phase4, /checkout: phase5.
    if (r.path.startsWith("/print/") || r.path === "/checkout") continue;
    const slug = `${String(i).padStart(2, "0")}_${r.path.replace(/^\//, "").replace(/\//g, "-")}`;
    if (r.path !== "/start") {
      await page.goto(r.path);
      await page.waitForTimeout(300);
      await page.screenshot({ path: path.join(OUT, `${slug}__impl.png`), fullPage: true });
    }
  }
});
