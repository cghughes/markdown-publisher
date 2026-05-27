import { test, expect } from "@playwright/test";

import { startPreviewSession } from "../../src/server/preview-session.js";

test("reads rendered preview text from the toolbar", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "SpeechSynthesisUtterance", {
      configurable: true,
      value: class {
        text: string;
        onend?: () => void;
        onerror?: () => void;

        constructor(text: string) {
          this.text = text;
        }
      }
    });
    Object.defineProperty(window, "speechSynthesis", {
      configurable: true,
      value: {
        pending: false,
        speaking: false,
        cancel: () => {},
        speak: (utterance: SpeechSynthesisUtterance) => {
          window.__lastSpokenText = utterance.text;
        }
      }
    });
  });

  const session = await startPreviewSession("examples/sample.md", { port: 4835 });

  try {
    await page.goto(session.url);
    await expect(page.getByRole("heading", { name: "Sample Markdown Publisher Document" })).toBeVisible();
    await page.getByRole("button", { name: "Read Preview" }).click();

    const spokenText = await page.evaluate(() => window.__lastReadPreviewText);
    expect(spokenText).toContain("Sample Markdown Publisher Document");
    expect(spokenText).toContain("Second Diagram");
    expect(spokenText).not.toContain("flowchart TD");
    expect(spokenText).not.toContain("sequenceDiagram");
  } finally {
    await session.close();
  }
});
