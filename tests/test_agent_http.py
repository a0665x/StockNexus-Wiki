"""Exercise the public Agent catalog against an isolated HTTP server and real stores.

Run with python3 -m pytest -q tests/test_agent_http.py. No user DB, credentials,
providers or model requests. Only the external adapters are deterministic.
"""

import datetime as dt
import hashlib
import json
import shutil
import subprocess
import tempfile
import threading
import time
import unittest
import uuid
from pathlib import Path
from unittest.mock import patch
from urllib.error import HTTPError
from urllib.parse import urlencode, quote
from urllib.request import Request, urlopen

import server

try:
    from jsonschema import Draft202012Validator
except ImportError:
    Draft202012Validator = None

from news_atlas.document_jobs import DocumentJobs
from news_atlas.graph_storage import GraphRepository
from news_atlas.project_host import HostFolders
from news_atlas.projects import Projects
from news_atlas.providers import Batch
from news_atlas.wiki.compiler import WikiService
from test_document_pdf import pdf_fixture
from test_research import fusion
from test_server import row
from test_wiki import proposal

STOCK = "NASDAQ:TSLA"
MODEL = "fixture-sol"


def segment(root, path, body=None):
    if path == "/wiki/models":
        return {"models": [{"id": MODEL}], "default_model": MODEL}
    if path == "/documents/cancel":
        return {"cancelled": True}
    return {
        "groups": [
            {"end": len(body["passages"]) - 1, "title": "Growth", "topics": ["Demand"], "instruments": []}
        ],
        "relations": [],
    }


class Handler(server.Handler):
    def log_message(self, *args):
        pass


