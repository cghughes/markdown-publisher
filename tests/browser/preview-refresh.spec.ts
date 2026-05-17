import { mkdtemp, readFile, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import { test, expect } from "@playwright/test";

import { startPreviewSession } from "../../src/server/preview-session.js";

test("refreshes rendered preview after markdown file changes", async ({ page }) => {
  const directory = await mkdtemp(path.join(os.tmpdir(), "markdown-publisher-refresh-"));
  const sourcePath = path.join(directory, "sample.md");
  const original = await readFile("examples/sample.md", "utf8");
  await writeFile(sourcePath, original);

  const session = await startPreviewSession(sourcePath, { port: 4822 });

  try {
    await page.goto(session.url);
    await expect(page.getByText("Sample Markdown Publisher Document")).toBeVisible();
    await page.waitForFunction(() => window.__markdownPublisherReady === true);

    await writeFile(sourcePath, `${original}\n\nRefresh marker text.\n`);
    await expect(page.getByText("Refresh marker text.")).toBeVisible({ timeout: 3_000 });
  } finally {
    await session.close();
  }
});
