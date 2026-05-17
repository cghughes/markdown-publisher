# Quickstart: Markdown Publishing

This quickstart describes the expected validation flow for the first implementation.

## 1. Install Dependencies

```bash
npm install
```

## 2. Prepare A Sample Document

Create a local markdown file containing prose and at least two Mermaid diagrams.
Create one stylesheet for document content and one stylesheet for diagram content.

## 3. Validate Preview

```bash
npm run dev -- preview ./examples/sample.md --document-style ./examples/document.css --diagram-style ./examples/diagram.css
```

Expected result:

- The command prints a localhost URL.
- The browser preview displays markdown prose and Mermaid diagrams.
- Editing and saving the markdown file updates the preview within 2 seconds.
- Document CSS changes markdown content styling.
- Diagram CSS changes Mermaid diagram styling without changing prose styling.

## 4. Validate PDF Export

```bash
npm run dev -- export ./examples/sample.md --format pdf
```

Expected result:

- `export/sample/sample.pdf` exists.
- The PDF contains rendered markdown and Mermaid diagrams.

## 5. Validate Word Export

```bash
npm run dev -- export ./examples/sample.md --format word
```

Expected result:

- `export/sample/sample.docx` exists.
- The Word document contains the document content and rendered diagrams.

## 6. Validate Publish Mode

```bash
npm run dev -- publish ./examples/sample.md
```

Expected result:

- `export/sample/` contains exactly one PNG per Mermaid diagram in the source
  markdown file.
- Each PNG is non-empty, high resolution, and visually represents its source diagram.

## 7. Validate Error Handling

Run preview, export, and publish commands against a missing markdown file, an
unreadable stylesheet path, and malformed Mermaid syntax.

Expected result:

- Each failure identifies the failed file, diagram, stylesheet, output, or operation.

## Automated Validation

The current implementation includes an automated quickstart validation script:

```bash
scripts/validate-quickstart.sh
```

Validation status on 2026-05-17:

- Lint, TypeScript build, unit tests, integration tests, and browser tests pass.
- PDF export creates a non-empty local PDF.
- Word export creates a non-empty local DOCX.
- Publish mode creates exactly two high-resolution PNG files for `examples/sample.md`.
- No manual validation gaps are recorded for the initial local workflow.
