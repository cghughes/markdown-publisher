import { mkdtemp, readFile, stat } from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { runExportJob } from "../../src/export/export-job.js";

describe("Word export", () => {
  it("creates a non-empty docx file from the parsed document model", async () => {
    const directory = await mkdtemp(path.join(os.tmpdir(), "markdown-publisher-word-"));
    const output = path.join(directory, "sample.docx");

    const job = await runExportJob({
      inputFile: "examples/sample.md",
      format: "word",
      output,
      trigger: "cli"
    });

    expect(job.outputs).toEqual([output]);
    const stats = await stat(output);
    expect(stats.size).toBeGreaterThan(0);
    const content = await readFile(output, "utf8");
    expect(content.slice(0, 2)).toBe("PK");
  });
});
