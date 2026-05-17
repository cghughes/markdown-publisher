import { mkdtemp, readFile, stat } from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import { test, expect } from "@playwright/test";

import { startPreviewSession } from "../../src/server/preview-session.js";

test("generates publish PNGs through the browser preview web route", async ({ page }) => {
  const outputDirectory = await mkdtemp(path.join(os.tmpdir(), "markdown-publisher-browser-publish-"));
  const session = await startPreviewSession("examples/sample.md", { port: 4833 });

  try {
    await page.goto(session.url);
    const result = await page.evaluate(async (output) => {
      const response = await fetch("/publish/diagrams", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ output })
      });
      return response.json();
    }, outputDirectory);

    expect(result.outputs).toHaveLength(2);
    for (const output of result.outputs) {
      await expectPng(output);
    }
  } finally {
    await session.close();
  }
});

async function expectPng(filePath: string): Promise<void> {
  const stats = await stat(filePath);
  expect(stats.size).toBeGreaterThan(0);
  const content = await readFile(filePath);
  expect([...content.subarray(0, 8)]).toEqual([137, 80, 78, 71, 13, 10, 26, 10]);
  expect(content.readUInt32BE(16)).toBeGreaterThanOrEqual(2400);
  expect(content.readUInt32BE(20)).toBeGreaterThanOrEqual(900);
}
