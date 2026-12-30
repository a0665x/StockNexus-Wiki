import json,tempfile,unittest,sqlite3
from pathlib import Path
from contextlib import closing
from unittest.mock import patch
from news_atlas.storage import Store
from news_atlas.workspace import read,save
from news_atlas.search import normalize_request
from news_atlas.wiki.store import capture,validate_proposal
from test_server import row
import test_wiki

class WorkspaceTests(unittest.TestCase):
    def setUp(self):
        self.tmp=tempfile.TemporaryDirectory();self.addCleanup(self.tmp.cleanup);self.store=Store(Path(self.tmp.name)/'news.sqlite3')
    def test_wiki_autosave_skips_news_and_identical_writes(self):
        from news_atlas.workspace import path
        save(self.store,'news',{'draft':{'ticker':'TSM'}})
        with closing(sqlite3.connect(path(self.store))) as monitor:
            with patch('news_atlas.workspace.read', side_effect=AssertionError('unrelated workspace read')):
                save(self.store,'wiki',{'instrument':'NASDAQ:NVDA'})
                before=monitor.execute('PRAGMA data_version').fetchone()[0]
                save(self.store,'wiki',{'instrument':'NASDAQ:NVDA'})
                self.assertEqual(before,monitor.execute('PRAGMA data_version').fetchone()[0])
                save(self.store,'wiki',{'controls':{'wikiWorkers':'10'}})
        state=read(self.store)
        self.assertEqual(state['news']['draft']['ticker'],'TSM')
        self.assertEqual(state['wiki'],{'instrument':'NASDAQ:NVDA','controls':{'wikiWorkers':'10'}})

    def test_new_wiki_initialization_cannot_break_workspace_autosave(self):
        # A separate request is still creating a document Wiki while the reader
        # changes views. The incomplete store cannot become the restored choice.
        candidate=Path(self.tmp.name)/'llm_wiki/research_ABC/wiki.sqlite3'
        candidate.parent.mkdir(parents=True)
        with sqlite3.connect(candidate) as db:
            db.execute('CREATE TABLE metadata (key TEXT PRIMARY KEY,value TEXT)')
            db.execute('INSERT INTO metadata VALUES (?,?)',('instrument',json.dumps('RESEARCH:ABC')))
        self.assertNotIn('wiki',read(self.store))
        save(self.store,'news',{'draft':{'ticker':'NASDAQ:NVDA'}})
        save(self.store,'wiki',{'instrument':'NASDAQ:NVDA','controls':{}})
        state=read(self.store)
        self.assertEqual(state['wiki']['instrument'],'NASDAQ:NVDA')
        self.assertEqual(state['news']['draft']['ticker'],'NASDAQ:NVDA')
    def test_independent_states_survive_new_store_and_credentials_rejected(self):
        save(self.store,'news',{'draft':{'ticker':'NASDAQ:GOOGL','query':'GOOGL, AI'}})
        save(self.store,'wiki',{'instrument':'NASDAQ:GOOGL','controls':{'wikiModel':'gpt-6.1-sol|high','wikiStrategy':'root'}})
        other=Store(self.store.path);state=read(other)
        self.assertEqual(state['news']['draft']['ticker'],'NASDAQ:GOOGL')
        self.assertEqual(state['wiki']['controls']['wikiModel'],'gpt-6.1-sol|high')
        with self.assertRaises(ValueError):save(other,'news',{'draft':{'massive_key':'secret'}})
        with self.assertRaises(ValueError):save(other,'wiki',{'controls':{'key':'secret'}})
        save(other,'wiki',{'controls':{'wikiModel':'fixture|low'}})
        self.assertEqual(read(other)['news'],state['news'])
    def test_wiki_taiwan_stock_and_maintenance_depth_persist_together(self):
        for level in ('low','medium','high'):
            value={'instrument':'TWSE:2330','controls':{'wikiCoverageLevel':level,'wikiWorkers':'5'}}
            save(self.store,'wiki',value)
            self.assertEqual(read(self.store)['wiki'],value)
        with self.assertRaises(ValueError):
            save(self.store,'wiki',{'controls':{'wikiCoverageLevel':'invalid'}})
        self.assertEqual(read(self.store)['wiki']['controls']['wikiCoverageLevel'],'high')

    def test_wiki_connected_filter_and_pan_target(self):
        camera={'x':90,'y':50,'z':240}
        target={'x':12,'y':5,'z':-9}
        save(self.store,'wiki',{'camera':camera,'cameraTarget':target,'controls':{'wikiConnectedOnly':True}})
        view=read(self.store)['wiki']
        self.assertTrue(view['controls']['wikiConnectedOnly'])
        self.assertEqual((view['camera'],view['cameraTarget']),(camera,target))
        save(self.store,'wiki',{'camera':camera})
        self.assertNotIn('cameraTarget',read(self.store)['wiki'])
        with self.assertRaises(ValueError):save(self.store,'wiki',{'controls':{'wikiConnectedOnly':'false'}})
        with self.assertRaises(ValueError):save(self.store,'wiki',{'cameraTarget':{'x':1}})

    def test_viewport_version_and_pending_camera_survive_partial_saves(self):
        for section in ('news','wiki'):
            save(self.store,section,{'camera':{'x':0,'y':0,'z':22}})
            save(self.store,section,{'viewportVersion':3,'camera':None})
            state=read(Store(self.store.path))[section]
            self.assertEqual(state['viewportVersion'],3)
            self.assertIsNone(state['camera'])
            for invalid in (True,'2',-1,999):
                with self.assertRaises(ValueError):save(self.store,section,{'viewportVersion':invalid})

    def test_wiki_pane_dimensions_persist_and_validate(self):
        layout={'left':350,'right':410,'bottom':320,'changes':220,'live':100}
        state={'instrument':'NASDAQ:TSLA','layout':layout,'controls':{'wikiWorkers':'3'},'research_run':'run-example'}
        save(self.store,'wiki',state)
        self.assertEqual(read(Store(self.store.path))['wiki'],state)
        for invalid in ({'left':True},{'bottom':float('nan')},{'right':float('inf')},{'left':100},{'right':900},{'bottom':0},{'changes':400},{'extra':280},[]):
            with self.subTest(layout=invalid),self.assertRaises(ValueError):
                save(self.store,'wiki',{'layout':invalid})
        self.assertEqual(read(self.store)['wiki']['layout'],layout)
        for invalid in ({'research_run':{}},{'controls':{'wikiWorkers':'20'}}):
            with self.subTest(value=invalid),self.assertRaises(ValueError):
                save(self.store,'wiki',invalid)

    def test_exchange_symbol_routes_to_existing_provider_symbol(self):
        req=normalize_request({'instrument':'NASDAQ:GOOGL','ticker':'GOOGL','sources':['google'],'query':''})
        self.assertEqual((req['instrument'],req['ticker'],req['query']),('NASDAQ:GOOGL','GOOGL','GOOGL'))
        with self.assertRaises(ValueError):normalize_request({'instrument':'NASDAQ:GOOGL','ticker':'TSLA','sources':['google']})
    def test_cross_article_link_requires_quotes_at_both_endpoints(self):
        a=capture(row(title='Tesla earnings rose'));b=capture(row(title='Tesla earnings follow-up',suffix='two'))
        article={**a,'_related_articles':[b]}
        ctx=[{'id':b['revision_id'],'kind':'ArticleRevision','scope':'NASDAQ:TSLA'}]
        quote=lambda x:{'revision_id':x['revision_id'],'field':'title','quote':x['title']}
        relation={'source':a['revision_id'],'target':b['revision_id'],'type':'RELATED_TO','rationale':'Same earnings report follow-up','citations':[quote(a),quote(b)]}
        ns,es=validate_proposal(article,{'nodes':[],'relations':[relation]},ctx)
        self.assertEqual(len(es),1);self.assertEqual(ns,[])
        with self.assertRaises(ValueError):validate_proposal(article,{'nodes':[],'relations':[{**relation,'citations':[quote(a)]}]},ctx)
        with self.assertRaises(ValueError):validate_proposal(article,{'nodes':[],'relations':[{**relation,'type':'SUPPORTS'}]},ctx)

class RetentionTests(unittest.TestCase):
    setUp=test_wiki.WikiTests.setUp
    def test_only_ten_checkpoints_selectable_but_original_evidence_survives(self):
        first=None
        for i in range(12):
            p=self.service.plan({'instrument':'NASDAQ:TSLA','model':'fixture','articles':[row(suffix=str(i))]})
            self.service.start({'plan_id':p['plan_id']});self.service.tick()
            if first is None:first=self.store.graph()['nodes'][0]['id']
        g=self.store.graph();self.assertEqual(len(g['versions']),10)
        self.assertIn(first,{n['id'] for n in g['nodes']})
        with self.assertRaises(ValueError):self.store.graph(version=1)
        self.assertEqual(self.store.graph(version=3)['version'],3)
