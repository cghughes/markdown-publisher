#!/usr/bin/env node
import { Command } from "commander";

import { registerPreviewCommand } from "./commands/preview.js";
import { formatError } from "../shared/errors.js";

export function createCli(): Command {
  const program = new Command();

  program
    .name("markdown-publisher")
    .description("Preview and publish markdown files with embedded Mermaid diagrams.")
    .version("0.1.0");

  program.configureOutput({
    writeErr: (message) => process.stderr.write(message)
  });

  registerPreviewCommand(program);

  return program;
}

export async function runCli(argv = process.argv): Promise<void> {
  const program = createCli();

  try {
    await program.parseAsync(argv);
  } catch (error) {
    process.stderr.write(`${formatError(error)}\n`);
    process.exitCode = 1;
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  await runCli();
}
