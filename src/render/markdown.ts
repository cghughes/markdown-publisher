import { readFile, stat } from "node:fs/promises";
import path from "node:path";

import MarkdownIt from "markdown-it";

import { assertReadableFile } from "../shared/paths.js";
import type { ContentBlock, MarkdownDocument, MermaidDiagram } from "./document-model.js";

const MERMAID_FENCE_PATTERN = /```mermaid\s*\n([\s\S]*?)```/gim;
const markdownRenderer = new MarkdownIt({ html: false, linkify: true, typographer: true });

export async function loadMarkdownDocument(inputPath: string): Promise<MarkdownDocument> {
  const sourcePath = await assertReadableFile(inputPath);
  const [rawMarkdown, stats] = await Promise.all([readFile(sourcePath, "utf8"), stat(sourcePath)]);
  const { contentBlocks, diagrams } = parseMarkdownContent(rawMarkdown);

  return {
    sourcePath,
    baseName: path.parse(sourcePath).name,
    rawMarkdown,
    lastModifiedAt: stats.mtime,
    contentBlocks,
    diagrams
  };
}

export function parseMarkdownContent(rawMarkdown: string): Pick<MarkdownDocument, "contentBlocks" | "diagrams"> {
  const contentBlocks: ContentBlock[] = [];
  const diagrams: MermaidDiagram[] = [];
  let cursor = 0;
  let match: RegExpExecArray | null;

  while ((match = MERMAID_FENCE_PATTERN.exec(rawMarkdown)) !== null) {
    const [fullMatch, diagramSource = ""] = match;
    const markdownBefore = rawMarkdown.slice(cursor, match.index);

    if (markdownBefore.length > 0) {
      contentBlocks.push({ type: "markdown", source: markdownBefore });
    }

    const diagram: MermaidDiagram = {
      id: `diagram-${diagrams.length + 1}`,
      index: diagrams.length + 1,
      source: diagramSource.trim(),
      renderState: "pending"
    };

    diagrams.push(diagram);
    contentBlocks.push({ type: "mermaid", diagram });
    cursor = match.index + fullMatch.length;
  }

  const markdownAfter = rawMarkdown.slice(cursor);
  if (markdownAfter.length > 0 || contentBlocks.length === 0) {
    contentBlocks.push({ type: "markdown", source: markdownAfter });
  }

  return { contentBlocks, diagrams };
}

export function renderDocumentHtml(document: MarkdownDocument): string {
  return document.contentBlocks
    .map((block) => {
      if (block.type === "markdown") {
        return renderMarkdownSource(block.source);
      }

      return renderMermaidContainer(block.diagram);
    })
    .join("\n");
}

export function renderMarkdownSource(source: string): string {
  return markdownRenderer.render(source);
}

function renderMermaidContainer(diagram: MermaidDiagram): string {
  return [
    `<figure class="diagram" data-diagram-id="${escapeAttribute(diagram.id)}">`,
    `<pre class="mermaid">${escapeHtml(diagram.source)}</pre>`,
    `<figcaption>Diagram ${diagram.index}</figcaption>`,
    "</figure>"
  ].join("");
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function escapeAttribute(value: string): string {
  return escapeHtml(value).replaceAll("'", "&#39;");
}
