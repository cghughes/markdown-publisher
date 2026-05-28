export type ErrorCode =
  | "INPUT_NOT_FOUND"
  | "INPUT_NOT_FILE"
  | "INPUT_UNREADABLE"
  | "STYLESHEET_NOT_FOUND"
  | "STYLESHEET_UNREADABLE"
  | "MERMAID_RENDER_FAILED"
  | "PORT_UNAVAILABLE"
  | "OUTPUT_UNWRITABLE"
  | "UNKNOWN_ERROR";

export class MarkdownPublisherError extends Error {
  readonly code: ErrorCode;
  readonly detail?: string;

  constructor(code: ErrorCode, message: string, detail?: string) {
    super(message);
    this.name = "MarkdownPublisherError";
    this.code = code;
    this.detail = detail;
  }
}

export function isMarkdownPublisherError(error: unknown): error is MarkdownPublisherError {
  return error instanceof MarkdownPublisherError;
}

export function formatError(error: unknown): string {
  if (isMarkdownPublisherError(error)) {
    return error.detail
      ? `${error.code}: ${error.message} (${error.detail})`
      : `${error.code}: ${error.message}`;
  }

  if (error instanceof Error) {
    return `${error.name}: ${error.message}`;
  }

  return `UNKNOWN_ERROR: ${String(error)}`;
}

export function missingInput(path: string): MarkdownPublisherError {
  return new MarkdownPublisherError("INPUT_NOT_FOUND", "Input markdown file does not exist", path);
}

export function unreadableInput(path: string): MarkdownPublisherError {
  return new MarkdownPublisherError("INPUT_UNREADABLE", "Input markdown file cannot be read", path);
}

export function invalidInputFile(path: string): MarkdownPublisherError {
  return new MarkdownPublisherError("INPUT_NOT_FILE", "Input path is not a file", path);
}

export function missingStylesheet(path: string): MarkdownPublisherError {
  return new MarkdownPublisherError("STYLESHEET_NOT_FOUND", "Stylesheet file does not exist", path);
}

export function unreadableStylesheet(path: string): MarkdownPublisherError {
  return new MarkdownPublisherError("STYLESHEET_UNREADABLE", "Stylesheet file cannot be read", path);
}

export function mermaidRenderFailed(diagramIndex: number, detail?: string): MarkdownPublisherError {
  return new MarkdownPublisherError(
    "MERMAID_RENDER_FAILED",
    `Mermaid diagram ${diagramIndex} could not be rendered`,
    detail
  );
}

export function outputUnwritable(path: string, detail?: string): MarkdownPublisherError {
  return new MarkdownPublisherError("OUTPUT_UNWRITABLE", "Output path cannot be written", detail ?? path);
}

export function noDiagramsFound(path: string): MarkdownPublisherError {
  return new MarkdownPublisherError("UNKNOWN_ERROR", "No Mermaid diagrams found", path);
}
