<p align="right"><strong>English</strong> · <a href="README.md" lang="zh-Hant">繁體中文</a></p>

# StockNexus operation guide

[Open the English interactive guide](https://a0665x.github.io/StockNexus-Wiki/guide/en.html#dataflow) · [Static dataflow](media/dataflow-en.svg) · [Main README](https://github.com/a0665x/StockNexus-Wiki/blob/main/README.md)

GitHub Pages hosts the online guide without any installation or local service. The original illustration in the GitHub README links here, where the interactive features run. The local workbench still serves `/guide/en.html`, and you can open `en.html` directly in a browser for offline reading without a model or network connection.

Choose a step or use Previous / Next. The full-page image shows where the control lives; the detail view magnifies the same location. Zoom with ＋ / −, scroll nearby content or open the full screenshot. Follow the data opens the native Archify diagram; click a node to return to its screenshot step. The language links preserve your current step or dataflow view. Both languages have their own screenshots of the real interface.

## Controls and data boundaries

| Location | Controls or action | Effect |
| --- | --- | --- |
| Custom documents → Project dropdown | Create, open, choose a folder | Sync into a separate Project; list pending work first |
| Processing settings | Shared worker pool 1–10, default 5; cross-file checks; candidate count | Apply on the next document-graph run, not one worker per PDF |
| Model and Start | Review additions, changes and pending removals | Build the document graph; do not automatically build L1 |
| Document knowledge trees | Hover over the bar; expand file details | Stripes: ready; dots: unfinished; solid: newly added |
| Multilevel exploration and galaxy glow | Depth, branches, cross-file exploration, brightness | Exploration changes selection / Agent scope; glow changes appearance; no AI call |
| Source and relations / Chat Agent | Verify both quotes, select a tree, send a question | Shared topics differ from support / contradiction; sending a question calls the model |
| LLM Wiki → Project → L1 | Completed files, model, start compilation | Document viewpoints and AI categories, separate from news |
| LLM Wiki → Project → L2 | Question, optional news L1 versions, start research | Project L1 plus selected news L1; pinned references, no source DB writes |
| 3D news → search / edge settings | Stock, dates, time and similarity rules | Maintain stock news and links independently of Project documents |
| LLM Wiki → News | Stock, processing scope, model, start | Maintain news L1, which Project L2 can cite |

## Screenshot and validation scope

- Actual application UI in Chromium, captured at 1600 × 1000 in Traditional Chinese and English.
- PDFs, news and model responses are isolated teaching fixtures. No private files, production databases, credentials or paid model output are published. This is not a live-model validation report.
- `media/captures.json` and `media/en/captures.json` record the source revision, selectors, viewport and focus bounds. `captures.js` and `captures.en.js` load the same data offline.
- `/tmp/stocknexus-guide-*` paths belong to the capture environment; they are not paths you should enter. “Teaching model (fixture)” is not a product model you need to install.
- `dataflow.html` and `dataflow-en.html` are unmodified native Archify outputs. Candidates and compact validation records live in `source/`. The surrounding HTML pages provide screenshot navigation and magnification.

## Refresh the guide

GitHub Pages publishes the `docs/` folder from `main` using its built-in branch publishing. Updates pushed to `main` automatically refresh the online guide under `/guide/`. `docs/.nojekyll` keeps the files static. The site contains the public guide, reference media and API documentation; the application, personal databases and model services are not published. No separate publishing branch or custom workflow is needed.

From the repository root, using Chrome / Chromium, `websocket-client` and `pdftotext` as in the existing browser BDD:

```bash
python scripts/capture_operation_guide.py --language zh
python scripts/capture_operation_guide.py --language en
python -m unittest discover -s tests -p 'test_operation_guide.py'
PYTHONPATH=.:tests python tests/browser_operation_guide.py --language zh
PYTHONPATH=.:tests python tests/browser_operation_guide.py --language en
```

Captures are regenerated in `docs/guide/media/` and its `en/` subfolder using temporary SQLite databases and PDFs. Keep `steps.zh-TW.js` and `steps.en.js` aligned when updating the workflow, then rerun browser verification. The guide only reads teaching assets; it has no buttons that start a model or modify production data.

README previews are screenshots of the actual guide. Do not edit screenshots to imply unimplemented features. Regenerate native diagrams from `source/dataflow.json` or `source/dataflow-en.json` using the declared output path and Archify finalize, then copy the result, export SVG and update the validation record.
