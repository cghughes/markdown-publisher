import { mkdtemp, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { runPublishJob } from "../../src/export/publish-job.js";

describe("publish empty document", () => {
  it("returns zero outputs when no Mermaid diagrams are present", async () => {
    const directory = await mkdtemp(path.join(os.tmpdir(), "markdown-publisher-empty-"));
    const inputFile = path.join(directory, "plain.md");
    const outputDirectory = path.join(directory, "out");
    await writeFile(inputFile, "# Plain\n\nNo diagrams here.");

    const job = await runPublishJob({
      inputFile,
      output: outputDirectory,
      trigger: "cli"
    });

    expect(job.outputs).toEqual([]);
  });
});
