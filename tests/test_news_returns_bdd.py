"""Prices must be attributed to the loaded graph before reaching any reader."""
import datetime as dt
import json
import sqlite3
import tempfile
import unittest
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import patch
from news_atlas import price_lens as lens


class GraphReturnTests(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.store = SimpleNamespace(path=Path(temp.name)/'news')
        self.body = {'ticker':'TSM', 'graph_ticker':'TSM', 'articles':[
            {'id':'pre', 'published_at':'2026-11-06T14:06:25Z'},
            {'id':'open', 'published_at':'2026-11-06T14:34:48Z'}]}
        self.now = dt.datetime(2026,11,14,16,tzinfo=dt.timezone.utc)

    def prices(self, ticker):
        closes = [100,110,120,130,140] if ticker=='TSM' else [100,90,80,70,60]
        return json.dumps({'ticker':ticker,'status':'OK','adjusted':True,'results':[
            {'t':int(dt.datetime(2026,11,d,10,tzinfo=dt.timezone.utc).timestamp()*1000),'c':c}
            for d,c in zip((6,9,10,11,12),closes)]}).encode()

    def test_switch_same_articles_opposite_returns_before_and_after_open(self):
        with patch.object(lens,'fetch',side_effect=[self.prices('NVDA'),self.prices('TSM')]) as fetch:
            for symbol,expected in [('NVDA',-.2), ('TSM',.2), ('NVDA',-.2)]:
                data=lens.load(self.store,dict(self.body,ticker=symbol,graph_ticker=symbol),'fixture',self.now)
                obs=data['observations']
                self.assertAlmostEqual(obs['pre']['returns']['3'],expected)
                self.assertEqual(obs['pre']['baseline_date'],'2026-11-06')
                self.assertEqual(obs['open']['baseline_date'],'2026-11-09')
                self.assertAlmostEqual(obs['open']['returns']['3'],expected/(1+expected/2))
                self.assertIsNone(obs['open']['returns']['5'])
            self.assertEqual(fetch.call_count,2)

    def test_mismatched_request_and_provider_are_rejected_before_publication(self):
        with patch.object(lens,'fetch',return_value=self.prices('NVDA')) as fetch:
            with self.assertRaises(ValueError):
                lens.load(self.store,dict(self.body,ticker='NVDA'),'fixture',self.now)
            fetch.assert_not_called()
            with self.assertRaises(lens.SourceError):
                lens.load(self.store,self.body,'fixture',self.now)
            with self.assertRaises(ValueError):
                lens.load(self.store,self.body,'',self.now)

    def test_wrong_ticker_inside_existing_cache_is_not_relabelled(self):
        with patch.object(lens,'fetch',return_value=self.prices('TSM')):
            lens.load(self.store,self.body,'fixture',self.now)
        db=sqlite3.connect(str(self.store.path)+'.prices.sqlite3')
        self.addCleanup(db.close)
        with db:
            db.execute("UPDATE series SET payload=json_set(payload,'$.ticker','NVDA')")
        with self.assertRaises(ValueError):
            lens.load(self.store,self.body,'',self.now)


    def test_date_only_has_no_fabricated_trading_session(self):
        from news_atlas.model import article
        row=article('google','Date only','https://example.test/day','2026-11-06')
        self.assertEqual(row['source']['published_precision'],'date')
        with patch.object(lens,'fetch') as fetch:
            unknown=lens.load(self.store,dict(self.body,articles=[dict(row,published_precision='date')]),'',self.now)
            self.assertIsNone(unknown['observations'][row['id']]['baseline_date'])
            fetch.assert_not_called()

    def test_two_legacy_articles_from_one_publisher_are_not_two_publishers(self):
        from news_atlas.model import article
        from news_atlas.wiki.store import capture
        from news_atlas.wiki.evidence import citation_sources
        rows=[article('google','Story '+n,'https://example.test/'+n,'2026-11-06T13:30:03Z','Zacks') for n in 'ab']
        legacy=[capture(row) for row in rows]
        for row,original in zip(legacy,rows):
            row.pop('publisher')
            self.assertEqual(row['revision_id'],capture(original)['revision_id'])
        db=sqlite3.connect(self.store.path)
        self.addCleanup(db.close)
        with db:
            db.execute('CREATE TABLE articles(provider TEXT,id TEXT,payload TEXT,PRIMARY KEY(provider,id))')
            db.executemany('INSERT INTO articles VALUES(?,?,?)',[('google',a['id'],json.dumps(a)) for a in rows])
        self.assertEqual(citation_sources(self.store,'NYSE:TSM',legacy),
                         {'publishers':['Zacks'],'articles':2,'unknown':0})
        with db:
            db.execute("UPDATE articles SET payload=json_set(payload,'$.title','Corrected')")
        self.assertEqual(citation_sources(self.store,'NYSE:TSM',legacy)['unknown'],2)
