# Research: Markdown Publishing

## Decision: Use TypeScript On Node.js For The First Build

**Rationale**: Markdown preview, Mermaid rendering, browser-driven PDF generation,
and local web serving all fit naturally in the JavaScript ecosystem. TypeScript
keeps CLI, server, renderer, and export contracts explicit without splitting the
project across multiple languages.

**Alternatives considered**:

- Python: strong CLI and document tooling, but Mermaid rendering still relies on a
  browser or Node-based toolchain.
- Go: good single-binary CLI/server story, but browser-based Mermaid rendering and
  Word generation would add more custom integration work.

## Decision: Build One Shared Rendering Pipeline

**Rationale**: The constitution requires CLI and web parity plus output fidelity.
A shared parsed document model prevents preview, PDF, Word, and publish PNG flows
from drifting.

**Alternatives considered**:

- Separate CLI and web renderers: faster to prototype, but likely to produce
  inconsistent styling and error behavior.
- Export directly from raw markdown per format: simpler per exporter, but harder
  to guarantee one PNG per Mermaid diagram and consistent diagram handling.

## Decision: Use Localhost Preview With File Watching And Browser Events

**Rationale**: A local server with a file watcher and browser event channel provides
the required auto-refresh behavior while keeping content local. It also gives the
export pipeline a stable rendered page to use for browser-based PDF and PNG output.

**Alternatives considered**:

- Static file generation only: avoids a server but does not satisfy auto-refresh.
- Polling from the browser: simpler server, but slower and less precise than pushing
  refresh notifications after file watcher events.

## Decision: Generate PDF And Diagram PNGs Through Browser Rendering

**Rationale**: Mermaid diagrams render in the browser, and browser automation can
capture the same visual output for PDF and per-diagram PNGs. This directly supports
rendered output fidelity and stylesheet separation.

**Alternatives considered**:

- Direct SVG-to-PNG conversion: useful later, but still requires Mermaid rendering
  and can diverge from preview styling.
- Native PDF libraries: stronger page control, but weaker fidelity with browser
  CSS and Mermaid output.

## Decision: Generate Word From The Parsed Document Model

**Rationale**: Word export should be available without external services. Producing
Word output from the shared document model gives the implementation control over
prose, headings, lists, and diagram images while preserving local-first behavior.

**Alternatives considered**:

- Shelling out to Pandoc: high-quality conversion, but introduces an external
  runtime dependency that may not be installed.
- Exporting HTML as Word-compatible content: quick but less reliable for generated
  documents and embedded diagrams.
