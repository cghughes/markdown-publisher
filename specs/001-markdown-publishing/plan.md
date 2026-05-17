# Implementation Plan: Markdown Publishing

**Branch**: `001-markdown-publishing` | **Date**: 2026-05-17 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/001-markdown-publishing/spec.md`

## Summary

Build a local-first Markdown Publisher with a shared rendering pipeline used by
both CLI and web workflows. The app will parse markdown, preserve Mermaid diagram
blocks as first-class render units, serve a localhost preview with file-watch
refresh, and use a browser-based render/export path for PDF and Mermaid PNG assets.
Word export will be produced from the same parsed document model so CLI and web
outputs remain equivalent.

## Technical Context

**Language/Version**: TypeScript on Node.js 20+

**Primary Dependencies**: CLI argument parser, markdown parser, Mermaid renderer,
file watcher, local HTTP server, browser automation for PDF/PNG rendering, Word
document generator

**Storage**: Local filesystem only; no database for the initial build

**Testing**: Unit tests for parsing/configuration, integration tests for preview
refresh and exports, browser-based checks for rendered preview and diagram assets

**Target Platform**: Local macOS/Linux development machines first; Windows support
kept feasible by avoiding shell-specific runtime behavior

**Project Type**: Single TypeScript package providing CLI, local web server, shared
rendering services, and static browser preview assets

**Performance Goals**: Preview starts in under 10 seconds; saved changes appear in
the browser within 2 seconds for documents up to 25 pages or 25 diagrams; publish
mode emits exactly one PNG per Mermaid diagram

**Constraints**: Localhost-only serving by default; no external content transfer;
separate stylesheet handling for document and diagram rendering; equivalent CLI
and web export behavior

**Scale/Scope**: Single active markdown document per preview session; documents up
to 25 pages or 25 Mermaid diagrams for the first build

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- Local-first authoring: PASS - all workflows read/write local files and preview binds to localhost by default.
- CLI and web workflow parity: PASS - CLI and web actions call the same render/export services.
- Rendered output fidelity: PASS - preview, PDF, Word, and PNG outputs share a parsed document model and explicit stylesheet inputs.
- Testable publishing workflows: PASS - plan includes validation for preview refresh, Mermaid rendering, stylesheet separation, PDF export, Word export, and PNG generation.
- Privacy and external boundaries: PASS - no external service calls are required for the initial build.

## Project Structure

### Documentation (this feature)

```text
specs/001-markdown-publishing/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── cli.md
│   └── web.md
└── checklists/
    └── requirements.md
```

### Source Code (repository root)

```text
src/
├── cli/
│   ├── index.ts
│   └── commands/
├── server/
│   ├── app.ts
│   ├── routes.ts
│   └── preview-events.ts
├── preview/
│   ├── index.html
│   ├── preview.ts
│   └── preview.css
├── render/
│   ├── markdown.ts
│   ├── mermaid.ts
│   ├── document-model.ts
│   └── stylesheets.ts
├── export/
│   ├── pdf.ts
│   ├── word.ts
│   └── publish-png.ts
└── shared/
    ├── config.ts
    ├── errors.ts
    └── paths.ts

tests/
├── fixtures/
├── unit/
├── integration/
└── browser/
```

**Structure Decision**: Use one TypeScript package so CLI, web server, rendering,
and export paths share the same document model and validation code. Keep browser
preview assets under `src/preview/` and server code under `src/server/` to avoid
splitting into separate apps before the first implementation needs that complexity.

## Phase 0: Research

See [research.md](./research.md).

## Phase 1: Design And Contracts

See [data-model.md](./data-model.md), [contracts/cli.md](./contracts/cli.md),
[contracts/web.md](./contracts/web.md), and [quickstart.md](./quickstart.md).

## Constitution Check - Post Design

- Local-first authoring: PASS - contracts expose local file paths and local output destinations only.
- CLI and web workflow parity: PASS - both contracts map to preview, export, and publish operations backed by shared services.
- Rendered output fidelity: PASS - data model separates markdown content, Mermaid blocks, stylesheet inputs, and export jobs.
- Testable publishing workflows: PASS - quickstart includes verification for preview, style separation, PDF, Word, and PNG outputs.
- Privacy and external boundaries: PASS - no contract includes external upload or remote storage behavior.

## Complexity Tracking

No constitution violations.
