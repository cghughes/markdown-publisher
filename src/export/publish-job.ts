import type { MarkdownDocument, StylesheetSet } from "../render/document-model.js";
import { loadMarkdownDocument } from "../render/markdown.js";
import { loadStylesheets } from "../render/stylesheets.js";
import { resolvePublishDirectory } from "../shared/paths.js";
import { exportMermaidPngs } from "./publish-png.js";

export interface PublishJobInput {
  inputFile?: string;
  document?: MarkdownDocument;
  stylesheets?: StylesheetSet;
  output?: string;
  diagramStyle?: string;
  trigger: "cli" | "web";
}

export interface CompletedPublishJob {
  type: "publish-png";
  trigger: "cli" | "web";
  outputDirectory: string;
  outputs: string[];
}

export async function runPublishJob(input: PublishJobInput): Promise<CompletedPublishJob> {
  const document = input.document ?? (await loadMarkdownDocument(requiredInputFile(input)));
  const stylesheets =
    input.stylesheets ??
    (await loadStylesheets({
      diagramStylesheetPath: input.diagramStyle
    }));
  const outputDirectory = await resolvePublishDirectory(document.sourcePath, input.output);
  const assets = await exportMermaidPngs({ document, stylesheets, outputDirectory });

  return {
    type: "publish-png",
    trigger: input.trigger,
    outputDirectory,
    outputs: assets.map((asset) => asset.outputPath)
  };
}

function requiredInputFile(input: PublishJobInput): string {
  if (!input.inputFile) {
    throw new Error("Publish job requires inputFile or document");
  }

  return input.inputFile;
}
