import { mkdtemp, readFile, stat } from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { startPreviewSession } from "../../src/server/preview-session.js";

describe("web publish route", () => {
  it("generates Mermaid PNGs from the active preview session", async () => {
    const outputDirectory = await mkdtemp(path.join(os.tmpdir(), "markdown-publisher-publish-web-"));
    const session = await startPreviewSession("examples/sample.md", { port: 4832 });

    try {
      const response = await fetch(`${session.url}/publish/diagrams`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ output: outputDirectory })
      });
      expect(response.ok).toBe(true);
      const payload = await response.json();

      expect(payload.outputs).toHaveLength(2);
      for (const output of payload.outputs) {
        await expectPng(output);
      }
    } finally {
      await session.close();
    }
  }, 20_000);
});

async function expectPng(filePath: string): Promise<void> {
  const stats = await stat(filePath);
  expect(stats.size).toBeGreaterThan(0);
  const content = await readFile(filePath);
  expect([...content.subarray(0, 8)]).toEqual([137, 80, 78, 71, 13, 10, 26, 10]);
  expect(content.readUInt32BE(16)).toBeGreaterThanOrEqual(2400);
  expect(content.readUInt32BE(20)).toBeGreaterThanOrEqual(900);
}
