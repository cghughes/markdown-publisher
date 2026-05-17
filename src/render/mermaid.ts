import type { MermaidDiagram } from "./document-model.js";

export interface MermaidRenderResult {
  diagram: MermaidDiagram;
  svg: string;
}

export interface MermaidRenderer {
  render(diagram: MermaidDiagram): Promise<MermaidRenderResult>;
}

export class PlaceholderMermaidRenderer implements MermaidRenderer {
  async render(diagram: MermaidDiagram): Promise<MermaidRenderResult> {
    const escaped = escapeHtml(diagram.source);
    return {
      diagram: {
        ...diagram,
        renderState: "rendered"
      },
      svg: `<svg role="img" data-diagram-id="${diagram.id}" xmlns="http://www.w3.org/2000/svg"><text x="0" y="16">${escaped}</text></svg>`
    };
  }
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}