class AgentHTTP(unittest.TestCase):
    exercised = set()
    expected = set()

    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)
        self.data = self.root / "data"
        self.allowed = self.root / "allowed"
        self.allowed.mkdir()
        repo = GraphRepository(self.data / "news-atlas.sqlite3")
        self.http = server.ThreadingHTTPServer(("127.0.0.1", 0), Handler)
        self.addCleanup(self.http.server_close)
        self.http.store = repo
        self.wiki = self.http.wiki = WikiService(repo, runner=self.runner, start_worker=False)
        self.addCleanup(self.wiki.close)
        self.folders = HostFolders(self.data, [self.allowed])
        self.wiki.bridge_request = self.bridge
        self.projects = self.http.projects = Projects(
            self.data, roots=[self.allowed], wiki=self.wiki, start_worker=False
        )
        self.addCleanup(self.projects.close)
        self.http.document_jobs = DocumentJobs(self.data, start_worker=False, segment=segment)
        self.addCleanup(self.http.document_jobs.close)
        self.base = "http://127.0.0.1:" + str(self.http.server_port)
        threading.Thread(target=self.http.serve_forever, kwargs={"poll_interval": 0.02}, daemon=True).start()
        self.addCleanup(self.http.shutdown)
        with urlopen(self.base + "/openapi.json", timeout=5) as f:
            self.spec = json.load(f)
            self.paths = self.spec["paths"]
        with urlopen(self.base + "/api/agent/workflows", timeout=5) as f:
            self.ops = json.load(f)["operations"]
        self.expected.update(self.ops)
        self.token = None

    def runner(self, store, job, article, context):
        task = job["payload"].get("operation")
        if task == "research_fusion":
            return {"proposal": fusion(article["research_bundle"])}
        if task == "compare_viewpoints":
            return {
                "proposal": dict(
                    verdict="similar", reason="Same evidence", summary="Same period", citations=["1.1", "2.1"]
                )
            }
        value = proposal(article)
        value["nodes"][0]["summary"] = article["title"]
        if article.get("summary"):
            value["nodes"][0]["citations"] = [
                dict(revision_id=article["revision_id"], field="summary", quote=article["summary"])
            ]
        return {"proposal": value}

    def bridge(self, path, body=None, **kwargs):
        if path == "/projects/folders":
            return self.folders.handle(body)
        if path in ("/projects/semantic", "/wiki/models"):
            return segment(self.data, path, body)
        return {"relations": [], "wiki_ready": True}

    def check_json(self, name, schema, value):
        if Draft202012Validator is None:
            return
        validator = Draft202012Validator(dict(schema, components=self.spec["components"]))
        error = next(validator.iter_errors(value), None)
        if error:
            self.fail(f"{name} {error.json_path}: {error.message[:220]}")

    def call(self, name, body=None, *, path_id=None, **params):
        route = self.ops[name]
        method, path = route["method"], route["path"]
        op = self.paths[path][method.lower()]
        query = {item["name"]: item for item in op.get("parameters", []) if item["in"] == "query"}
        self.assertLessEqual(set(params), set(query), name)
        self.assertLessEqual({p for p in query if query[p].get("required")}, set(params), name)
        if path_id is not None:
            path = path.replace("{id}", quote(path_id, safe=""))
        if params:
            path += "?" + urlencode(params)
        headers = {"Origin": self.base}
        if op.get("security"):
            headers["Authorization"] = "Bearer " + self.token
        if body is not None:
            headers["Content-Type"] = next(iter(op["requestBody"]["content"]))
            if not isinstance(body, bytes):
                self.check_json(name, op["requestBody"]["content"][headers["Content-Type"]]["schema"], body)
                body = json.dumps(body).encode()
        try:
            with urlopen(Request(self.base + path, body, headers, method=method), timeout=15) as f:
                self.assertIn(str(f.status), op["responses"], name)
                media = f.headers.get_content_type()
                self.assertIn(media, op["responses"][str(f.status)]["content"], name)
                schema = op["responses"][str(f.status)]["content"][media]["schema"]
                raw = f.read()
        except HTTPError as e:
            self.fail((name, e.code, e.read()[:350]))
        value = raw
        if media == "application/json":
            value = json.loads(raw)
            self.check_json(name, schema, value)
        elif media == "application/x-ndjson":
            value = [json.loads(line) for line in raw.splitlines() if line]
            for event in value:
                self.check_json(name, schema, event)
        self.exercised.add(name)
        return value

    def acquire(self):
        day = dt.datetime.now(dt.timezone.utc).date() - dt.timedelta(days=1)
        article = row(day=str(day), title="Tesla demand rises")
        query = dict(instrument=STOCK, start=str(day), end=str(day), sources=["massive"])
        batch = Batch(rows=[article], windows=[(str(day), str(day + dt.timedelta(days=1)), "complete")])
        with patch("news_atlas.search.acquire", return_value=batch):
            self.assertEqual(self.call("search_news_stream", query)[-1]["type"], "done")
            self.assertFalse(self.call("search_news_result", query)["partial"])
        return query, article

    def test_news_graph_and_workspace(self):
        call = self.call
        for name in (
            "get_status",
            "get_data_schema",
            "get_capabilities",
            "agent_workflows",
            "background_tasks",
        ):
            self.assertTrue(call(name))
        call("remember_massive_key", {"key": "test-only"})
        call("forget_massive_key")
        query, article = self.acquire()
        self.assertFalse(call("read_cached_graph", query)["coverage"]["massive"]["missing_ranges"])
        self.assertTrue(call("read_database_catalog")["instruments"])
        for name in ("read_database_news", "read_database_prices", "read_database_l1", "read_database_l2"):
            call(name, instrument=STOCK)
        call("read_database_related", instrument=STOCK, id=article["id"])
        call("get_article_observations", path_id=article["id"])
        with patch(
            "news_atlas.price_lens.fetch", return_value=b'{"status":"OK","adjusted":true,"results":[]}'
        ):
            call("price_lens", {"ticker": "TSLA", "articles": [article], "massive_key": "fixture"})
        call("list_channels")
        channel = call("save_channel", {"name": "EV", "keywords": ["Tesla"]})["channel"]
        call("classify_articles", {"articles": [article]})
        call("delete_channel", path_id=channel["id"])
        rows = call("normalize_articles", {"articles": [dict(article, provider="massive")]})["articles"]
        graph = call("build_graph", {"articles": rows})
        self.assertTrue(call("filter_graph", {"graph": graph})["articles"])
        self.assertTrue(call("explore_graph", {"graph": graph, "query": "Tesla"})["roots"])
        self.assertTrue(call("aggregate_timeline", {"graph": graph})["buckets"])
        groups = {"massive": graph["source_graphs"]["massive"]}
        call("preview_graph", {"source_graphs": groups})
        snapshot = dict(source_graphs=groups, view=dict(sources=["massive"], separate=False))
        call("validate_view", snapshot)
        saved = call("save_snapshot", snapshot)
        self.assertTrue(call("list_snapshots")["snapshots"])
        self.assertEqual(call("get_snapshot", path_id=saved["id"])["view"]["sources"], ["massive"])
        call("save_workspace", dict(section="wiki", value={"instrument": STOCK}))
        self.assertEqual(call("read_workspace")["wiki"]["instrument"], STOCK)

    def test_wiki_research_and_revision(self):
        call = self.call
        self.acquire()
        stock = {"instrument": STOCK}
        call("wiki_get_status")
        model = call("wiki_get_models")["models"][0]["id"]
        scope = dict(**stock, model=model, scope="global", news_db=True)
        call("wiki_post_range-counts", scope)
        plan = call("wiki_post_plan", scope)
        job = call("wiki_post_jobs", {"plan_id": plan["plan_id"]})
        self.wiki.tick()
        status = call("wiki_get_jobs", **stock)["jobs"][0]
        self.assertEqual((status["id"], status["status"]), (job["job_id"], "completed"))
        graph = call("wiki_get_graph", **stock)
        version = graph["version"]
        nodes = call("read_versioned_graph", **stock, version=version)["items"]
        claim = next(n["id"] for n in nodes if n["kind"] == "Claim")
        opinion = call("wiki_get_node", **stock, id=claim, version=version)
        revision = opinion["citations"][0]["article_revision_id"]
        call("wiki_get_article", **stock, id=revision)
        self.assertIn(STOCK, call("wiki_get_markdown", **stock, version=version)["markdown"])
        self.assertFalse(call("read_research_availability", **stock)["busy"])
        task = call("write_research_query", dict(**stock, query="需求", model=model))
        self.wiki.tick()
        result = call("read_research_job", **stock, id=task["job_id"])
        self.assertEqual(result["status"], "completed")
        run = result["payload"]["run_id"]
        call("read_research_runs", **stock)
        call("read_research_run", **stock, id=run)
        self.assertTrue(call("read_database_l2", **stock, id=run)["bundle"]["opinions"])
        lens = call("write_research_save", dict(**stock, run_id=run, mode="live"))
        self.assertEqual(call("read_research_lenses", **stock)["lenses"][0]["id"], lens["id"])
        refs = [item["ref"] for item in call("read_comparison_candidates", **stock)["items"]][:2]
        compare = call("compare_saved_viewpoints", dict(**stock, refs=refs, model=model))
        self.wiki.tick()
        job = call("read_research_job", **stock, id=compare["job_id"])
        self.assertEqual(job["status"], "completed", job.get("error"))
        comparison = call("read_comparison", **stock, id=job["payload"]["comparison_id"])
        self.assertEqual(comparison["result"]["verdict"], "similar")
        call("read_comparisons", **stock)
        taxonomy = call("read_research_taxonomy", **stock)
        call("write_research_candidate", dict(**stock, text="New trend", facet="topic"))
        call(
            "write_research_taxonomy",
            dict(**stock, expected_revision=taxonomy["revision_id"], terms=taxonomy["terms"]),
        )
        call("write_research_refresh", dict(**stock, lens_id=lens["id"], expected_revision=lens["revision"]))
        call(
            "write_research_source-status",
            dict(**stock, revision_id=revision, status="corrected", reason="New release"),
        )
        self.assertEqual(call("read_versioned_graph", **stock, version=version)["items"], nodes)

    def test_maintenance(self):
        call = self.call
        self.acquire()
        scope = dict(instrument=STOCK, model=MODEL, scope="global", news_db=True)
        self.assertEqual(call("wiki_post_apply", scope)["status"], "saved")
        call("wiki_post_configure", dict(instrument=STOCK, enabled=False))
        plan = call("wiki_post_plan", scope)
        job = call("wiki_post_jobs", {"plan_id": plan["plan_id"]})
        call("wiki_post_cancel", dict(instrument=STOCK, job_id=job["job_id"]))
        call("wiki_post_resume", {"instrument": STOCK})
        call("wiki_post_stop", {"instrument": STOCK})
        self.assertFalse(call("wiki_get_jobs", instrument=STOCK)["config"]["enabled"])

    @unittest.skipUnless(shutil.which("pdftotext"), "Poppler required for PDF integration")
    @patch("news_atlas.document_processing.bridge", segment)
    def test_pdf_and_background_draft(self):
        call = self.call
        pdf = pdf_fixture()
        query = {"collection": "demo", "source": "reports"}
        draft = call("prepare_document_pdf", pdf, collection="demo", filename="review.pdf")
        original = call("read_original_pdf", collection="demo", sha256=hashlib.sha256(pdf).hexdigest())
        self.assertEqual(original, pdf)
        rows = draft["records"]
        passage = next(r for r in rows if r["kind"] == "passage")
        model = call("document_semantic_models")["models"][0]["id"]
        grouped = call("segment_document_passages", dict(model=model, records=[passage]))
        self.assertEqual(grouped["records"][0]["text"], passage["text"])
        call("cancel_document_segmentation", {"job_id": "test"})
        job = call("start_document_job", dict(**query, model=model, records=rows))
        key = {"id": job["id"]}
        call("document_job_cancel", key)
        self.assertEqual(call("list_document_jobs", **key)["status"], "cancelled")
        call("start_document_job", {"job_id": job["id"]})
        self.http.document_jobs.process(job["id"])
        result = call("list_document_jobs", **key)
        self.assertEqual(result["status"], "completed")
        raw = ("\n".join(map(json.dumps, result["draft"]["records"])) + "\n").encode()
        for mode in ("preview", "apply"):
            call("import_document_collection", raw, **query, mode=mode)
        self.assertTrue(call("read_document_collection", **query)["nodes"])
        call("document_job_archive", key)
        call("resolve_research_workspace", {"collection": "demo"})

    def test_project_from_upload_to_research(self):
        call = self.call
        call("read_project_catalog")
        ident = call("create_project", dict(mode="upload", name="Study"))["id"]
        key = {"project": ident}
        call("write_project_configure", dict(**key, name="Updated"))
        upload = call("upload_project_file", b"Original exact evidence", **key, path="report.txt")
        fingerprint = upload["files"][0]["hash"]
        call("read_project_status", **key)
        job = dict(**key, model=MODEL)
        call("write_project_update", job)
        call("read_project_progress", **key)
        self.projects.semantic_process(ident)
        call("read_project_semantic", **key)
        call("read_project_documents", **key)
        call("write_project_wiki_start", job)
        self.projects.process(ident)
        graph = call("read_project_graph", **key)
        revision = next(n["id"] for n in graph["nodes"] if n["kind"] == "ArticleRevision")
        article = call("read_project_article", **key, id=revision)
        self.assertEqual(article["summary"], "Original exact evidence")
        self.assertEqual(call("read_project_original", **key, hash=fingerprint), b"Original exact evidence")
        tax = graph["taxonomy"]
        call(
            "write_project_taxonomy",
            dict(**key, term=tax["terms"][0]["id"], expected_revision=tax["revision_id"], label="Sales"),
        )
        question = dict(**job, query="overview", scope_mode="project")
        self.assertTrue(call("write_project_research_preview", question)["opinions"])
        task = call("write_project_research", question)
        call("read_project_research", **key, kind="job", id=task["job_id"])
        self.projects.process_research(ident)
        done = call("read_project_research", **key, kind="job", id=task["job_id"])
        self.assertEqual(done["status"], "completed", done.get("error"))
        call("read_project_research", **key, kind="run", id=done["payload"]["run_id"])
        call("write_project_research", dict(question, query="Demand"))
        call("write_project_research_cancel", key)
        call("write_project_wiki_cancel", key)
        call("write_project_cancel", key)
        call("write_project_remove", dict(**key, path="report.txt"))

    def test_folder_grant_and_imported_project_reconnect(self):
        call = self.call
        location = call("read_project_folders")["roots"][0]
        grant = call("write_project_choose_folder", {"path": location})["grant"]
        ident = call("create_project", dict(mode="upload", name="Imported"))["id"]
        # Simulate a detached import from the offline merge tool.
        self.projects.save(ident, dict(self.projects.state(ident), imported_project=True))
        result = call("write_project_reconnect", dict(project=ident, folder_grant=grant))
        self.assertEqual(result["mode"], "host")
        call("write_project_scan", dict(project=ident))

    def launch(self, *args):
        socket = self.data / "private/chat.sock"
        process = subprocess.Popen(["node", *args])

        def stop():
            process.terminate()
            try:
                process.wait(timeout=3)
            except subprocess.TimeoutExpired:
                process.kill()
                process.wait()

        self.addCleanup(stop)
        deadline = time.monotonic() + 8
        while not socket.exists():
            self.assertIsNone(process.poll(), "Fixture bridge exited")
            self.assertLess(time.monotonic(), deadline, "Bridge startup timed out")
            time.sleep(0.02)

    @unittest.skipUnless(shutil.which("node"), "Node required for Arena protocol")
    def test_debate_with_separate_review(self):
        self.acquire()
        self.launch("tests/arena_journey_bridge.mjs", str(self.data / "private"))
        call = self.call
        model = call("arena_catalog")["adapters"][0]["models"][0]
        stock = {"instrument": STOCK}
        material = call("arena_library", **stock)["library"]["news"]["nodes"][0]
        call("arena_packet", **stock)
        seat = dict(runtime="codex", model=model, avatar="lead")
        seats = {"pro-lead": dict(seat, name="For"), "con-lead": dict(seat, name="Against")}
        key = {"id": str(uuid.uuid4())}
        request = dict(
            **stock,
            **key,
            topic="Will Tesla demand grow?",
            language="en",
            protocol=3,
            materials=[{"book": "news", "id": material["id"]}],
            seats=seats,
        )
        call("arena_start", request)
        self.assertEqual(call("arena_runs")["runs"][0]["id"], key["id"])
        deadline = time.monotonic() + 16
        while (run := call("arena_run", **key))["status"] == "running":
            self.assertLess(time.monotonic(), deadline)
            time.sleep(0.1)
        self.assertEqual(run["status"], "awaiting_review")
        judges = {"judge-1": dict(seat, name="Reviewer", avatar="judge")}
        call("arena_review", dict(**key, requestId=str(uuid.uuid4()), seats=judges))
        self.assertIn(b"data: ", call("arena_events", **key))
        report = call("arena_run", **key)
        self.assertEqual((report["status"], report["language"]), ("completed", "en"))
        self.assertTrue(report["verdicts"])
        self.assertTrue(call("arena_observe", dict(**key, question="What was decided?"))["answer"])
        another = call("arena_start", dict(request, id=str(uuid.uuid4()), topic="[SLOW] Stop?"))
        self.assertEqual(call("arena_cancel", {"id": another["id"]})["status"], "cancelled")

    @unittest.skipUnless(
        shutil.which("node") and Path("node_modules/@openai/codex-sdk").exists(), "Run npm ci for Chat bridge"
    )
    def test_chat_history_and_session(self):
        self.launch(
            "--input-type=module",
            "-e",
            """
            import {createService} from './chat/service.mjs';
            const service=createService({
                listModels:async()=>({models:[{id:'fixture'}]}),
                makeThread:()=>({runStreamed:async()=>({events:[
                    {type:'item.completed',item:{type:'agent_message',text:'Fixture answer'}},
                    {type:'turn.completed'}
                ]})})
            });
            service.listen(process.argv[1]);
        """,
            str(self.data / "private/chat.sock"),
        )
        call = self.call
        self.assertTrue(call("chat_status")["ready"])
        model = call("chat_models")["models"][0]["id"]
        session = call("chat_session", {"surface": "news"})
        self.token = session["token"]
        call(
            "chat_sync",
            {"context": {"instrument": STOCK, "revision": 1}, "graph": {"articles": [], "edges": []}},
        )
        stream = call("chat_turn", {"message": "Check evidence", "model": model})
        self.assertEqual(stream[-1]["type"], "done")
        self.assertFalse(stream[-1]["cancelled"])
        call("chat_cancel", {})
        call("chat_reset", {})
        self.token = call("chat_session", {"owner": session["owner"]})["token"]
        key = call("chat_history", {})["conversations"][0]["id"]
        self.assertEqual(key, stream[0]["id"])
        record = call("chat_conversation", {"id": key, "action": "open"})["conversation"]
        self.assertEqual(record["messages"][-1]["text"], "Fixture answer")

    def test_retired_binding_and_origin_guard(self):
        url = self.base + "/api/documents/bind"
        for origin, status in (("https://example.invalid", 403), (self.base, 410)):
            with self.assertRaises(HTTPError) as caught:
                urlopen(
                    Request(url, b"{}", {"Origin": origin, "Content-Type": "application/json"}), timeout=5
                )
            with caught.exception as response:
                self.assertEqual(response.code, status)
                self.assertIn("error", json.load(response))


if __name__ == "__main__":
    suite = unittest.defaultTestLoader.loadTestsFromTestCase(AgentHTTP)
    result = unittest.TextTestRunner(verbosity=2).run(suite)
    missing = AgentHTTP.expected - AgentHTTP.exercised
    print(f"{len(AgentHTTP.exercised)}/{len(AgentHTTP.expected)} active HTTP operations exercised")
    if missing:
        print("Missing operations:", ", ".join(sorted(missing)))
    if Draft202012Validator is None:
        print("Install jsonschema for JSON Schema validation.")
    raise SystemExit(
        0 if result.wasSuccessful() and AgentHTTP.expected and not missing and not result.skipped else 1
    )
