import { spawn } from "node:child_process";
import { mkdtemp, readFile, rm, stat } from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import { describe, expect, it } from "vitest";

const projectRoot = process.cwd();

describe("export CLI", () => {
  it("exports PDF and Word documents", async () => {
    const samplePath = path.join(projectRoot, "examples/sample.md");
    const pdfPath = path.join(projectRoot, "export/sample/sample.pdf");
    const wordPath = path.join(projectRoot, "export/sample/sample.docx");

    await rm(path.join(projectRoot, "export/sample"), { recursive: true, force: true });

    await runCli(["export", samplePath, "--format", "pdf"]);
    await runCli(["export", samplePath, "--format", "word"]);

    await expectPdfWithImage(pdfPath);
    await expectFile(wordPath, "PK");
  }, 20_000);

  it("still supports explicit output file overrides", async () => {
    const directory = await mkdtemp(path.join(os.tmpdir(), "markdown-publisher-export-cli-"));
    const pdfPath = path.join(directory, "custom.pdf");
    const samplePath = path.join(projectRoot, "examples/sample.md");

    await runCli(["export", samplePath, "--format", "pdf", "--output", pdfPath]);

    await expectPdfWithImage(pdfPath);
  }, 20_000);
});

async function runCli(args: string[]): Promise<void> {
  const result = await new Promise<{ code: number | null; output: string }>((resolve) => {
    const child = spawn(process.execPath, ["node_modules/tsx/dist/cli.mjs", "src/cli/index.ts", ...args], {
      cwd: projectRoot,
      env: {
        ...process.env,
        PATH: `/usr/local/opt/node/bin:${process.env.PATH ?? ""}`
      }
    });
    let output = "";
    child.stdout.on("data", (chunk: Buffer) => {
      output += chunk.toString();
    });
    child.stderr.on("data", (chunk: Buffer) => {
      output += chunk.toString();
    });
    child.once("exit", (code) => resolve({ code, output }));
  });

  expect(result.output).toContain("Exported");
  expect(result.code).toBe(0);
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
