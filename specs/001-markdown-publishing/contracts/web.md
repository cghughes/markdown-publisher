# Web Contract: Markdown Publisher

The web interface is served from localhost by preview mode. It exposes interactive
actions for the same workflows available through the CLI.

## Preview Page

Route:

```text
GET /
```

Behavior:

- Displays the active rendered markdown document.
- Displays embedded Mermaid diagrams in document order.
- Applies document and diagram styles independently.
- Receives refresh events when the source markdown file changes.

## Export PDF

Action:

```text
POST /exports/pdf
```

Behavior:

- Exports the active rendered document as PDF.
- Uses the active document and diagram styles.
- Returns the generated file path or a downloadable response.

Failure responses:

- Active document cannot be rendered.
- Output destination cannot be written.

## Export Word

Action:

```text
POST /exports/word
```

Behavior:

- Exports the active rendered document as a Word document.
- Uses the active parsed document model and rendered diagram assets.
- Returns the generated file path or a downloadable response.

Failure responses:

- Active document cannot be converted.
- Output destination cannot be written.

## Publish Diagram PNGs

Action:

```text
POST /publish/diagrams
```

Behavior:

- Generates one PNG image per Mermaid diagram in the active document.
- Returns the list of generated local file paths.
- Returns an empty list with a clear message when no diagrams exist.

Failure responses:

- One or more Mermaid diagrams cannot be rendered.
- Output destination cannot be written.
