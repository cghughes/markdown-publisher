import type { Command } from "commander";

import type { OutputFormat } from "../../shared/config.js";
import { formatError } from "../../shared/errors.js";
import { runExportJob } from "../../export/export-job.js";

interface ExportCommandOptions {
  format: OutputFormat;
  output?: string;
  documentStyle?: string;
  diagramStyle?: string;
}

export function registerExportCommand(program: Command): void {
  program
    .command("export")
    .argument("<input-file>", "Markdown file to export")
    .requiredOption("--format <format>", "Export format: pdf or word")
    .option("--output <path>", "Output file path")
    .option("--document-style <path>", "Stylesheet for markdown document content")
    .option("--diagram-style <path>", "Stylesheet for Mermaid diagrams")
    .action(async (inputFile: string, options: ExportCommandOptions) => {
      try {
        assertFormat(options.format);
        const job = await runExportJob({
          inputFile,
          format: options.format,
          output: options.output,
          trigger: "cli",
          documentStyle: options.documentStyle,
          diagramStyle: options.diagramStyle
        });
        process.stdout.write(`Exported ${options.format} to ${job.outputs[0]}\n`);
      } catch (error) {
        process.stderr.write(`${formatError(error)}\n`);
        process.exitCode = 1;
      }
    });
}

function assertFormat(format: string): asserts format is OutputFormat {
  if (format !== "pdf" && format !== "word") {
    throw new Error(`Unsupported export format: ${format}`);
  }
}
