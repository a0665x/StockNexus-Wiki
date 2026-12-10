import copy,json,tempfile,unittest
from pathlib import Path
from unittest.mock import patch
from news_atlas import providers
from news_atlas.model import article,deduplicate
from news_atlas.graph_payload import graph_payload
from news_atlas.graph_cache import build_cached,lookup_cached
from news_atlas.storage import Store
from news_atlas.wiki.store import capture

class SourceTags(unittest.TestCase):
    def rows(self):
        return [article('google','Tesla earnings and supply chain '+str(i),f'https://example.com/tag-{i}','2026-12-01T00:00:00Z',summary='Tesla revenue and production',symbols=['TSLA']) for i in range(2)]
    def parse(self,kind,payload):
        batch=providers.Batch()
        class Budget:
            used=1
            def get(self,*args):return payload
        if kind=='massive':providers.massive_window('TSLA','fixture','2026-12-01','2026-12-02',Budget(),batch,lambda _:None)
        else:providers.rss_window('google','fixture','2026-12-01','2026-12-02',Budget(),batch,lambda _:None)
        return batch.rows
    def test_sources_parse_optional_labels_and_provenance(self):
        rows=self.parse('massive',json.dumps({'results':[{'title':'Restaurant update','article_url':'https://example.com/food','published_utc':'2026-12-01T00:00:00Z','keywords':[' Restaurants ','Restaurants','employment',None,42]}]}))
        self.assertEqual([t['label'] for t in rows[0]['source_tags']],['Restaurants','employment'])
        self.assertTrue(all(t['provider']=='massive' and t['field']=='keywords' for t in rows[0]['source_tags']))
        rss='<rss><channel><item><title>Food</title><link>https://example.com/food</link><pubDate>Tue, 01 Dec 2026 00:00:00 GMT</pubDate><category>Restaurants</category><category domain="sectors">Food</category></item></channel></rss>'
        parsed=self.parse('rss',rss)[0]['source_tags'];self.assertEqual(len(parsed),2);self.assertEqual(parsed[1]['domain'],'sectors')
        self.assertEqual(parsed[0]['id'],rows[0]['source_tags'][0]['id'],'same unscoped label shares a display group, with distinct provenance')
        self.assertEqual(self.parse('rss',rss.replace('<category>Restaurants</category>','').replace('<category domain="sectors">Food</category>',''))[0]['source_tags'],[])
        self.assertNotIn('source_tags',self.rows()[0],'legacy records are unknown, not known empty')
    def tagged(self):
        from news_atlas.source_tags import parse
        rows=self.rows();rows[0]['source_tags']=parse(['Restaurants'],'google','category');return rows
    def test_merge_preserves_provenance_and_changes_neither_edges_nor_wiki_evidence(self):
        from news_atlas.source_tags import parse
        rows=self.tagged();other=copy.deepcopy(rows[0]);other['source']['provider']='massive';other['source_tags']=parse(['Restaurants','employment'],'massive','keywords')
        merged=deduplicate([rows[0],other])[0];self.assertEqual(len(merged['source_tags']),3)
        a,b=graph_payload(self.rows()),graph_payload(rows)
        self.assertTrue(a['relations']);self.assertEqual(a['relations'],b['relations'])
        self.assertEqual([r['channels'] for r in a['articles']],[r['channels'] for r in b['articles']])
        self.assertEqual([capture(r) for r in self.rows()],[capture(r) for r in rows])
    def test_cache_reuses_calculation_but_returns_current_tags(self):
        from news_atlas.source_tags import parse
        with tempfile.TemporaryDirectory() as d:
            store=Store(Path(d)/'news.sqlite3');rows=self.rows()
            first=build_cached(store,graph_payload,rows)
            rows[0]['source_tags']=parse(['Restaurants'],'google','category')
            with patch('news_atlas.graph_payload.graph_payload',side_effect=AssertionError('tags must not trigger graph calculation')) as no_build:
                current=build_cached(store,no_build,rows)
            self.assertEqual(current['relations'],first['relations'])
            self.assertEqual(next(r for r in current['source_graphs']['google']['articles'] if r['id']==rows[0]['id'])['source_tags'],rows[0]['source_tags'])
            self.assertTrue(any(r.get('source_tags') for r in lookup_cached(store,rows)['articles']))
            rows[0]['source_tags']=[]
            current=build_cached(store,no_build,rows)
            self.assertEqual(next(r for r in current['articles'] if r['id']==rows[0]['id'])['source_tags'],[])
    def test_snapshot_roundtrip_preserves_tag_selection_and_rejects_unknown_target(self):
        with tempfile.TemporaryDirectory() as d:
            store=Store(Path(d)/'news.sqlite3');graph=graph_payload(self.tagged());tag=self.tagged()[0]['source_tags'][0]
            body={'search':{},'view':{'sources':['google'],'separate':False,'positions':[],'highlight_mode':'category','highlight_target':{'kind':'source_tag','id':tag['id']}},'source_graphs':{'google':graph['source_graphs']['google']},'cross_relations':[]}
            saved=store.load_snapshot(store.save_snapshot(body)['id'])
            self.assertEqual(saved['view']['highlight_target'],body['view']['highlight_target'])
            self.assertEqual(saved['source_graphs'],body['source_graphs'])
            body['view']['highlight_target']['id']='tag-missing'
            with self.assertRaises(ValueError):store.save_snapshot(body)

    def test_normalize_build_schema_workspace_and_legacy_roundtrip(self):
        from news_atlas.api import dispatch
        from news_atlas.workspace import save,read
        from news_atlas.source_tags import validate,parse
        import jsonschema
        with tempfile.TemporaryDirectory() as d:
            store=Store(Path(d)/'news.sqlite3');tags=parse(['Food','<img src=x onerror=alert(1)>'],'massive','keywords')
            raw={'provider':'massive','title':'Restaurant revenue','url':'https://example.com/food','published_at':'2026-12-01T00:00:00Z','source_tags':tags}
            rows=dispatch('/api/normalize',{'articles':[raw]},store,graph_payload)['articles']
            graph=dispatch('/api/graph/build',{'articles':rows},store,graph_payload)
            self.assertEqual(graph['articles'][0]['source_tags'],tags)
            jsonschema.validate(graph,json.loads(Path('schema/news-atlas.schema.json').read_text()))
            snapshot={'search':{},'view':{'sources':['massive'],'separate':False,'positions':[],'highlight_mode':'category','highlight_target':{'kind':'source_tag','id':tags[0]['id']}},'source_graphs':{'massive':graph['source_graphs']['massive']},'cross_relations':[]}
            save(store,'news',{'snapshot':snapshot})
            restored=read(Store(store.path))['news']['snapshot']
            self.assertEqual(restored['source_graphs'],snapshot['source_graphs']);self.assertEqual(restored['view']['highlight_target'],snapshot['view']['highlight_target'])
            legacy=copy.deepcopy(snapshot);legacy['view'].pop('highlight_target');legacy['source_graphs']['massive']['articles'][0].pop('source_tags')
            save(store,'news',{'snapshot':legacy});self.assertNotIn('source_tags',read(store)['news']['snapshot']['source_graphs']['massive']['articles'][0])
            for invalid in [None,{},['Food'],[{**tags[0],'id':[]}],[{**tags[0],'field':'madeup'}]]:
                with self.subTest(invalid=invalid),self.assertRaises(ValueError):validate(invalid)
            with self.assertRaises(ValueError):dispatch('/api/graph/build',{'articles':[{**rows[0],'source_tags':None}]},store,graph_payload)

if __name__=='__main__':unittest.main()
