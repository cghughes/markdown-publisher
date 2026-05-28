import type { ExportOptions, OutputFormat } from "../shared/config.js";
import { loadMarkdownDocument } from "../render/markdown.js";
import { loadStylesheets } from "../render/stylesheets.js";
import type { ExportJob, MarkdownDocument, StylesheetSet } from "../render/document-model.js";
import { resolveOutputFile } from "../shared/paths.js";
import { exportPdf } from "./pdf.js";
import { exportWord } from "./word.js";

export interface ExportJobInput {
  inputFile?: string;
  document?: MarkdownDocument;
  stylesheets?: StylesheetSet;
  format: OutputFormat;
  output?: string;
  trigger: "cli" | "web";
  documentStyle?: string;
  diagramStyle?: string;
}

export interface CompletedExportJob extends ExportJob {
  status: "completed";
}

export async function runExportJob(input: ExportJobInput): Promise<CompletedExportJob> {
  const document = input.document ?? (await loadMarkdownDocument(requiredInputFile(input)));
  const stylesheets =
    input.stylesheets ??
    (await loadStylesheets({
      documentStylesheetPath: input.documentStyle,
      diagramStylesheetPath: input.diagramStyle
    }));
  const outputPath = await resolveOutputFile(document.sourcePath, input.output, extensionForFormat(input.format));

  if (input.format === "pdf") {
    await exportPdf({ document, stylesheets, outputPath });
  } else {
    await exportWord({ document, outputPath });
  }

  return {
    type: input.format,
    trigger: input.trigger,
    document,
    stylesheets,
    outputDirectory: outputPath,
    outputs: [outputPath],
    status: "completed"
  };
}

export function exportOptionsToJobInput(options: ExportOptions): ExportJobInput {
  return {
    inputFile: options.inputFile,
    format: options.format,
    output: options.output,
    trigger: options.trigger,
    documentStyle: options.documentStyle,
    diagramStyle: options.diagramStyle
  };
}

function extensionForFormat(format: OutputFormat): string {
  return format === "pdf" ? "pdf" : "docx";
}

function requiredInputFile(input: ExportJobInput): string {
  if (!input.inputFile) {
    throw new Error("Export job requires inputFile or document");
  }

  return input.inputFile;
}
