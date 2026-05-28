# Feature Specification: Markdown Publishing

**Feature Branch**: `001-markdown-publishing`

**Created**: 2026-05-17

**Status**: Draft

**Input**: User description: "Markdown Publisher is a CLI and web-based application for previewing and publishing markdown files with embedded Mermaid diagrams. Preview mode runs on localhost and auto refreshes on file changes. The tool supports stylesheets for the main markdown file and a separate stylesheet for Mermaid diagrams. Export mode can be triggered from the web or CLI and supports PDF, Word, and Publish mode, which generates separate PNG images for Mermaid diagrams so they can be uploaded to LinkedIn."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Preview Markdown Locally (Priority: P1)

A content author opens a markdown file in preview mode and sees the rendered document,
including embedded Mermaid diagrams, in a local browser session that updates after
the source file changes.

**Why this priority**: Local preview is the fastest feedback loop and the minimum
valuable workflow for authoring markdown with diagrams.

**Independent Test**: Can be tested by opening a markdown file with text and a
Mermaid diagram in preview mode, editing the file, and confirming the browser
updates without restarting the preview session.

**Acceptance Scenarios**:

1. **Given** a markdown file containing prose and a Mermaid diagram, **When** the
   author starts preview mode, **Then** the rendered page is available on localhost
   and displays both the prose and diagram.
2. **Given** preview mode is running for a markdown file, **When** the file is saved
   with changed content, **Then** the browser preview refreshes and shows the new
   content.

---

### User Story 2 - Apply Document And Diagram Styling (Priority: P2)

A content author applies one stylesheet to the rendered markdown document and a
separate stylesheet to Mermaid diagrams so the final preview matches the intended
presentation.

**Why this priority**: Styling controls are required before exports can be trusted
for review or publication.

**Independent Test**: Can be tested by previewing the same document with distinct
document and diagram stylesheets and confirming each stylesheet affects only its
intended output.

**Acceptance Scenarios**:

1. **Given** a markdown stylesheet and a Mermaid stylesheet, **When** preview mode
   renders a document, **Then** document-level styling is applied to markdown
   content and diagram-level styling is applied to Mermaid diagrams.
2. **Given** only one stylesheet is provided, **When** preview mode renders a
   document, **Then** the provided stylesheet is applied without requiring the
   missing stylesheet.

---

### User Story 3 - Export From CLI Or Web (Priority: P3)

A content author exports the rendered markdown document from either the CLI or the
web interface to a shareable document format.

**Why this priority**: Exporting turns previewed content into deliverables while
supporting both automated and interactive workflows.

**Independent Test**: Can be tested by triggering the same export from the CLI and
from the web interface and confirming both produce equivalent output documents.

**Acceptance Scenarios**:

1. **Given** a valid markdown file, **When** the author triggers PDF export from
   either interface, **Then** a PDF document is generated from the rendered content.
2. **Given** a valid markdown file, **When** the author triggers Word export from
   either interface, **Then** a Word document is generated from the rendered content.

---

### User Story 4 - Publish Mermaid Images For LinkedIn (Priority: P4)

A content author runs publish mode to generate separate PNG images for each Mermaid
diagram so the diagrams can be uploaded individually to LinkedIn.

**Why this priority**: This is a publication-specific workflow beyond standard
document export, so it follows preview, styling, and core export capability.

**Independent Test**: Can be tested by running publish mode on a markdown file with
multiple Mermaid diagrams and confirming a separate PNG file is produced for each
diagram.

**Acceptance Scenarios**:

1. **Given** a markdown file with multiple Mermaid diagrams, **When** publish mode
   is triggered, **Then** each Mermaid diagram is exported as a separate PNG image.
2. **Given** a markdown file without Mermaid diagrams, **When** publish mode is
   triggered, **Then** the system completes without generating diagram PNG files
   and clearly reports that no diagrams were found.

---

### Edge Cases

- The selected markdown file does not exist, cannot be read, or is not a file.
- The markdown file contains malformed Mermaid syntax.
- A Mermaid diagram is too wide or tall for a default export size.
- A stylesheet path is missing, unreadable, or contains invalid rules.
- The requested localhost port is already in use.
- The output destination already contains files with the generated export names.
- File changes occur rapidly while preview mode is already refreshing.
- The markdown document contains no Mermaid diagrams.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST provide a CLI entry point for preview, export, and publish workflows.
- **FR-002**: System MUST provide a web interface for previewing the active markdown document.
- **FR-003**: System MUST render markdown content into a previewable document.
- **FR-004**: System MUST render embedded Mermaid diagrams within the previewed document.
- **FR-005**: System MUST serve preview mode on localhost.
- **FR-006**: System MUST refresh the active preview when the source markdown file changes.
- **FR-007**: Users MUST be able to provide a stylesheet for rendered markdown content.
- **FR-008**: Users MUST be able to provide a separate stylesheet for rendered Mermaid diagrams.
- **FR-009**: System MUST allow export mode to be triggered from the CLI.
- **FR-010**: System MUST allow export mode to be triggered from the web interface.
- **FR-011**: System MUST export rendered content as PDF.
- **FR-012**: System MUST export rendered content as a Word document.
- **FR-013**: System MUST provide a publish mode that generates separate PNG images for Mermaid diagrams.
- **FR-014**: System MUST generate one PNG image per Mermaid diagram discovered in the markdown document.
- **FR-015**: System MUST report actionable errors when input files, stylesheets, diagram rendering, localhost serving, or output generation fail.
- **FR-016**: System MUST avoid sending markdown content, rendered documents, or generated images to external services unless the user explicitly configures such behavior in a future feature.

### Key Entities

- **Markdown Document**: The source file selected by the user; includes markdown prose,
  embedded Mermaid diagram blocks, optional stylesheet references, and output naming context.
- **Preview Session**: A local browser-accessible rendering of one markdown document,
  including refresh state and active styling choices.
- **Stylesheet**: User-provided styling rules for either document content or Mermaid
  diagram rendering.
- **Export Job**: A user-triggered operation that converts rendered content into a
  selected output format and destination.
- **Diagram Asset**: A Mermaid diagram extracted from the markdown document and
  rendered as an individual PNG image for publish workflows.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A user can start preview mode for a valid markdown file and view the
  rendered document on localhost in under 10 seconds on a typical development machine.
- **SC-002**: After saving a changed markdown file, the preview reflects the update
  within 2 seconds for documents up to 25 pages or 25 diagrams.
- **SC-003**: A user can apply separate markdown and Mermaid stylesheets and visually
  verify that each affects only its intended content area.
- **SC-004**: For a valid markdown document, PDF and Word exports complete successfully
  from both CLI and web workflows.
- **SC-005**: For a markdown document with N Mermaid diagrams, publish mode generates
  exactly N separate PNG files.
- **SC-006**: At least 90% of failures caused by invalid inputs or rendering errors
  produce a user-facing message identifying the failed file, diagram, or operation.

## Assumptions

- The first build targets local authoring workflows rather than hosted multi-user access.
- Markdown files are read from the user's local filesystem.
- Mermaid diagrams are embedded in fenced code blocks using the Mermaid language marker.
- PDF, Word, and PNG outputs are written to user-selected or default local output paths.
- LinkedIn integration means generating upload-ready PNG files; direct upload to LinkedIn
  is outside the initial scope.
- Authentication, cloud storage, collaboration, and remote publishing are outside the
  initial scope.
