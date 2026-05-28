# CLI Contract: Markdown Publisher

## Command Shape

```text
markdown-publisher <command> <input-file> [options]
```

## Shared Options

- `--document-style <path>`: optional stylesheet for rendered markdown content
- `--diagram-style <path>`: optional stylesheet for Mermaid diagrams
- `--output <path>`: output file or directory, depending on command
- `--json`: emit machine-readable result output

## `preview`

```text
markdown-publisher preview <input-file> [--document-style <path>] [--diagram-style <path>] [--port <number>]
```

Behavior:

- Starts a localhost preview session for the input markdown file.
- Renders markdown and embedded Mermaid diagrams.
- Watches the source file and refreshes the browser view after changes.
- Reports the local preview URL.

Errors:

- Input file missing or unreadable.
- Stylesheet path missing or unreadable.
- Requested port unavailable.
- Markdown or Mermaid rendering failure.

## `export`

```text
markdown-publisher export <input-file> --format pdf|word [--output <path>] [--document-style <path>] [--diagram-style <path>]
```

Behavior:

- Generates one exported document in the requested format.
- Uses the same rendering model and stylesheet inputs as preview mode.
- Writes to the requested output path or a default path based on the input filename.

Errors:

- Unsupported export format.
- Output path cannot be written.
- Rendering or document generation failure.

## `publish`

```text
markdown-publisher publish <input-file> [--output <directory>] [--diagram-style <path>]
```

Behavior:

- Discovers Mermaid diagrams in the input markdown file.
- Generates one PNG image per Mermaid diagram.
- Writes generated images to the requested output directory or a default directory.
- Reports zero generated files when no diagrams are present.

Errors:

- Input file missing or unreadable.
- Output directory cannot be written.
- A Mermaid diagram cannot be rendered.
