import { describe, expect, it } from "vitest";

import { parseMarkdownContent } from "../../src/render/markdown.js";

describe("parseMarkdownContent", () => {
  it("extracts Mermaid diagrams in document order", () => {
    const result = parseMarkdownContent(`# Title

Before

\`\`\`mermaid
flowchart TD
  A --> B
\`\`\`

Between

\`\`\`mermaid
sequenceDiagram
  A->>B: Hi
\`\`\`
`);

    expect(result.diagrams).toHaveLength(2);
    expect(result.diagrams[0]?.id).toBe("diagram-1");
    expect(result.diagrams[0]?.source).toContain("flowchart TD");
    expect(result.diagrams[1]?.id).toBe("diagram-2");
    expect(result.contentBlocks.map((block) => block.type)).toEqual([
      "markdown",
      "mermaid",
      "markdown",
      "mermaid",
      "markdown"
    ]);
  });

  it("returns a markdown block for documents without diagrams", () => {
    const result = parseMarkdownContent("# Plain document");

    expect(result.diagrams).toHaveLength(0);
    expect(result.contentBlocks).toEqual([{ type: "markdown", source: "# Plain document" }]);
  });
});
