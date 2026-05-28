import { spawn, type ChildProcessWithoutNullStreams } from "node:child_process";
import { createServer } from "node:net";
import path from "node:path";

import { afterEach, describe, expect, it } from "vitest";

const projectRoot = process.cwd();
let child: ChildProcessWithoutNullStreams | undefined;

afterEach(async () => {
  if (child && !child.killed) {
    child.kill("SIGTERM");
    await new Promise((resolve) => child?.once("exit", resolve));
  }
  child = undefined;
});

describe("preview stylesheet CLI options", () => {
  it("loads document and diagram stylesheets through preview command options", async () => {
    const port = await getFreePort();
    const samplePath = path.join(projectRoot, "examples/sample.md");
    const documentStyle = path.join(projectRoot, "examples/document.css");
    const diagramStyle = path.join(projectRoot, "examples/diagram.css");

    child = spawn(
      process.execPath,
      [
        "node_modules/tsx/dist/cli.mjs",
        "src/cli/index.ts",
        "preview",
        samplePath,
        "--document-style",
        documentStyle,
        "--diagram-style",
        diagramStyle,
        "--port",
        String(port)
      ],
      {
        cwd: projectRoot,
        env: {
          ...process.env,
          PATH: `/usr/local/opt/node/bin:${process.env.PATH ?? ""}`
        }
      }
    );

    await waitForOutput(child, "Preview available at");

    const response = await fetch(`http://127.0.0.1:${port}/document`);
    const payload = await response.json();

    expect(payload.stylesheets.documentCss).toContain("font-family");
    expect(payload.stylesheets.diagramCss).toContain(".mermaid");
  }, 10_000);
});

function waitForOutput(process: ChildProcessWithoutNullStreams, text: string): Promise<string> {
  return new Promise((resolve, reject) => {
    let output = "";
    const timeout = setTimeout(() => reject(new Error(`Timed out waiting for ${text}`)), 5_000);

    process.stdout.on("data", (chunk: Buffer) => {
      output += chunk.toString();
      if (output.includes(text)) {
        clearTimeout(timeout);
        resolve(output);
      }
    });

    process.stderr.on("data", (chunk: Buffer) => {
      output += chunk.toString();
    });

    process.once("exit", (code) => {
      clearTimeout(timeout);
      reject(new Error(`Preview process exited early with code ${code}: ${output}`));
    });
  });
}

function getFreePort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const server = createServer();
    server.listen(0, "127.0.0.1", () => {
      const address = server.address();
      if (!address || typeof address === "string") {
        reject(new Error("Could not allocate port"));
        return;
      }

      server.close(() => resolve(address.port));
    });
  });
}
