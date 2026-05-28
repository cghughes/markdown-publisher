# Markdown Publisher

Markdown Publisher is a CLI and web-based tool for previewing and publishing
markdown files that include embedded Mermaid diagrams.

## Product Goals

- Preview markdown files locally in a browser.
- Auto-refresh the preview when the source markdown file changes.
- Render embedded Mermaid diagrams as first-class document content.
- Apply one stylesheet to the main markdown document and a separate stylesheet to
  Mermaid diagrams.
- Export rendered documents from either the CLI or web interface.
- Support PDF and Word document exports.
- Generate separate PNG images for Mermaid diagrams in publish mode so they can be
  uploaded to LinkedIn.

## Run Preview

Prerequisites:

- Node.js 20.17.0 or newer
- npm

Install dependencies:

```bash
npm install
```

Install the `mp` terminal command:

```bash
npm run install:mp
```

Preview a markdown file:

```bash
mp --preview ./examples/sample.md
```

The command prints a localhost URL. Open that URL in a browser to view the rendered
markdown file. The preview refreshes automatically when the source markdown file
is saved.

Preview with separate document and Mermaid diagram stylesheets:

```bash
mp --preview ./examples/sample.md \
  --document-style ./examples/document.css \
  --diagram-style ./examples/diagram.css
```

Use a specific local port:

```bash
mp --preview ./examples/sample.md --port 4821
```

You can also run the preview without installing `mp`:

```bash
npm run dev -- preview ./examples/sample.md
```

## Export Documents

Export a PDF:

```bash
mp export ./examples/sample.md --format pdf
```

Export a Word document:

```bash
mp export ./examples/sample.md --format word
```

Exports are written to `./export/<markdown filename>/` from the current working
directory. For example, exporting `./examples/sample.md` writes:

- `./export/sample/sample.pdf`
- `./export/sample/sample.docx`

The export commands use the same markdown parsing and stylesheet inputs as preview
mode:

```bash
mp export ./examples/sample.md --format pdf \
  --document-style ./examples/document.css \
  --diagram-style ./examples/diagram.css
```

## Publish Diagram PNGs

Generate one PNG file for each Mermaid diagram in a markdown file:

```bash
mp publish ./examples/sample.md
```

Published PNGs are written to the same `./export/<markdown filename>/` folder as
document exports. Images are rendered at high resolution for print-quality output.
If the markdown file has no Mermaid diagrams, publish mode completes with zero
generated files.

## Validation

Run all project checks:

```bash
npm run check
npm run test:browser
```

Run the quickstart validation script:

```bash
scripts/validate-quickstart.sh
```

Remove generated example outputs:

```bash
scripts/clean-artifacts.sh
```

## Development Process

This project uses GitHub Spec Kit for spec-driven development. The initial product
overview has been captured as the first feature specification:

- Spec: `specs/001-markdown-publishing/spec.md`
- Requirements checklist: `specs/001-markdown-publishing/checklists/requirements.md`
- Constitution: `.specify/memory/constitution.md`

The active Spec Kit workflow is:

1. Specify the product behavior.
2. Plan the technical implementation.
3. Generate implementation tasks.
4. Implement and validate each independently testable workflow.

## Current Scope

The first build targets local authoring workflows. Markdown files, generated
documents, and generated diagram assets stay on the local filesystem by default.
Direct publishing to LinkedIn, cloud storage, authentication, and collaboration are
outside the initial scope.
