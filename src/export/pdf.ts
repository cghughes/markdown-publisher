import { mkdtemp, readFile, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import { chromium } from "playwright";

import type { ContentBlock, MarkdownDocument, StylesheetSet } from "../render/document-model.js";
import { renderMarkdownSource } from "../render/markdown.js";
import { exportMermaidPngs } from "./publish-png.js";

export interface PdfExportInput {
  document: MarkdownDocument;
  stylesheets: StylesheetSet;
  outputPath: string;
}

export async function exportPdf(input: PdfExportInput): Promise<string> {
  const diagramImages = await renderDiagramImages(input.document, input.stylesheets);
  const browser = await chromium.launch();

  try {
    const page = await browser.newPage();
    await page.setContent(renderPdfHtml(input.document, input.stylesheets, diagramImages), {
      waitUntil: "networkidle"
    });
    await page.pdf({
      path: input.outputPath,
      format: "A4",
      printBackground: true
    });
  } finally {
    await browser.close();
    await diagramImages.close();
  }

  return input.outputPath;
}

interface DiagramImages {
  byDiagramId: Map<string, string>;
  close(): Promise<void>;
}

async function renderDiagramImages(document: MarkdownDocument, stylesheets: StylesheetSet): Promise<DiagramImages> {
  if (document.diagrams.length === 0) {
    return {
      byDiagramId: new Map(),
      close: async () => {}
    };
  }

  const directory = await mkdtemp(path.join(os.tmpdir(), "markdown-publisher-pdf-diagrams-"));
  const assets = await exportMermaidPngs({ document, stylesheets, outputDirectory: directory });
  const byDiagramId = new Map<string, string>();

  for (const asset of assets) {
    const png = await readFile(asset.outputPath);
    byDiagramId.set(asset.diagramId, `data:image/png;base64,${png.toString("base64")}`);
  }

  return {
    byDiagramId,
    close: () => rm(directory, { recursive: true, force: true })
  };
}

function renderPdfHtml(document: MarkdownDocument, stylesheets: StylesheetSet, diagramImages: DiagramImages): string {
  return `<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <style>
      body { font-family: system-ui, sans-serif; line-height: 1.55; margin: 32px; }
      .diagram { break-inside: avoid; margin: 24px 0; }
      .diagram img { display: block; max-width: 100%; height: auto; }
      .diagram figcaption { color: #627080; font-size: 0.875rem; margin-top: 8px; }
      ${stylesheets.documentCss ?? ""}
      ${stylesheets.diagramCss ?? ""}
    </style>
  </head>
  <body>${renderPdfBody(document, diagramImages)}</body>
</html>`;
}

function renderPdfBody(document: MarkdownDocument, diagramImages: DiagramImages): string {
  return document.contentBlocks.map((block) => renderPdfBlock(block, diagramImages)).join("\n");
}

function renderPdfBlock(block: ContentBlock, diagramImages: DiagramImages): string {
  if (block.type === "markdown") {
    return renderMarkdownSource(block.source);
  }

  const image = diagramImages.byDiagramId.get(block.diagram.id);
  if (!image) {
    return `<figure class="diagram"><figcaption>Diagram ${block.diagram.index} could not be rendered</figcaption></figure>`;
  }

  return [
    `<figure class="diagram" data-diagram-id="${escapeAttribute(block.diagram.id)}">`,
    `<img src="${image}" alt="Mermaid diagram ${block.diagram.index}" />`,
    `<figcaption>Diagram ${block.diagram.index}</figcaption>`,
    "</figure>"
  ].join("");
}

function escapeAttribute(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
