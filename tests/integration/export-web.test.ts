import { mkdtemp, readFile, stat } from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { startPreviewSession } from "../../src/server/preview-session.js";

describe("web export routes", () => {
  it("exports PDF and Word documents from the active preview session", async () => {
    const directory = await mkdtemp(path.join(os.tmpdir(), "markdown-publisher-export-web-"));
    const session = await startPreviewSession("examples/sample.md", { port: 4830 });

    try {
      const pdfPath = path.join(directory, "web.pdf");
      const wordPath = path.join(directory, "web.docx");

      const pdfResponse = await postExport(session.url, "/exports/pdf", pdfPath);
      const wordResponse = await postExport(session.url, "/exports/word", wordPath);

      expect(pdfResponse.outputs).toEqual([pdfPath]);
      expect(wordResponse.outputs).toEqual([wordPath]);
      await expectPdfWithImage(pdfPath);
      await expectFile(wordPath, "PK");
    } finally {
      await session.close();
    }
  }, 20_000);

  it("defaults web exports to ./export/<markdown filename>/", async () => {
    const defaultDirectory = path.join(process.cwd(), "export/sample");
    await import("node:fs/promises").then(({ rm }) => rm(defaultDirectory, { recursive: true, force: true }));
    const session = await startPreviewSession("examples/sample.md", { port: 4834 });

    try {
      const response = await fetch(`${session.url}/exports/pdf`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({})
      });
      expect(response.ok).toBe(true);
      const payload = await response.json();
      expect(payload.outputs).toEqual([path.join(defaultDirectory, "sample.pdf")]);
      await expectPdfWithImage(path.join(defaultDirectory, "sample.pdf"));
    } finally {
      await session.close();
    }
  }, 20_000);
});

async function postExport(baseUrl: string, endpoint: string, output: string): Promise<{ outputs: string[] }> {
  const response = await fetch(`${baseUrl}${endpoint}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ output })
  });

  expect(response.ok).toBe(true);
  return response.json();
}

async function expectFile(filePath: string, signature: string): Promise<void> {
  const stats = await stat(filePath);
  expect(stats.size).toBeGreaterThan(0);
  const content = await readFile(filePath, "utf8");
  expect(content.slice(0, signature.length)).toBe(signature);
}

async function expectPdfWithImage(filePath: string): Promise<void> {
  const stats = await stat(filePath);
  expect(stats.size).toBeGreaterThan(0);
  const content = await readFile(filePath);
  expect(content.subarray(0, 4).toString("utf8")).toBe("%PDF");
  expect(content.toString("latin1")).toMatch(/\/Subtype\s*\/Image/);
}
