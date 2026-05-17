import { chromium } from "playwright";

import type { MarkdownDocument, StylesheetSet } from "../render/document-model.js";
import { renderDocumentHtml } from "../render/markdown.js";

export interface PdfExportInput {
  document: MarkdownDocument;
  stylesheets: StylesheetSet;
  outputPath: string;
}

export async function exportPdf(input: PdfExportInput): Promise<string> {
  const browser = await chromium.launch();

  try {
    const page = await browser.newPage();
    await page.setContent(renderPdfHtml(input.document, input.stylesheets), {
      waitUntil: "networkidle"
    });
    await page.pdf({
      path: input.outputPath,
      format: "A4",
      printBackground: true
    });
  } finally {
    await browser.close();
  }

  return input.outputPath;
}

function renderPdfHtml(document: MarkdownDocument, stylesheets: StylesheetSet): string {
  return `<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <style>
      body { font-family: system-ui, sans-serif; line-height: 1.55; margin: 32px; }
      .diagram { break-inside: avoid; margin: 24px 0; }
      .mermaid { white-space: pre-wrap; border: 1px solid #d0d7de; padding: 12px; }
      ${stylesheets.documentCss ?? ""}
      ${stylesheets.diagramCss ?? ""}
    </style>
  </head>
  <body>${renderDocumentHtml(document)}</body>
</html>`;
}
