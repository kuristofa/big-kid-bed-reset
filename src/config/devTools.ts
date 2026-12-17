/**
 * Reviewer tools (/dev). Shown in `npm run dev`. The e2e build (`vite build --mode e2e`, see
 * .env.e2e) also enables them so Playwright can load the demo fixture. Never set in a normal build.
 */
export const DEV_TOOLS_ENABLED: boolean =
  import.meta.env.DEV || import.meta.env.VITE_DEV_TOOLS === "true";
