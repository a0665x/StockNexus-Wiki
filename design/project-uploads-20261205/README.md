# Project uploads — 2026-12-05

[Contract and proposed Wiki flow](../../spec/references/unified-wiki-source-plan.md). This change implements native file/folder selection and upload management. It does not implement the proposed full single-renderer Wiki merger or a new LLM preprocessing stage.

- 15 Python Project/HTTP tests pass: existing upload/storage, origin/path boundaries, idempotent creation and pinned historical originals.
- 4 new DOM scenarios pass: cancel/no writes, invalid/empty files, successful files retained on failure, retry only failures, destination ownership across navigation/picker response, and upload with no model service. Existing Project DOM race/source/draft suite passes.
- [7 upload browser checkpoints](upload-checkpoints.json): real Chromium, HTTP and SQLite. Native file chooser requests are captured through CDP, selected file delivery is via `DOM.setFileInputFiles`; this verifies the native browser picker path but does not inspect a desktop OS dialog. Drag/drop uses Chromium input events. The model bridge is deliberately unavailable throughout; no inference runs.
- [8 existing linked-Project checkpoints](linked-project-checkpoints.json) pass through the advanced server-folder option, including model fixtures, L1/L2 freshness, incremental processing, cancellation, source isolation and language/layout checks.
- Source/format checks: Node syntax, Python AST, spec links and diff whitespace. Staged uploads, partial failure and the 420px file manager screenshots were reviewed. Screenshots remain local and are excluded from the Git handoff; the JSON checkpoints above are included.

The first narrow layout compressed the file list into a small scroll area; the final layout stacks files, graph and reader vertically and checks file-panel height plus horizontal overflow. Browser reloading retains uploaded files; unsubmitted or failed File objects must be selected again after reload. Upload progress is file-level, not byte-level. PDF/TXT/Markdown uploads save raw originals; extraction/model validation still occurs when explicitly building the document graph.

Deployment is recorded in [CURRENT_STATE](../../spec/CURRENT_STATE.md). No production model work or source DB migration is part of this verification.
