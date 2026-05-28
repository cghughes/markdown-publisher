import { readFile } from "node:fs/promises";

import { assertReadableStylesheet } from "../shared/paths.js";
import type { StylesheetSet } from "./document-model.js";

export interface StylesheetInput {
  documentStylesheetPath?: string;
  diagramStylesheetPath?: string;
}

export const DEFAULT_DOCUMENT_CSS = `table {
  width: 100%;
  margin: 1rem 0;
  border-collapse: collapse;
}

th,
td {
  padding: 0.5rem 0.75rem;
  border: 1px solid #c9d1d9;
  vertical-align: top;
}

th {
  background: #f3f4f6;
  font-weight: 600;
}

blockquote {
  margin: 1rem 0;
  padding: 0.75rem 1rem;
  border-left: 4px solid #8c9bab;
  background: #f6f8fa;
  color: #374151;
}

blockquote > :first-child {
  margin-top: 0;
}

blockquote > :last-child {
  margin-bottom: 0;
}`;

export const DEFAULT_DIAGRAM_CSS = `.diagram {
  text-align: center;
}

.diagram > img,
.mermaid > svg {
  display: block;
  margin-left: auto;
  margin-right: auto;
}`;

export async function loadStylesheets(input: StylesheetInput): Promise<StylesheetSet> {
  const stylesheets: StylesheetSet = {
    documentCss: DEFAULT_DOCUMENT_CSS,
    diagramCss: DEFAULT_DIAGRAM_CSS
  };

  if (input.documentStylesheetPath) {
    stylesheets.documentStylesheetPath = await assertReadableStylesheet(input.documentStylesheetPath);
    stylesheets.documentCss = `${DEFAULT_DOCUMENT_CSS}\n${await readFile(stylesheets.documentStylesheetPath, "utf8")}`;
  }

  if (input.diagramStylesheetPath) {
    stylesheets.diagramStylesheetPath = await assertReadableStylesheet(input.diagramStylesheetPath);
    stylesheets.diagramCss = `${DEFAULT_DIAGRAM_CSS}\n${await readFile(stylesheets.diagramStylesheetPath, "utf8")}`;
  }

  return stylesheets;
}
