"""User-selected document-only and mixed Wikis remain isolated and incremental."""
import io
import json
from pathlib import Path
import tempfile
from types import SimpleNamespace
import unittest

from news_atlas import documents
from news_atlas.background_tasks import snapshot as tasks
from news_atlas.graph_storage import GraphRepository
from news_atlas.wiki.compiler import WikiService
from news_atlas.wiki.document_evidence import snapshot
from news_atlas.wiki.evidence import cached_market
from news_atlas.wiki.workspaces import resolve, inputs
from test_server import row
from test_wiki import proposal


class ResearchWorkspaces(unittest.TestCase):
    def setUp(self):
        tmp=tempfile.TemporaryDirectory();self.addCleanup(tmp.cleanup)
        self.root=Path(tmp.name)
        self.news=GraphRepository(self.root/'news-atlas.sqlite3')
        self.calls=[]
        def runner(store,job,article,context):
            self.calls.append((store.instrument,article))
            result=proposal(article)
            if article.get('document'):
                result['nodes'][0]['citations']=[{'revision_id':article['revision_id'],'field':'summary','quote':article['summary']}]
            return {'proposal':result,'usage':{'input_tokens':7}}
        self.service=WikiService(self.news,runner=runner,start_worker=False)
        self.stock=self.service.store('NASDAQ:NVDA')
        self.news.for_ticker('NVDA').save('google','nvda',[row('google',title='NVDA revenue grew',suffix='nvda')],[])
        self.report={'id':'macro','kind':'section','title':'Interest rate risks','text':'Higher financing costs constrain capital spending.', 'instruments':[]}
        self.upload('research',self.report)
        self.upload('other',{**self.report,'text':'This collection must remain separate.'})

    def upload(self,collection,record):
        return documents.import_stream(self.root,collection,'reports',io.StringIO(json.dumps(record)),False)

    def plan(self,ident,**options):
        return self.service.plan(dict(instrument=ident,model='fixture',scope='global',strategy='root',**options))

    def run_plan(self,ident,**options):
        plan=self.plan(ident,**options)
        job=self.service.start({'plan_id':plan['plan_id'],'continuous':True})
        store=self.service.store(ident)
        self.service.process(store)
        self.assertEqual(store.jobs()[0]['status'],'completed',store.jobs()[0]['error'])
        return plan,job,store

    def test_untagged_document_only_compiles_without_creating_stock_database(self):
        resolved=resolve(self.service,{'collection':'research'})
        ident=resolved['instrument']
        self.assertEqual(resolve(self.service,{'collection':'research'}),resolved)
        self.assertIsNone(inputs(self.root,ident)['stock'])
        self.assertEqual(snapshot(self.root,'NASDAQ:NVDA'),([],[]))
        plan,_,store=self.run_plan(ident)
        self.assertEqual((plan['selected'],plan['documents']['pending']),(0,1))
        self.assertTrue(store.graph()['nodes'])
        self.assertEqual(self.stock.graph()['nodes'],[])
        self.assertEqual(cached_market(self.news,ident,[]),{})
        self.assertFalse((self.root/'graph'/ident.split(':')[1]).exists())
        self.assertEqual(self.service.coverage(store)['documents']['pending'],0)
        self.assertEqual(self.plan(ident)['documents']['done'],1)
        self.upload('research',{**self.report,'text':'Borrowing costs fell; investment recovered.'})
        self.service.refresh(store)
        self.assertEqual(store.jobs()[0]['status'],'queued')
        self.service.process(store)
        self.assertEqual(store.jobs()[0]['status'],'completed')
        self.assertTrue(all(a['document']['collection']=='research' for _,a in self.calls))

    def test_mixed_workspace_pins_exact_inputs_without_contaminating_stock_wiki(self):
        only=resolve(self.service,{'collection':'research'})['instrument']
        mixed=resolve(self.service,{'stock':'NASDAQ:NVDA','collection':'research'})['instrument']
        other=resolve(self.service,{'collection':'other'})['instrument']
        self.assertEqual(len({only,mixed,other}),3)
        plan,_,store=self.run_plan(mixed)
        self.assertEqual((plan['selected'],plan['documents']['pending']),(1,1))
        evidence=[n for n in store.graph()['nodes'] if n['kind']=='ArticleRevision']
        self.assertEqual(len(evidence),2)
        self.assertEqual(self.stock.graph()['nodes'],[])
        self.assertEqual(self.service.store(only).graph()['nodes'],[])
        self.assertEqual(self.service.coverage(store)['scope_total'],1)
        self.service.refresh(store)
        self.assertFalse(any(j['status']=='queued' for j in store.jobs()))
        self.assertEqual(self.plan(mixed)['documents']['pending'],0)
        self.assertEqual({r['document']['collection'] for r in snapshot(self.root,mixed)[0]},{'research'})

    def test_task_list_includes_jobs_outside_current_view_and_uses_human_label(self):
        ident=resolve(self.service,{'collection':'research'})['instrument']
        plan=self.plan(ident)
        self.service.start({'plan_id':plan['plan_id']})
        result=tasks(SimpleNamespace(wiki=self.service))['tasks']
        self.assertEqual(len(result),1)
        self.assertEqual((result[0]['label'],result[0]['instrument'],result[0]['status']),('research',ident,'queued'))

    def test_invalid_or_unknown_inputs_never_create_a_workspace(self):
        for body in ({'collection':'../escape'},{'collection':'missing'},{'collection':'research','stock':'NASDAQ:MISSING'}):
            with self.assertRaises(ValueError):resolve(self.service,body)
        self.assertFalse(list((self.root/'llm_wiki').glob('research_*')))
