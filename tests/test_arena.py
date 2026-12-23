import datetime as dt
import io
import json
import tempfile
import unittest
from email.message import Message
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import patch

from news_atlas.arena import evidence_packet, handle
from news_atlas.arena_library import library
from news_atlas.documents import import_stream
from news_atlas.graph_storage import GraphRepository
from news_atlas.wiki.compiler import WikiService
from news_atlas.wiki.research import put
from test_server import row
from test_wiki import proposal


class ArenaGatewayTests(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)
        self.stock = "NASDAQ:TSLA"
        self.repo = GraphRepository(self.root / "news-atlas.sqlite3")
        self.news = self.repo.for_query(
            {"ticker": "TSLA", "instrument": self.stock, "sources": []}
        )
        self.day = (
            (dt.datetime.now(dt.timezone.utc) - dt.timedelta(days=1)).date().isoformat()
        )
        self.rows = [
            row(title=name, suffix=name, day=self.day)
            for name in ("Orders", "Forecast")
        ]
        self.news.save("massive", "q", self.rows, [])

    def test_library_reads_real_stock_data_and_keeps_empty_wiki_explicit(self):
        with patch('news_atlas.providers.fetch', side_effect=AssertionError('provider called')):
            result = library(self.root, self.stock)
        graph = result['library']['news']
        self.assertEqual({n['id'] for n in graph['nodes']}, {a['id'] for a in self.rows})
        self.assertEqual(graph['total'], 2)
        self.assertEqual(graph['links'], [])
        self.assertEqual(result['library']['wiki']['nodes'], [])
        self.assertEqual(result['model_calls'], 0)
        self.assertFalse((self.root/'llm_wiki'/'TSLA').exists())
        with self.assertRaises(ValueError):
            library(self.root, 'NYSE:TSLA')

    def test_full_library_includes_articles_beyond_the_old_display_budget(self):
        rows = [row(title='Report '+str(i), suffix='bulk'+str(i), day=self.day) for i in range(169)]
        self.news.save('massive', 'q', rows, [])
        result = library(self.root, self.stock)['library']['news']
        self.assertEqual(len(result['nodes']), 171)
        self.assertEqual(result['total'], 171)
        self.assertEqual(len({n['id'] for n in result['nodes']}), 171)
        self.assertEqual(result['links'], [])

    def test_reproducible_graph_sources_and_stock_document_isolation(self):
        a, b = self.rows
        sample = {
            "id": "edge-a",
            "source": a["id"],
            "target": b["id"],
            "type": "shared_entity",
        }
        with self.news.connection() as db:
            db.execute(
                "INSERT INTO snapshots VALUES(?,?,?,?,?)",
                ("saved", "graph", self.day, "{}", "{}"),
            )
            for article in self.rows:
                db.execute(
                    "INSERT INTO snapshot_articles VALUES(?,?,?,?)",
                    ("saved", "massive", article["id"], json.dumps(article)),
                )
            db.execute(
                "INSERT INTO snapshot_relations VALUES(?,?,?,?)",
                ("saved", "massive", "edge-a", json.dumps(sample)),
            )
            db.execute("INSERT INTO snapshots VALUES(?,?,?,?,?)", ("empty","search",self.day+"T12:00:00Z","{}","{}"))
        graph = library(self.root,self.stock)['library']['news']
        self.assertEqual(graph['snapshot_count'],2)
        self.assertEqual(graph['links'], [tuple(sorted((a['id'],b['id'])))])
        selected=evidence_packet(self.root,self.stock,topic="Orders")
        self.assertTrue(any(c['layer']=='News Graph' for c in selected['context']))
        for source, stock in (("own", self.stock), ("other", "NASDAQ:AAPL")):
            document = {
                "id": "note",
                "kind": "document",
                "title": source,
                "text": "Original " + source,
            }
            import_stream(
                self.root,
                "research",
                source,
                io.StringIO(json.dumps(document)),
                False,
                stock,
            )
        with patch(
            "news_atlas.providers.fetch",
            side_effect=AssertionError("unexpected network read"),
        ):
            packet = evidence_packet(self.root, self.stock, topic="Orders")
        self.assertEqual(packet["graph_snapshot"], "empty")
        self.assertEqual(
            len(
                next(c for c in packet["context"] if c["layer"] == "News Graph")[
                    "sources"
                ]
            ),
            2,
        )
        docs = [s for s in packet["sources"] if s["layer"] == "document"]
        # Historical stock bindings do not opt a personal collection into a stock hearing.
        # Documents are selected through their independent research workspace.
        self.assertEqual(docs, [])
        self.assertFalse((self.root / "llm_wiki" / "TSLA" / "wiki.sqlite3").exists())
        self.assertEqual(evidence_packet(self.root, "")["sources"], [])
        with self.assertRaises(ValueError):
            evidence_packet(self.root, "NYSE:TSLA")

    def test_stock_concept_review_cannot_change_a_hearing_source_or_wiki_book(self):
        from news_atlas.wiki import classifier
        from news_atlas.context_api import query
        def runner(s, job, article, context):
            if job['payload']['operation']=='classify_l1':
                return {'proposal':{'opinions':[dict(opinion_revision=n['id'],candidates=[],
                        labels=[dict(term_id=article['taxonomy']['terms'][0]['id'],
                        rationale='Evidence',confidence='medium')],unclassified_reason='')
                        for n in article['opinions']]}}
            p=proposal(article)
            if article['title']=='Orders':
                p['nodes'][0]['classification']['candidates']=[
                    dict(facet='topic',label='Order book',definition='Orders by quarter')]
            return {'proposal':p}
        service=WikiService(self.repo,runner=runner,start_worker=False)
        store=service.store(self.stock)
        for row in self.rows:
            plan=service.plan(dict(instrument=self.stock,articles=[row],model='fixture'))
            service.start({'plan_id':plan['plan_id']})
            service.process(store)
        term,=[t for t in store.graph()['taxonomy']['terms'] if t.get('dynamic')]
        feed=query(self.root,'l1',dict(instrument=self.stock,query='Order book'))
        self.assertIn(term['id'],feed['lens']['soft_terms'])
        self.assertTrue(feed['opinions'])
        def capture():
            packet=evidence_packet(self.root,self.stock,topic='Orders')
            return packet['context'],packet['sources'],library(self.root,self.stock)['library']['wiki']
        original=capture()
        args=store,'fixture','medium',term['id']
        plan=classifier.concept_review(*args)
        self.assertEqual(plan['total'],1)
        classifier.concept_review(*args,confirmation=plan['confirmation'])
        classifier.process(store,service)
        self.assertEqual(classifier.concept_review(*args)['pending'],0)
        self.assertEqual(capture(),original)

    def test_pinned_l1_original_and_l2_interpretation_read_without_wiki_write(self):
        service = WikiService(
            self.repo,
            runner=lambda s, j, a, c: {"proposal": proposal(a)},
            start_worker=False,
        )
        plan = service.plan(
            {"instrument": self.stock, "articles": self.rows[:1], "model": "fixture"}
        )
        service.start({"plan_id": plan["plan_id"]})
        store = service.store(self.stock)
        service.process(store)
        with store.connection() as db:
            target = db.execute(
                "SELECT payload FROM nodes WHERE kind='Claim' LIMIT 1"
            ).fetchone()
            citations = json.loads(target[0])["citations"]
            archived_opinion = {
                "claim_id": "old-claim",
                "revision_id": "archived-view-v1",
                "title": "Earlier outlook",
                "statement": "Earlier estimate",
                "evidence": citations,
            }
            snapshot = put(
                db,
                "snapshot",
                {
                    "lens": {"instrument": self.stock, "query": "demand"},
                    "opinions": [archived_opinion],
                },
            )
            put(
                db,
                "run",
                {
                    "snapshot": snapshot,
                    "result": {
                        "claims": [
                            {"statement": "Hypothesis", "derived_from": ["old-claim"],"type":"inference","assumptions":["Input costs stay flat"],"invalidating_conditions":["Input costs increase"]}
                        ]
                    },
                },
            )
        wiki = library(self.root,self.stock)['library']['wiki']
        l2 = next(n for n in wiki['nodes'] if n['layer']=='L2')
        self.assertIn((l2['id'], 'archived-view-v1'), wiki['links'])
        selected = evidence_packet(self.root,self.stock,topic="Earlier",picks=[{'book':'wiki','id':l2['id']}])
        selected_claim=next(c for c in selected['context'] if c['id']==l2['id'])
        self.assertTrue(selected_claim['sources'])
        self.assertEqual(selected_claim['assumptions'],['Input costs stay flat'])
        self.assertEqual(selected_claim['invalidating_conditions'],['Input costs increase'])
        with self.assertRaises(ValueError):
            evidence_packet(self.root,self.stock,picks=[{'book':'wiki','id':'foreign'}])
        before = store.path.read_bytes()
        packet = evidence_packet(self.root, self.stock)
        self.assertEqual(before, store.path.read_bytes())
        claim = next(c for c in packet["context"] if c["layer"] == "L1")
        evidence = next(s for s in packet["sources"] if s["id"] == claim["sources"][0])
        self.assertEqual(evidence["text"], self.rows[0]["title"])
        interpretation = next(c for c in packet["context"] if c["layer"] == "L2")
        self.assertEqual(interpretation["statement"], "Hypothesis")
        self.assertEqual(interpretation["claim_type"],"inference")
        self.assertEqual(interpretation["assumptions"],["Input costs stay flat"])
        self.assertEqual(interpretation["invalidating_conditions"],["Input costs increase"])
        self.assertEqual(interpretation["parents"], ["archived-view-v1"])
        older = next(c for c in packet["context"] if c["id"] == "archived-view-v1")
        self.assertTrue(older["sources"])
        self.assertEqual(interpretation["sources"], older["sources"])
        self.assertNotIn("Hypothesis", [s["text"] for s in packet["sources"]])

    def test_draft_graph_preview_is_read_only_and_needs_no_model_bridge(self):
        headers = Message()
        headers['Host'] = '127.0.0.1:8765'
        replies = []
        handler = SimpleNamespace(command='GET', path='/api/arena/packet?instrument=NASDAQ%3ATSLA',
                                  headers=headers, client_address=('127.0.0.1', 1), store=self.repo,
                                  json_response=lambda code, data: replies.append((code, data)))
        with patch('news_atlas.arena.UnixConnection') as bridge:
            handle(handler)
            bridge.assert_not_called()
        self.assertEqual(replies[-1][0], 200)
        self.assertEqual(len(replies[-1][1]['sources']), 2)
        self.assertFalse((self.root / 'llm_wiki' / 'TSLA' / 'wiki.sqlite3').exists())

    def test_web_gateway_rejects_foreign_origin_and_overwrites_browser_evidence(self):
        body = json.dumps(
            {"instrument": self.stock, "packet": {"sources": [{"text": "fabricated"}]}}
        ).encode()
        headers = Message()
        for name, value in {
            "Host": "127.0.0.1:8765",
            "Origin": "https://foreign.example",
            "Content-Type": "application/json",
            "Content-Length": str(len(body)),
        }.items():
            headers[name] = value
        replies = []
        handler = SimpleNamespace(
            command="POST",
            path="/api/arena/start",
            headers=headers,
            client_address=("127.0.0.1", 1),
            rfile=io.BytesIO(body),
            store=self.repo,
            json_response=lambda code, data: replies.append((code, data)),
        )
        with patch("news_atlas.arena.UnixConnection") as bridge:
            handle(handler)
            bridge.assert_not_called()
            self.assertEqual(replies[-1][0], 403)
            headers.replace_header("Origin", "http://127.0.0.1:8765")
            response = io.BytesIO(b'{"status":"running"}')
            response.status = 202
            bridge.return_value.getresponse.return_value = response
            handle(handler)
            self.assertEqual(replies[-1][0], 202)
            packet = json.loads(bridge.return_value.request.call_args.kwargs["body"])[
                "packet"
            ]
            self.assertEqual(len(packet["sources"]), 2)
            self.assertNotIn("fabricated", str(packet))
