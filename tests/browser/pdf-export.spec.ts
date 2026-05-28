import { mkdtemp, readFile, stat } from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import { test, expect } from "@playwright/test";

import { startPreviewSession } from "../../src/server/preview-session.js";

test("exports a PDF through the browser preview web route", async ({ page }) => {
  const directory = await mkdtemp(path.join(os.tmpdir(), "markdown-publisher-browser-pdf-"));
  const output = path.join(directory, "browser.pdf");
  const session = await startPreviewSession("examples/sample.md", { port: 4831 });

  try {
    await page.goto(session.url);
    const result = await page.evaluate(async (outputPath) => {
      const response = await fetch("/exports/pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ output: outputPath })
      });
      return response.json();
    }, output);

    expect(result.outputs).toEqual([output]);
    const stats = await stat(output);
    expect(stats.size).toBeGreaterThan(0);
    const content = await readFile(output);
    expect(content.subarray(0, 4).toString("utf8")).toBe("%PDF");
    expect(content.toString("latin1")).toMatch(/\/Subtype\s*\/Image/);
  } finally {
    await session.close();
  }
});
