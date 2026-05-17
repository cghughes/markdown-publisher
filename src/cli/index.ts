#!/usr/bin/env node
import { Command } from "commander";

import { registerExportCommand } from "./commands/export.js";
import { registerPreviewCommand } from "./commands/preview.js";
import { registerPublishCommand } from "./commands/publish.js";
import { formatError } from "../shared/errors.js";

export function createCli(): Command {
  const program = new Command();

  program
    .name("mp")
    .description("Preview and publish markdown files with embedded Mermaid diagrams.")
    .version("0.1.0")
    .addHelpText(
      "after",
      `

Examples:
  $ mp --preview ./article.md
  $ mp --preview ./article.md --port 4821
  $ mp --preview ./article.md --document-style ./document.css --diagram-style ./diagram.css
`
    );

  program.configureOutput({
    writeErr: (message) => process.stderr.write(message)
  });

  registerPreviewCommand(program);
  registerExportCommand(program);
  registerPublishCommand(program);

  return program;
}

export async function runCli(argv = process.argv): Promise<void> {
  const program = createCli();

  try {
    await program.parseAsync(normalizePreviewOption(argv));
  } catch (error) {
    process.stderr.write(`${formatError(error)}\n`);
    process.exitCode = 1;
  }
}

export function normalizePreviewOption(argv: string[]): string[] {
  const previewIndex = argv.indexOf("--preview");

  if (previewIndex === -1) {
    return argv;
  }

  const inputFile = argv[previewIndex + 1];
  if (!inputFile || inputFile.startsWith("--")) {
    return argv;
  }

  const normalized = [...argv.slice(0, previewIndex), ...argv.slice(previewIndex + 2)];
  normalized.splice(2, 0, "preview", inputFile);
  return normalized;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  await runCli();
}
