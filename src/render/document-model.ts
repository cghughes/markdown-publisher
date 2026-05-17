export type ContentBlock = MarkdownContentBlock | MermaidContentBlock;

export interface MarkdownContentBlock {
  type: "markdown";
  source: string;
}

export interface MermaidContentBlock {
  type: "mermaid";
  diagram: MermaidDiagram;
}

export interface MarkdownDocument {
  sourcePath: string;
  baseName: string;
  rawMarkdown: string;
  lastModifiedAt: Date;
  contentBlocks: ContentBlock[];
  diagrams: MermaidDiagram[];
}

export interface MermaidDiagram {
  id: string;
  index: number;
  source: string;
  caption?: string;
  renderState: "pending" | "rendered" | "failed";
  errorMessage?: string;
}

export interface StylesheetSet {
  documentStylesheetPath?: string;
  diagramStylesheetPath?: string;
  documentCss?: string;
  diagramCss?: string;
}

export interface PreviewSession {
  document: MarkdownDocument;
  stylesheets: StylesheetSet;
  host: string;
  port: number;
  status: "starting" | "ready" | "refreshing" | "failed" | "stopped";
  lastRefreshAt?: Date;
}

export interface ExportJob {
  type: "pdf" | "word" | "publish-png";
  trigger: "cli" | "web";
  document: MarkdownDocument;
  stylesheets: StylesheetSet;
  outputDirectory: string;
  outputs: string[];
  status: "pending" | "running" | "completed" | "failed";
  errorMessage?: string;
}

export interface DiagramAsset {
  diagramId: string;
  diagramIndex: number;
  outputPath: string;
  width: number;
  height: number;
}
