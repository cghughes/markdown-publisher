import { spawn } from "node:child_process";
import { readFile, readdir, rm, stat } from "node:fs/promises";
import path from "node:path";

import { describe, expect, it } from "vitest";

const projectRoot = process.cwd();

describe("publish CLI", () => {
  it("generates one PNG per Mermaid diagram", async () => {
    const outputDirectory = path.join(projectRoot, "export/sample");
    const samplePath = path.join(projectRoot, "examples/sample.md");

    await rm(outputDirectory, { recursive: true, force: true });

    const result = await runCli(["publish", samplePath]);

    expect(result.output).toContain("Generated 2 diagram PNG file(s)");
    expect(result.output).toContain(outputDirectory);
    const files = (await readdir(outputDirectory)).filter((file) => file.endsWith(".png"));
    expect(files).toHaveLength(2);

    for (const file of files) {
      await expectPng(path.join(outputDirectory, file));
    }
  }, 20_000);
});

async function runCli(args: string[]): Promise<{ code: number | null; output: string }> {
  return new Promise((resolve) => {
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
}

async function expectPng(filePath: string): Promise<void> {
  const stats = await stat(filePath);
  expect(stats.size).toBeGreaterThan(0);
  const content = await readFile(filePath);
  expect([...content.subarray(0, 8)]).toEqual([137, 80, 78, 71, 13, 10, 26, 10]);
  expect(content.readUInt32BE(16)).toBeGreaterThanOrEqual(2400);
  expect(content.readUInt32BE(20)).toBeGreaterThanOrEqual(900);
}
