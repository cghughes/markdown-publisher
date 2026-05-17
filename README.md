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
