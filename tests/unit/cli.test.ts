import { describe, expect, it } from "vitest";

import { normalizePreviewOption } from "../../src/cli/index.js";

describe("normalizePreviewOption", () => {
  it("converts mp-style --preview usage into the preview subcommand", () => {
    expect(normalizePreviewOption(["node", "mp", "--preview", "draft.md", "--port", "4828"])).toEqual([
      "node",
      "mp",
      "preview",
      "draft.md",
      "--port",
      "4828"
    ]);
  });

  it("leaves existing subcommand usage unchanged", () => {
    expect(normalizePreviewOption(["node", "mp", "preview", "draft.md"])).toEqual([
      "node",
      "mp",
      "preview",
      "draft.md"
    ]);
  });
});
