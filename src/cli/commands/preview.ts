import type { Command } from "commander";

import { DEFAULT_HOST, DEFAULT_PORT } from "../../shared/config.js";
import { formatError } from "../../shared/errors.js";
import { startPreviewSession } from "../../server/preview-session.js";

interface PreviewCommandOptions {
  documentStyle?: string;
  diagramStyle?: string;
  host?: string;
  port?: string;
}

export function registerPreviewCommand(program: Command): void {
  program
    .command("preview")
    .argument("<input-file>", "Markdown file to preview")
    .option("--document-style <path>", "Stylesheet for markdown document content")
    .option("--diagram-style <path>", "Stylesheet for Mermaid diagrams")
    .option("--host <host>", "Local host to bind", DEFAULT_HOST)
    .option("--port <number>", "Local port to bind", String(DEFAULT_PORT))
    .action(async (inputFile: string, options: PreviewCommandOptions) => {
      const port = Number.parseInt(options.port ?? String(DEFAULT_PORT), 10);

      try {
        const session = await startPreviewSession(inputFile, {
          host: options.host ?? DEFAULT_HOST,
          port,
          documentStyle: options.documentStyle,
          diagramStyle: options.diagramStyle
        });

        process.stdout.write(`Preview available at ${session.url}\n`);
        process.stdout.write("Press Ctrl+C to stop preview.\n");

        const shutdown = async () => {
          await session.close();
          process.exit(0);
        };

        process.once("SIGINT", shutdown);
        process.once("SIGTERM", shutdown);
      } catch (error) {
        process.stderr.write(`${formatError(error)}\n`);
        process.exitCode = 1;
      }
    });
}
