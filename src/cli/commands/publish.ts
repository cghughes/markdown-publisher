import type { Command } from "commander";

import { runPublishJob } from "../../export/publish-job.js";
import { formatError } from "../../shared/errors.js";

interface PublishCommandOptions {
  output?: string;
  diagramStyle?: string;
}

export function registerPublishCommand(program: Command): void {
  program
    .command("publish")
    .argument("<input-file>", "Markdown file containing Mermaid diagrams")
    .option("--output <directory>", "Output directory for PNG files")
    .option("--diagram-style <path>", "Stylesheet for Mermaid diagrams")
    .action(async (inputFile: string, options: PublishCommandOptions) => {
      try {
        const job = await runPublishJob({
          inputFile,
          output: options.output,
          diagramStyle: options.diagramStyle,
          trigger: "cli"
        });
        process.stdout.write(`Generated ${job.outputs.length} diagram PNG file(s) in ${job.outputDirectory}\n`);
        for (const output of job.outputs) {
          process.stdout.write(`${output}\n`);
        }
      } catch (error) {
        process.stderr.write(`${formatError(error)}\n`);
        process.exitCode = 1;
      }
    });
}
