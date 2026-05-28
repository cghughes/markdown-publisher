import { mkdtemp, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import { test, expect } from "@playwright/test";

import { startPreviewSession } from "../../src/server/preview-session.js";

test("applies document and diagram styles to separate preview areas", async ({ page }) => {
  const directory = await mkdtemp(path.join(os.tmpdir(), "markdown-publisher-styles-"));
  const documentStyle = path.join(directory, "document.css");
  const diagramStyle = path.join(directory, "diagram.css");

  await writeFile(documentStyle, "h1 { color: rgb(10, 20, 30); }");
  await writeFile(diagramStyle, ".diagram { border: 4px solid rgb(1, 2, 3); }");

  const session = await startPreviewSession("examples/sample.md", {
    port: 4825,
    documentStyle,
    diagramStyle
  });

  try {
    await page.goto(session.url);
    const heading = page.getByRole("heading", { name: "Sample Markdown Publisher Document" });
    const diagram = page.locator(".diagram").first();

    await expect(heading).toHaveCSS("color", "rgb(10, 20, 30)");
    await expect(diagram).toHaveCSS("text-align", "center");
    await expect(diagram).toHaveCSS("border-top-color", "rgb(1, 2, 3)");
    await expect(page.getByText("This sample document is used by the quickstart")).not.toHaveCSS(
      "border-top-color",
      "rgb(1, 2, 3)"
    );
  } finally {
    await session.close();
  }
});

test("applies default markdown table and blockquote preview styles", async ({ page }) => {
  const directory = await mkdtemp(path.join(os.tmpdir(), "markdown-publisher-default-styles-"));
  const markdownPath = path.join(directory, "styled.md");

  await writeFile(
    markdownPath,
    [
      "# Styled Markdown",
      "",
      "| Control | Status |",
      "| --- | --- |",
      "| Table border | Required |",
      "",
      "> This quoted content should stand apart from the article body."
    ].join("\n")
  );

  const session = await startPreviewSession(markdownPath, { port: 4828 });

  try {
    await page.goto(session.url);

    const cell = page.getByRole("cell", { name: "Table border" });
    const quote = page.locator("blockquote");

    await expect(cell).toHaveCSS("border-top-style", "solid");
    await expect(cell).toHaveCSS("border-top-width", "1px");
    await expect(quote).toHaveCSS("background-color", "rgb(246, 248, 250)");
  } finally {
    await session.close();
    await rm(directory, { recursive: true, force: true });
  }
});
