<p align="right"><strong>English</strong> · <a href="README.zh-TW.md" lang="zh-Hant">繁體中文</a></p>

# <img src="dist/stocknexus-wiki.png" alt="StockNexus Wiki" width="420">

An open-source stock research workbench for news graphs, evidence-linked AI viewpoints, and multi-agent debates.

## Product demo

<a href="https://a0665x.github.io/StockNexus-Wiki/demo/?v=13"><img src="docs/media/product-demo-en-poster.jpg" width="760" alt="Watch the 92-second StockNexus Wiki product demo"></a>

**[▶ Watch demo](https://a0665x.github.io/StockNexus-Wiki/demo/?v=13)**

## What does it help you do?

- **Cut through news overload.** Collect articles from Google News RSS, Yahoo News and Massive, remove duplicates, and explore related coverage together in the news graph.
- **Compare conflicting arguments.** Use AI to compare sources and organize the evidence for and against a claim, along with the conditions under which it holds.
- **Build on earlier research.** The shared Wiki (L1) keeps viewpoints, classifications and citations for each stock. Incremental updates preserve earlier revisions so you can see what changed.
- **Investigate your own questions.** A custom study (L2) draws on the relevant parts of the L1 graph. You can ask how AI demand affects margins and reuse the same evidence for a separate question about capital spending.
- **Ask about connections you discover.** Select an article or a Wiki viewpoint and ask the Chat Agent to explain the connection using the current selection and its citations.

## Suggested ways to use StockNexus

1. **Turn remaining tokens into a reusable Wiki.** When you're close to your Codex limit or another service's token allowance is about to reset, pick one stock and a few recent articles. Run an incremental L1 update, check the citations, and use the saved viewpoints as a starting point next time.
2. **Collect examples for a local LLM.** Start with L1 viewpoints whose source material you have permission to reuse. Pair each claim with supporting evidence, counterevidence and citations. Verify each example against the articles and set some aside for evaluation before training.
3. **Put a headline to the test in the Debate Arena.** Turn a doubtful claim into a question like “Does Starship Flight 16 change the outlook for SpaceX by year-end?” Compare both sides' closing arguments, then open *The Arena Ledger* to see which claims the reviewers found insufficiently supported.

**LLM Wiki · 3D news graph · Debate Arena · The Arena Ledger** — Scroll horizontally to browse. Select any screenshot to see it at full size.

<pre><a href="dist/webui_1.png"><img src="dist/webui_1.png" width="410" alt="NVDA viewpoints, citations and timeline in LLM Wiki"></a>  <a href="dist/webui_2.png"><img src="dist/webui_2.png" width="410" alt="3D news graph with a selected NVDA story"></a>  <a href="docs/media/arena-closing.jpg"><img src="docs/media/arena-closing.jpg" height="206" alt="Round four of the Starship Flight 16 debate with both sides presenting closing arguments"></a>  <a href="docs/media/arena-ledger.jpg"><img src="docs/media/arena-ledger.jpg" height="206" alt="The Arena Ledger showing the reviewers’ votes and findings on eight claims"></a></pre>

[![Original research-flow illustration. Click to explore the interactive dataflow.](docs/media/stocknexus-architecture-en.png)](https://a0665x.github.io/StockNexus-Wiki/guide/en.html#dataflow)

Click the illustration to explore the interactive dataflow and controls online—no installation or local service needed.

## Quick start

On Linux, install Git, Bash, Python 3.10+, Docker Engine and Docker Compose with `up --wait` support. Start Docker and check that your account can run `docker info`. Use a browser with WebGL enabled.

```bash
git clone https://github.com/a0665x/StockNexus-Wiki.git
cd StockNexus-Wiki
./run.sh up
```

Keep the default `data/` folder or choose another location, confirm startup and open the [local workbench](http://127.0.0.1:8765/). Docker uses port 8765. Check the service with `./run.sh status` and stop it with `./run.sh down` to keep your data.

**Try your first search.** A new database starts empty. Enter `NASDAQ:NVDA`, choose the past week, select only Google News RSS and run the search. Google News and regional Yahoo coverage via Google RSS work without a key. Massive requires an API key.

**For Chat, AI processing or the host folder picker**, install Node.js 20+ and npm on the same computer. Run these commands from the repository root. Skip the login step if you only need the folder picker or are already signed in to Codex. The Docker image includes Poppler for PDF extraction.

```bash
./run.sh chat setup
npx --no-install codex login
./run.sh up
./run.sh chat status
```

Look for `Chat: running` and refresh the workbench. For a one-time upload, expand **Import files from another device** and clear **Monitor a folder on the service computer**.

**Codex models** come from the signed-in host account. Chat, Wiki, Projects, documents and Arena share its visible catalog. After pulling changes, run `./run.sh up` and reload the page. If startup reports a Codex version mismatch, run `./run.sh chat setup` when jobs are idle, then `./run.sh up` again. The next catalog request after five minutes checks for new models. You can inspect [the local model list](http://127.0.0.1:8765/api/wiki/models) without starting a model turn.

## Research a stock

1. **Explore the news.** Choose a stock and date range. Open a story in the 3D graph to inspect the rule behind a connection and read the original source.
2. **Build shared viewpoints (L1).** Open **LLM Wiki** for that stock and select **Start processing**. Each viewpoint keeps its citations and revision history. In graph mode, 1, 3, 5 or 10 workers can take different news trees. Expand progress to see which tree each worker is processing.
3. **Inspect a viewpoint.** Use the category filter to find a group of viewpoints. Open a node to see its claims, events and citations, then read the articles that support or challenge it.
4. **Ask a research question (L2).** Open **Research question · L2** and ask, for example, “Which reports support or challenge the claim that data-center demand is improving margins?” L2 retrieves relevant L1 viewpoints and evidence for the selected period.
5. **Compare the layers.** Switch between **L1**, **L2** and **L1+L2**. Follow a conclusion back to its shared viewpoints and sources, or ask a follow-up in the Chat Agent panel.
6. **Save and follow changes.** Choose **Pinned snapshot** to preserve the study as it stands, or **Track updates** to follow changes in its evidence and compare versions.

## Keep your data and research

- News and Wiki data are stored locally in SQLite by stock, including sources, relationships and revision history.
- The news graph cache lets you reuse earlier work when you change the display limit, switch sources or reopen the page.
- Save a news graph snapshot to return to an exploration, export the graph as JSON, or share the Wiki as Markdown. Saved Chat Agent conversations can also be reopened.

## Import your own documents

1. Open **3D custom documents**, select **＋New project** in the Project dropdown, name it and choose a folder on the **service computer**. Reopen existing projects from the same dropdown. Uploads from other devices are one-time copies, without ongoing remote-folder monitoring.
2. Review additions, modifications and pending removals. Choose the model and processing settings, then **Start / Update document graph**. Passage, section and cross-PDF semantic links appear incrementally. This does not start Wiki processing.
3. Switch to **LLM Wiki → Project → L1**, select the same Project and explicitly start document viewpoint classification. Available completed documents can be used first. Project and news classifications remain separate.
4. Switch to **L2**, enter a question and optionally select published **news L1 versions**. Start research to retrieve relevant viewpoints from Project L1 plus those pinned news publications. Source news DBs are not rewritten.
5. Select a document root, section or passage to scope a tree, branch or multilevel exploration. Verify original citations, then discuss the displayed selection with **Chat Agent**. Highlighted cross-PDF exploration nodes are included in that scope.

Each Project owns its originals and results. Folder monitoring lists changes; AI runs only when explicitly started. Background status checks adapt to activity, running jobs and idle time; a status refresh does not start new Wiki work.

The [JSONL import skill](skills/stocknexus-document-import/) and [import format reference](spec/DOCUMENT_IMPORT.md) remain available for advanced imports. Use the Project workflow for everyday PDF research.

## Connect your own agent over HTTP

Start the server and give your agent the [plain-text API reference](http://127.0.0.1:8765/docs/agent.txt), [workflow catalog](http://127.0.0.1:8765/api/agent/workflows) and [OpenAPI contract](http://127.0.0.1:8765/openapi.json). All three are available without JavaScript. The [Agent guide](docs/AGENT_API.md) includes runnable HTTP examples, job tracking, model usage and an isolated end-to-end test.

```text
Use http://127.0.0.1:8765. Read /api/agent/workflows and /openapi.json.
Follow the evidence workflow for NASDAQ:NVDA over the last seven days.
Check the exact instrument in the catalog first. Use cached data only.
Return source links, L1 citations, saved L2 run IDs and missing coverage.
Do not download data, change settings, start jobs or call models.
```

## Use the bundled skills with an AI agent

Open this repository in an AI agent that can read local files and access your StockNexus server. Paste one of the prompts below; each names the skill file to read, so no separate skill installation is required. Replace the example stock, server URL and folder paths as needed. The online guide is a demonstration; it does not run these prompts or access your local data.

| Skill | Use it for | What you need |
| --- | --- | --- |
| [stocknexus-research-api](skills/stocknexus-research-api/SKILL.md) | Read cached stock news, related reports, prices and existing L1/L2 evidence, with citations and dates | A running server with the relevant data already collected; missing data is reported, not fetched automatically |
| [stocknexus-document-import](skills/stocknexus-document-import/SKILL.md) | Prepare and validate `records.jsonl`, preserving document hierarchy and supported content links | Local input files; preparation can run without the server. PDF/Word/OCR extraction needs suitable tools in the agent environment |

**Research existing evidence — paste into your external AI agent:**

```text
Read skills/stocknexus-research-api/SKILL.md and follow it.
Use http://127.0.0.1:8765 and confirm NVIDIA's exact identifier in the catalog.
Summarize the last 7 days of cached news and any available price movement.
Compare supporting and opposing evidence from existing L1 viewpoints and saved L2 studies.
State the observation window, source dates, original links and viewpoint/revision IDs.
Distinguish a saved study's evidence cutoff from newer reports; report missing coverage.
Only read existing data: do not fetch news, start model jobs or save new research.
```

**Prepare a document import — paste into your external AI agent:**

```text
Read skills/stocknexus-document-import/SKILL.md and follow it.
Prepare /path/to/research for import and save /path/to/export/records.jsonl.
Preserve the originals, folder/heading hierarchy and page or line references.
Keep unknown publication dates unknown. Add content links only when supported by
the original passages, with a reason and location; report unreadable or skipped files.
Run the bundled validator and return the validated file and coverage summary.
Prepare the export only; do not import it into a DB or generate L1/L2 viewpoints.
```

For this advanced JSONL route, open [the local import page](http://127.0.0.1:8765/documents), select the file and preview it before importing. It creates a document collection; it does not create or monitor a Project folder. Use **3D custom documents → New project** for that workflow.

**Discuss a selection — paste into the workbench's Chat Agent after selecting graph nodes:**

```text
Explain the connections within my current selection. State the selection scope and
dates, compare supporting and opposing evidence, and cite the original passages or
news articles. Separate reported facts from inference and identify missing evidence.
```

## Reference

[Startup and service commands](spec/RUNTIME.md) · [Data migration and backups](spec/DATA_MERGE.md) · [Wiki and research layers](spec/RESEARCH_LAYERS.md) · [API](docs/API.md) · [Project map](spec/PROJECT_MAP.md)
