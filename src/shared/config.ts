export type OutputFormat = "pdf" | "word";

export interface StyleOptions {
  documentStyle?: string;
  diagramStyle?: string;
}

export interface PreviewOptions extends StyleOptions {
  inputFile: string;
  host: string;
  port: number;
}

export interface ExportOptions extends StyleOptions {
  inputFile: string;
  format: OutputFormat;
  output?: string;
  trigger: "cli" | "web";
}

export interface PublishOptions extends Pick<StyleOptions, "diagramStyle"> {
  inputFile: string;
  output?: string;
  trigger: "cli" | "web";
}

export const DEFAULT_HOST = "127.0.0.1";
export const DEFAULT_PORT = 4173;

export function createPreviewOptions(inputFile: string, options: Partial<PreviewOptions> = {}): PreviewOptions {
  return {
    inputFile,
    host: options.host ?? DEFAULT_HOST,
    port: options.port ?? DEFAULT_PORT,
    documentStyle: options.documentStyle,
    diagramStyle: options.diagramStyle
  };
}
