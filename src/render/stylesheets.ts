import { readFile } from "node:fs/promises";

import { assertReadableStylesheet } from "../shared/paths.js";
import type { StylesheetSet } from "./document-model.js";

export interface StylesheetInput {
  documentStylesheetPath?: string;
  diagramStylesheetPath?: string;
}

export async function loadStylesheets(input: StylesheetInput): Promise<StylesheetSet> {
  const stylesheets: StylesheetSet = {};

  if (input.documentStylesheetPath) {
    stylesheets.documentStylesheetPath = await assertReadableStylesheet(input.documentStylesheetPath);
    stylesheets.documentCss = await readFile(stylesheets.documentStylesheetPath, "utf8");
  }

  if (input.diagramStylesheetPath) {
    stylesheets.diagramStylesheetPath = await assertReadableStylesheet(input.diagramStylesheetPath);
    stylesheets.diagramCss = await readFile(stylesheets.diagramStylesheetPath, "utf8");
  }

  return stylesheets;
}
