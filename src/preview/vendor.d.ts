declare module "/vendor/mermaid.esm.min.mjs" {
  interface MermaidApi {
    initialize(options: Record<string, unknown>): void;
    run(options: { nodes: Element[] }): Promise<void>;
  }

  const mermaid: MermaidApi;
  export default mermaid;
}

interface Window {
  __markdownPublisherReady?: boolean;
  __lastSpokenText?: string;
  __lastReadPreviewText?: string;
}
