import { writeFile } from "node:fs/promises";

import { Document, HeadingLevel, Packer, Paragraph, TextRun } from "docx";

import type { ContentBlock, MarkdownDocument } from "../render/document-model.js";

export interface WordExportInput {
  document: MarkdownDocument;
  outputPath: string;
}

export async function exportWord(input: WordExportInput): Promise<string> {
  const doc = new Document({
    sections: [
      {
        children: input.document.contentBlocks.flatMap(blockToParagraphs)
      }
    ]
  });
  const buffer = await Packer.toBuffer(doc);
  await writeFile(input.outputPath, buffer);
  return input.outputPath;
}

function blockToParagraphs(block: ContentBlock): Paragraph[] {
  if (block.type === "mermaid") {
    return [
      new Paragraph({
        text: `Diagram ${block.diagram.index}`,
        heading: HeadingLevel.HEADING_2
      }),
      new Paragraph({
        children: [new TextRun(block.diagram.source)]
      })
    ];
  }

  return block.source
    .split(/\n{2,}/)
    .map((chunk) => chunk.trim())
    .filter(Boolean)
    .map(markdownChunkToParagraph);
}

function markdownChunkToParagraph(chunk: string): Paragraph {
  const heading = /^(#{1,3})\s+(.+)$/.exec(chunk);
  if (heading) {
    const level = heading[1]?.length ?? 1;
    return new Paragraph({
      text: heading[2] ?? "",
      heading: level === 1 ? HeadingLevel.HEADING_1 : HeadingLevel.HEADING_2
    });
  }

  return new Paragraph({
    children: [new TextRun(chunk.replaceAll(/\n+/g, " "))]
  });
}
