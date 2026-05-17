import path from "node:path";

import { chromium } from "playwright";
import type { Page } from "playwright";

import type { DiagramAsset, MarkdownDocument, MermaidDiagram, StylesheetSet } from "../render/document-model.js";
import { mermaidRenderFailed } from "../shared/errors.js";
import { getProjectRoot } from "../shared/project-root.js";
import { diagramPngPath } from "../shared/paths.js";

const projectRoot = getProjectRoot(import.meta.url);

export interface PublishPngInput {
  document: MarkdownDocument;
  stylesheets: StylesheetSet;
  outputDirectory: string;
}

export async function exportMermaidPngs(input: PublishPngInput): Promise<DiagramAsset[]> {
  if (input.document.diagrams.length === 0) {
    return [];
  }

  const browser = await chromium.launch();

  try {
    const page = await browser.newPage({ viewport: { width: 1200, height: 800 } });
    const assets: DiagramAsset[] = [];

    for (const diagram of input.document.diagrams) {
      const outputPath = diagramPngPath(input.outputDirectory, input.document.baseName, diagram.index);
      await renderDiagram(page, diagram, input.stylesheets);
      const element = page.locator("#capture");
      const box = await element.boundingBox();
      await element.screenshot({ path: outputPath });
      assets.push({
        diagramId: diagram.id,
        diagramIndex: diagram.index,
        outputPath,
        width: Math.round(box?.width ?? 0),
        height: Math.round(box?.height ?? 0)
      });
    }

    return assets;
  } finally {
    await browser.close();
  }
}

async function renderDiagram(
  page: Page,
  diagram: MermaidDiagram,
  stylesheets: StylesheetSet
): Promise<void> {
  await page.setContent(renderDiagramHtml(diagram, stylesheets), { waitUntil: "domcontentloaded" });
  await page.addScriptTag({ path: path.join(projectRoot, "node_modules/mermaid/dist/mermaid.min.js") });
  try {
    await page.evaluate(async () => {
      const mermaid = window.mermaid;
      mermaid.initialize({ startOnLoad: false, securityLevel: "strict" });
      await mermaid.run({ nodes: [document.querySelector(".mermaid")] });
    });
  } catch (error) {
    throw mermaidRenderFailed(diagram.index, error instanceof Error ? error.message : undefined);
  }
}

function renderDiagramHtml(diagram: MermaidDiagram, stylesheets: StylesheetSet): string {
  return `<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <style>
      body { margin: 0; padding: 24px; background: white; font-family: system-ui, sans-serif; }
      #capture { display: inline-block; background: white; padding: 16px; }
      .mermaid { min-width: 320px; }
      ${stylesheets.diagramCss ?? ""}
    </style>
  </head>
  <body>
    <div id="capture"><pre class="mermaid">${escapeHtml(diagram.source)}</pre></div>
  </body>
</html>`;
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

declare global {
  interface Window {
    mermaid: {
      initialize(options: Record<string, unknown>): void;
      run(options: { nodes: (Element | null)[] }): Promise<void>;
    };
  }
}
