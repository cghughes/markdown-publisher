# Tasks: Markdown Publishing

**Input**: Design documents from `specs/001-markdown-publishing/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/, quickstart.md

**Tests**: Validation tasks are included because the project constitution requires
preview refresh, Mermaid rendering, stylesheet separation, PDF export, Word export,
and publish-mode PNG generation to be validated when touched.

**Organization**: Tasks are grouped by user story to enable independent implementation
and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (US1, US2, US3, US4)
- Every task names the exact target file path

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Initialize the TypeScript package, scripts, examples, and test layout.

- [X] T001 Create Node package metadata and npm scripts in `package.json`
- [X] T002 Create TypeScript compiler configuration in `tsconfig.json`
- [X] T003 [P] Create test runner configuration in `vitest.config.ts`
- [X] T004 [P] Create browser test configuration in `playwright.config.ts`
- [X] T005 [P] Configure linting in `eslint.config.js`
- [X] T006 [P] Configure repository ignores for build/export artifacts in `.gitignore`
- [X] T007 [P] Add sample markdown fixture with Mermaid diagrams in `examples/sample.md`
- [X] T008 [P] Add sample document stylesheet in `examples/document.css`
- [X] T009 [P] Add sample diagram stylesheet in `examples/diagram.css`
- [X] T010 [P] Add package entry point placeholder in `src/cli/index.ts`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Build the shared model, configuration, rendering, CLI, and server
foundations that all user stories depend on.

**CRITICAL**: No user story work can begin until this phase is complete.

- [X] T011 Define shared configuration types and defaults in `src/shared/config.ts`
- [X] T012 [P] Define user-facing error types and formatting helpers in `src/shared/errors.ts`
- [X] T013 [P] Define filesystem path resolution helpers in `src/shared/paths.ts`
- [X] T014 Define MarkdownDocument, MermaidDiagram, StylesheetSet, PreviewSession, ExportJob, and DiagramAsset types in `src/render/document-model.ts`
- [X] T015 Implement markdown file loading and fenced Mermaid block extraction in `src/render/markdown.ts`
- [X] T016 Implement stylesheet path validation and CSS loading in `src/render/stylesheets.ts`
- [X] T017 Implement Mermaid rendering abstraction and render-result errors in `src/render/mermaid.ts`
- [X] T018 Implement local HTTP server factory in `src/server/app.ts`
- [X] T019 Implement route registration shell for preview/export/publish actions in `src/server/routes.ts`
- [X] T020 Implement preview refresh event channel in `src/server/preview-events.ts`
- [X] T021 Implement CLI command registration and shared option parsing in `src/cli/index.ts`
- [X] T022 [P] Add markdown parsing fixture tests in `tests/unit/markdown.test.ts`
- [X] T023 [P] Add stylesheet loading fixture tests in `tests/unit/stylesheets.test.ts`

**Checkpoint**: Foundation ready; user story implementation can start.

---

## Phase 3: User Story 1 - Preview Markdown Locally (Priority: P1) MVP

**Goal**: A content author can preview a local markdown file with embedded Mermaid
diagrams on localhost and see updates after saving file changes.

**Independent Test**: Start preview mode for `examples/sample.md`, open the printed
localhost URL, confirm prose and diagrams render, edit the source file, and confirm
the browser updates within 2 seconds.

### Tests for User Story 1

- [X] T024 [P] [US1] Add CLI preview contract tests in `tests/integration/preview-cli.test.ts`
- [X] T025 [P] [US1] Add browser render test for markdown and Mermaid preview in `tests/browser/preview-render.spec.ts`
- [X] T026 [P] [US1] Add browser auto-refresh test for saved markdown changes in `tests/browser/preview-refresh.spec.ts`

### Implementation for User Story 1

- [X] T027 [US1] Implement preview HTML shell in `src/preview/index.html`
- [X] T028 [US1] Implement browser preview client rendering and refresh handling in `src/preview/preview.ts`
- [X] T029 [US1] Implement default preview styles in `src/preview/preview.css`
- [X] T030 [US1] Implement preview page and document data routes in `src/server/routes.ts`
- [X] T031 [US1] Implement file watching and refresh broadcasts in `src/server/preview-events.ts`
- [X] T032 [US1] Implement `preview` CLI command in `src/cli/commands/preview.ts`
- [X] T033 [US1] Wire the `preview` command into the CLI entry point in `src/cli/index.ts`
- [X] T034 [US1] Add preview error handling for missing files, Mermaid failures, and port conflicts in `src/shared/errors.ts`

**Checkpoint**: User Story 1 is independently functional and satisfies the MVP.

---

## Phase 4: User Story 2 - Apply Document And Diagram Styling (Priority: P2)

**Goal**: A content author can provide separate stylesheets for markdown document
content and Mermaid diagrams.

**Independent Test**: Start preview mode with `examples/document.css` and
`examples/diagram.css`, then confirm document styling affects prose and diagram
styling affects only diagram render areas.

### Tests for User Story 2

- [X] T035 [P] [US2] Add CLI option tests for document and diagram stylesheet paths in `tests/integration/style-options.test.ts`
- [X] T036 [P] [US2] Add browser stylesheet separation test in `tests/browser/style-separation.spec.ts`

### Implementation for User Story 2

- [X] T037 [US2] Add document and diagram stylesheet options to preview command parsing in `src/cli/commands/preview.ts`
- [X] T038 [US2] Add StylesheetSet propagation through preview session configuration in `src/shared/config.ts`
- [X] T039 [US2] Inject document stylesheet content into preview responses in `src/server/routes.ts`
- [X] T040 [US2] Apply diagram stylesheet content only inside Mermaid render containers in `src/preview/preview.ts`
- [X] T041 [US2] Add stylesheet-specific failure messages in `src/shared/errors.ts`

**Checkpoint**: User Stories 1 and 2 both work independently.

---

## Phase 5: User Story 3 - Export From CLI Or Web (Priority: P3)

**Goal**: A content author can export the rendered document as PDF or Word from
either the CLI or the web interface.

**Independent Test**: Trigger PDF and Word exports from the CLI and web actions
for the same input file and confirm equivalent generated output documents exist.

### Tests for User Story 3

- [X] T042 [P] [US3] Add CLI export contract tests for PDF and Word commands in `tests/integration/export-cli.test.ts`
- [X] T043 [P] [US3] Add web export route tests for PDF and Word actions in `tests/integration/export-web.test.ts`
- [X] T044 [P] [US3] Add browser PDF export validation in `tests/browser/pdf-export.spec.ts`
- [X] T045 [P] [US3] Add Word export validation in `tests/integration/word-export.test.ts`

### Implementation for User Story 3

- [X] T046 [US3] Implement shared export job orchestration in `src/export/export-job.ts`
- [X] T047 [US3] Implement browser-backed PDF export in `src/export/pdf.ts`
- [X] T048 [US3] Implement Word document export from the parsed document model in `src/export/word.ts`
- [X] T049 [US3] Implement `export` CLI command in `src/cli/commands/export.ts`
- [X] T050 [US3] Add PDF and Word export web routes in `src/server/routes.ts`
- [X] T051 [US3] Add export controls to the browser preview client in `src/preview/preview.ts`
- [X] T052 [US3] Add export output path validation and errors in `src/shared/paths.ts`

**Checkpoint**: User Stories 1, 2, and 3 all work independently.

---

## Phase 6: User Story 4 - Publish Mermaid Images For LinkedIn (Priority: P4)

**Goal**: A content author can generate one local PNG image per Mermaid diagram for
LinkedIn upload.

**Independent Test**: Run publish mode against `examples/sample.md` and confirm
the output directory contains exactly one non-empty PNG per Mermaid diagram.

### Tests for User Story 4

- [X] T053 [P] [US4] Add CLI publish contract tests in `tests/integration/publish-cli.test.ts`
- [X] T054 [P] [US4] Add web publish route tests in `tests/integration/publish-web.test.ts`
- [X] T055 [P] [US4] Add browser PNG generation validation in `tests/browser/publish-png.spec.ts`
- [X] T056 [P] [US4] Add no-diagrams publish behavior test in `tests/integration/publish-empty.test.ts`

### Implementation for User Story 4

- [X] T057 [US4] Implement browser-backed Mermaid PNG generation in `src/export/publish-png.ts`
- [X] T058 [US4] Implement `publish` CLI command in `src/cli/commands/publish.ts`
- [X] T059 [US4] Add publish diagram web route in `src/server/routes.ts`
- [X] T060 [US4] Add publish controls and result display to the browser preview client in `src/preview/preview.ts`
- [X] T061 [US4] Add deterministic diagram PNG filename generation in `src/shared/paths.ts`
- [X] T062 [US4] Add no-diagrams and diagram-render failure messages in `src/shared/errors.ts`

**Checkpoint**: All user stories are independently functional.

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Documentation, validation, and release readiness after all selected
user stories are complete.

- [X] T063 [P] Update user-facing usage documentation in `README.md`
- [X] T064 [P] Add quickstart validation script in `scripts/validate-quickstart.sh`
- [X] T065 Run full quickstart validation and record any manual gaps in `specs/001-markdown-publishing/quickstart.md`
- [X] T066 [P] Add generated output cleanup helpers in `scripts/clean-artifacts.sh`
- [X] T067 Review privacy and local-only behavior against the constitution in `.specify/memory/constitution.md`
- [X] T068 Run all unit, integration, and browser tests through npm scripts in `package.json`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies; can start immediately.
- **Foundational (Phase 2)**: Depends on Setup completion; blocks all user stories.
- **User Story 1 (Phase 3)**: Depends on Foundational; provides the MVP.
- **User Story 2 (Phase 4)**: Depends on Foundational and integrates with preview behavior from US1.
- **User Story 3 (Phase 5)**: Depends on Foundational and benefits from US1/US2 rendered preview behavior.
- **User Story 4 (Phase 6)**: Depends on Foundational and Mermaid rendering from US1.
- **Polish (Phase 7)**: Depends on all selected user stories.

### User Story Dependencies

- **US1 Preview Markdown Locally**: Required MVP; no dependency on other user stories after Foundation.
- **US2 Apply Document And Diagram Styling**: Can be implemented after Foundation, but final validation should run with US1 preview.
- **US3 Export From CLI Or Web**: Can be implemented after Foundation, but final validation should compare with US1/US2 rendered output.
- **US4 Publish Mermaid Images For LinkedIn**: Can be implemented after Foundation, but final validation uses US1 Mermaid rendering behavior.

### Within Each User Story

- Validation tasks come before implementation tasks.
- Model and shared service changes come before command, route, and UI wiring.
- CLI and web paths must use shared services rather than separate implementations.
- Each story checkpoint must pass before moving to lower-priority stories unless work is intentionally parallelized.

## Parallel Opportunities

- Setup tasks T003-T010 can run in parallel after T001/T002 ownership is clear.
- Foundational tasks T012-T013 and T022-T023 can run in parallel with other foundation files that do not share paths.
- US1 validation tasks T024-T026 can be authored in parallel.
- US2 validation tasks T035-T036 can be authored in parallel.
- US3 validation tasks T042-T045 can be authored in parallel.
- US4 validation tasks T053-T056 can be authored in parallel.
- Polish tasks T063-T064 and T066 can run in parallel.

## Parallel Example: User Story 1

```bash
# Author US1 validation in parallel:
Task: "T024 Add CLI preview contract tests in tests/integration/preview-cli.test.ts"
Task: "T025 Add browser render test for markdown and Mermaid preview in tests/browser/preview-render.spec.ts"
Task: "T026 Add browser auto-refresh test for saved markdown changes in tests/browser/preview-refresh.spec.ts"
```

## Parallel Example: User Story 3

```bash
# Author export validations in parallel:
Task: "T042 Add CLI export contract tests for PDF and Word commands in tests/integration/export-cli.test.ts"
Task: "T043 Add web export route tests for PDF and Word actions in tests/integration/export-web.test.ts"
Task: "T044 Add browser PDF export validation in tests/browser/pdf-export.spec.ts"
Task: "T045 Add Word export validation in tests/integration/word-export.test.ts"
```

## Implementation Strategy

### MVP First (US1 Only)

1. Complete Phase 1: Setup.
2. Complete Phase 2: Foundational infrastructure.
3. Complete Phase 3: Preview Markdown Locally.
4. Stop and validate preview render plus auto-refresh before export or publish work.

### Incremental Delivery

1. Deliver US1 preview MVP.
2. Add US2 stylesheet separation.
3. Add US3 PDF and Word export from CLI and web.
4. Add US4 publish-mode PNG generation.
5. Run Phase 7 quickstart and privacy validation.

### Task Count Summary

- Total tasks: 68
- Setup: 10
- Foundational: 13
- US1 Preview Markdown Locally: 11
- US2 Apply Document And Diagram Styling: 7
- US3 Export From CLI Or Web: 11
- US4 Publish Mermaid Images For LinkedIn: 10
- Polish: 6

## Notes

- [P] tasks touch different files and can run in parallel when dependencies are satisfied.
- Story labels map directly to the prioritized user stories in `spec.md`.
- Every story includes validation before implementation work.
- Commit after each phase or logically complete story checkpoint.
