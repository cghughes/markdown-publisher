import { test, expect } from "@playwright/test";

import { startPreviewSession } from "../../src/server/preview-session.js";

test("renders markdown and Mermaid preview content", async ({ page }) => {
  const session = await startPreviewSession("examples/sample.md", { port: 4821 });

  try {
    await page.goto(session.url);
    await expect(page.getByRole("heading", { name: "Sample Markdown Publisher Document" })).toBeVisible();
    await expect(page.locator(".mermaid").first()).toBeVisible();
  } finally {
    await session.close();
  }
});
