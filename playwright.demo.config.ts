import { defineConfig } from "@playwright/test";

/** Opt-in demo tour: `npm run demo:record` writes docs/demo/demo-tour.webm (silent, mobile viewport). */
export default defineConfig({
  testDir: "./demo",
  reporter: [["list"]],
  workers: 1,
  timeout: 600_000,
  use: {
    baseURL: "http://localhost:4173",
    viewport: { width: 375, height: 812 },
    isMobile: true,
    hasTouch: true,
    video: { mode: "on", size: { width: 375, height: 812 } },
  },
  webServer: {
    command: "npx vite build --mode e2e --outDir dist-e2e && npx vite preview --outDir dist-e2e",
    url: "http://localhost:4173",
    reuseExistingServer: true,
    timeout: 180_000,
  },
});
