<!--
Sync Impact Report
Version change: template -> 1.0.0
Modified principles:
- [PRINCIPLE_1_NAME] -> I. Local-First Authoring
- [PRINCIPLE_2_NAME] -> II. CLI And Web Workflow Parity
- [PRINCIPLE_3_NAME] -> III. Rendered Output Fidelity
- [PRINCIPLE_4_NAME] -> IV. Testable Publishing Workflows
- [PRINCIPLE_5_NAME] -> V. Privacy And Explicit External Boundaries
Added sections:
- Product Constraints
- Development Workflow And Quality Gates
Removed sections:
- Template placeholder sections
Templates requiring updates:
- Updated: .specify/templates/plan-template.md
- Updated: .specify/templates/tasks-template.md
- Reviewed: .specify/templates/spec-template.md
Follow-up TODOs:
- None
-->

# Markdown Publisher Constitution

## Core Principles

### I. Local-First Authoring
Preview, export, and publish workflows MUST operate against local markdown files
and local output destinations by default. The preview server MUST bind to localhost
unless a future specification explicitly expands the hosting model. This keeps the
authoring loop fast, inspectable, and appropriate for unpublished content.

### II. CLI And Web Workflow Parity
Core user outcomes MUST be available through the CLI and, where the README defines
web support, through the web interface. CLI and web actions for the same workflow
MUST produce equivalent rendered content, output files, and error semantics. This
prevents one interface from becoming a second-class path.

### III. Rendered Output Fidelity
Preview, PDF export, Word export, and publish assets MUST preserve the same markdown
structure, Mermaid diagram meaning, and user-selected styling intent. Separate
document and diagram styles MUST remain independently controllable. Any known
format-specific limitation MUST be documented in the relevant spec or plan before
implementation proceeds.

### IV. Testable Publishing Workflows
Every implementation plan MUST include automated or scripted validation for local
preview refresh, Mermaid rendering, stylesheet separation, PDF export, Word export,
and publish-mode PNG generation when those areas are touched. Tasks MUST be ordered
so failing validation can be written or described before the related implementation.
Manual-only verification is acceptable only when the limitation is documented with
a concrete follow-up.

### V. Privacy And Explicit External Boundaries
The system MUST NOT send markdown content, rendered documents, diagrams, stylesheets,
or generated assets to external services unless a specification explicitly opts in
and describes user consent, data scope, and failure behavior. LinkedIn support in
the initial product means generating upload-ready local assets, not direct upload.

## Product Constraints

- Preview mode MUST support auto-refresh after markdown file changes.
- Mermaid diagrams MUST be treated as first-class content in preview, export, and
  publish workflows.
- Stylesheet handling MUST keep document styling and Mermaid diagram styling separate.
- Export workflows MUST support PDF and Word outputs.
- Publish mode MUST generate separate PNG images for Mermaid diagrams.
- Error messages MUST identify the failed file, diagram, stylesheet, output, or
  operation whenever that information is available.

## Development Workflow And Quality Gates

- Specs MUST describe user value and acceptance behavior before technical plans are
  written.
- Plans MUST record how each constitution principle is satisfied or justify any
  violation in the Complexity Tracking section.
- Tasks MUST be grouped by independently testable user story and include validation
  tasks for preview, rendering, styling, export, and publish behavior as applicable.
- Implementation is not complete until the documented validation for the touched
  workflows has run or an explicit blocker is recorded.
- Changes that alter output formats, generated filenames, or user-facing command
  behavior MUST update quickstart or usage documentation in the same feature.

## Governance

This constitution supersedes conflicting project practices and generated templates.
Amendments require an update to this file, a Sync Impact Report entry, and review
of affected Spec Kit templates or guidance files. Versioning follows semantic
versioning: MAJOR for incompatible governance changes, MINOR for new or materially
expanded principles or required sections, and PATCH for wording clarifications that
do not change obligations. Every plan and review MUST check compliance with the
current constitution.

**Version**: 1.0.0 | **Ratified**: 2026-05-17 | **Last Amended**: 2026-05-17
