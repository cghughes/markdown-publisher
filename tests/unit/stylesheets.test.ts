import { mkdtemp, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { DEFAULT_DIAGRAM_CSS, DEFAULT_DOCUMENT_CSS, loadStylesheets } from "../../src/render/stylesheets.js";

describe("loadStylesheets", () => {
  it("loads document and diagram CSS independently", async () => {
    const directory = await mkdtemp(path.join(os.tmpdir(), "markdown-publisher-"));
    const documentPath = path.join(directory, "document.css");
    const diagramPath = path.join(directory, "diagram.css");

    await writeFile(documentPath, "body { color: black; }");
    await writeFile(diagramPath, ".mermaid { color: blue; }");

    const stylesheets = await loadStylesheets({
      documentStylesheetPath: documentPath,
      diagramStylesheetPath: diagramPath
    });

    expect(stylesheets.documentCss).toBe(`${DEFAULT_DOCUMENT_CSS}\nbody { color: black; }`);
    expect(stylesheets.diagramCss).toBe(`${DEFAULT_DIAGRAM_CSS}\n.mermaid { color: blue; }`);
    expect(stylesheets.documentStylesheetPath).toBe(documentPath);
    expect(stylesheets.diagramStylesheetPath).toBe(diagramPath);
  });

  it("adds default markdown styles without optional stylesheet inputs", async () => {
    await expect(loadStylesheets({})).resolves.toEqual({
      documentCss: DEFAULT_DOCUMENT_CSS,
      diagramCss: DEFAULT_DIAGRAM_CSS
    });
  });
});
