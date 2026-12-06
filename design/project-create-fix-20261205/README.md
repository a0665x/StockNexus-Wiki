# Project folder-first creation — 2026-12-05

Selecting a folder previously left the required project name empty, silently disabling **Create and upload**. The creation view also hid all LLM controls. Personal-document settings retained a news-date display filter that did not apply to these files.

Folder selection now fills a blank name from the root folder; individual files use the first filename. Explicit names are preserved. The primary action explains missing names, missing or invalid files, directory enumeration and upload readiness. Selection still only stages files; the user submits the upload separately. Folder drag/drop enumerates every directory-reader batch and retains nested relative paths.

LLM model selection, refresh and processing settings remain visible on the left during creation. Worker selection survives the empty-project/upload transition. An offline model service blocks processing, but permits project creation and file management. The personal-document dialog no longer contains news-period or publication-proximity filters. Supported formats and limits remain PDF/TXT/Markdown and 64 MiB per file.

- **6 upload DOM scenarios** pass, including folder-first creation with no name, offline models, refresh, retained worker selection, multi-batch directory drag/drop and no implicit model requests. Existing Project and selection suites also pass (3 Node test files total).
- **[11 Chromium checkpoints](upload-checkpoints.json)** pass with real HTTP, SQLite, file APIs and browser drag/drop. The native picker is intercepted through CDP and receives files with `DOM.setFileInputFiles`; this does not claim visual inspection of an OS desktop dialog. The external model bridge is intentionally unavailable.
- Folder-first creation, personal-document settings and nested folder drop screenshots were reviewed. Screenshots remain local and are excluded from the Git handoff; the JSON checkpoints above are included.
- **[9 existing Project/Wiki checkpoints](project-checkpoints.json)** pass in a completed sequential run: graph selection/Chat, L1/L2 freshness and isolation, incremental changes, cancellation/retry and restored responsive layout. An earlier concurrent run ended with SIGTERM after 7 checkpoints; that incomplete run is not counted as a pass.

Existing Project/Wiki regression and local deployment are recorded in [CURRENT_STATE](../../spec/CURRENT_STATE.md); replay commands are in [TESTING](../../spec/TESTING.md). No production files or model inference are used for acceptance. Pending files remain in the current browser tab until submission and must be selected again after a refresh.

[Deployment verification](deployment.json): one healthy local container, existing data mount retained, 15 served assets match checkout, no active tasks. The model bridge remains unavailable; the upload workflow is usable, while actual LLM processing has not been verified. Image: `sha256:528d44314aa4a9e80f00b875ad0c9a68ecdba21850848b40d2791ae08c14b223`.
