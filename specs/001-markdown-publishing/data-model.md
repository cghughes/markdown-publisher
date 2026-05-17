# Data Model: Markdown Publishing

## MarkdownDocument

Represents the source document selected by the user.

- `sourcePath`: absolute path to the markdown file
- `baseName`: filename without extension, used for default output names
- `rawMarkdown`: source markdown text
- `lastModifiedAt`: timestamp from the local filesystem
- `contentBlocks`: ordered list of markdown and diagram blocks

Validation:

- `sourcePath` must exist, be readable, and refer to a file.
- `rawMarkdown` may be empty, but preview and export workflows must still complete
  with a valid empty document.

## MermaidDiagram

Represents a Mermaid fenced code block discovered in a markdown document.

- `id`: stable diagram identifier for the current document parse
- `index`: one-based diagram order in the document
- `source`: Mermaid source text
- `caption`: optional nearby label or generated fallback
- `renderState`: `pending`, `rendered`, or `failed`
- `errorMessage`: render failure details when available

Validation:

- `source` must not be empty after trimming.
- Invalid Mermaid syntax must be reported with the diagram index and source location
  when available.

## StylesheetSet

Represents optional styling inputs supplied by the user.

- `documentStylesheetPath`: optional path for markdown document styling
- `diagramStylesheetPath`: optional path for Mermaid diagram styling
- `documentCss`: loaded document CSS content
- `diagramCss`: loaded diagram CSS content

Validation:

- Provided paths must exist and be readable.
- Missing optional stylesheets do not block preview or export.
- Diagram CSS must be applied only to diagram render areas.

## PreviewSession

Represents one active local preview workflow.

- `document`: active MarkdownDocument
- `stylesheets`: active StylesheetSet
- `host`: defaults to localhost
- `port`: selected local port
- `status`: `starting`, `ready`, `refreshing`, `failed`, or `stopped`
- `lastRefreshAt`: timestamp of the most recent successful refresh

State transitions:

- `starting` -> `ready` after initial render is available
- `ready` -> `refreshing` when the source file changes
- `refreshing` -> `ready` after the browser receives updated content
- any active state -> `failed` when serving or rendering fails
- any active state -> `stopped` when the user stops preview mode

## ExportJob

Represents a PDF, Word, or publish PNG operation.

- `type`: `pdf`, `word`, or `publish-png`
- `trigger`: `cli` or `web`
- `document`: MarkdownDocument being exported
- `stylesheets`: StylesheetSet used for rendering
- `outputDirectory`: local destination directory
- `outputs`: generated files
- `status`: `pending`, `running`, `completed`, or `failed`
- `errorMessage`: failure details when available

Validation:

- `outputDirectory` must be writable or creatable.
- PDF and Word jobs must generate one document output.
- Publish PNG jobs must generate exactly one PNG per MermaidDiagram.

## DiagramAsset

Represents a generated publish-mode PNG file.

- `diagramId`: source MermaidDiagram id
- `diagramIndex`: source MermaidDiagram order
- `outputPath`: local PNG destination
- `width`: rendered image width
- `height`: rendered image height

Validation:

- `outputPath` must be unique within a publish job.
- Generated files must be non-empty PNG files.
