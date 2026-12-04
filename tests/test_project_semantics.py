"""Project documents and Wiki start separately; public services with fixture models."""
from pathlib import Path
import tempfile
import unittest
from news_atlas.projects import Projects
from news_atlas.graph_storage import GraphRepository
from news_atlas.wiki.compiler import WikiService
from test_wiki import proposal


class SemanticProjects(unittest.TestCase):
    def setUp(self):
        self.tmp=tempfile.TemporaryDirectory(); self.addCleanup(self.tmp.cleanup)
        self.root=Path(self.tmp.name); self.calls=[]; self.l1=[]
        def wiki_run(store,job,article,context):
            self.l1.append(article)
            value=proposal(article)
            value['nodes'][0]['citations']=[{'revision_id':article['revision_id'],'field':'summary','quote':article['summary']}]
            return {'proposal':value}
        self.wiki=WikiService(GraphRepository(self.root/'news-atlas.sqlite3'),runner=wiki_run,start_worker=False)
        self.addCleanup(self.wiki.close)
        self.wiki.bridge_request=self.bridge
        self.projects=Projects(self.root,wiki=self.wiki,start_worker=False)
        self.addCleanup(self.projects.close)
        self.ident=self.projects.create({'name':'Documents first','mode':'upload'})['id']
        self.projects.upload(self.ident,'report.txt',b'Factory investment increased with customer demand.')

    def bridge(self,path,body=None,**kwargs):
        if path=='/status':return {'wiki_worker_limit':10}
        if path.endswith('/cancel'):return {'cancelled':True}
        self.calls.append(body)
        if path=='/projects/semantic':
            return {'groups':[{'end':len(body['passages'])-1,'title':'Factory investment','topics':['factory investment']}],'relations':[]}
        if path=='/projects/relations':return {'relations':[]}
        raise AssertionError(path)

    def test_documents_publish_without_l1_until_explicit_wiki_start(self):
        job=self.projects.semantic_start(self.ident,{'model':'fixture','workers':'auto'})
        self.assertEqual(self.projects.semantic_start(self.ident,{'model':'fixture'})['id'],job['id'])
        self.projects.semantic_process(self.ident)
        state=self.projects.get(self.ident)
        self.assertEqual(state['semantic_job']['status'],'completed',state['semantic_job'])
        graph=self.projects.semantic_graph(self.ident)
        self.assertTrue(any(n['kind']=='passage' for n in graph['nodes']))
        self.assertEqual(self.l1,[])
        self.assertFalse(state['published'])
        self.projects.wiki_start(self.ident,{'model':'fixture'})
        self.projects.process(self.ident)
        self.assertTrue(self.projects.get(self.ident)['published'])
        self.assertEqual(len(self.l1),1)

    def test_new_l2_rejects_stale_l1_but_preserves_previous_publication(self):
        self.projects.semantic_start(self.ident,{'model':'fixture'})
        self.projects.semantic_process(self.ident)
        self.projects.wiki_start(self.ident,{'model':'fixture'})
        self.projects.process(self.ident)
        previous=self.projects.graph(self.ident)
        self.projects.upload(self.ident,'report.txt',b'Factory investment changed after the previous research snapshot.')
        self.projects.semantic_start(self.ident,{'model':'fixture'})
        self.projects.semantic_process(self.ident)
        self.assertTrue(self.projects.get(self.ident)['wiki_stale'])
        with self.assertRaisesRegex(ValueError, 'L1.*outdated'):
            self.projects.ask(self.ident,{'model':'fixture','query':'What changed?','scope_mode':'project'})
        self.assertEqual(self.projects.graph(self.ident),previous)

    def test_pending_document_job_blocks_l2_until_cancelled_without_replacing_l1(self):
        body={'model':'fixture','query':'What changed?','scope_mode':'project'}
        self.projects.semantic_start(self.ident,{'model':'fixture'})
        self.projects.semantic_process(self.ident)
        self.projects.wiki_start(self.ident,{'model':'fixture'})
        self.projects.process(self.ident)
        previous=self.projects.graph(self.ident)
        self.projects.upload(self.ident,'next.txt',b'Additional source for the next document graph.')
        self.projects.semantic_start(self.ident,{'model':'fixture'})
        for action in (self.projects.research_preview,self.projects.ask):
            with self.assertRaisesRegex(ValueError,'Wait for the Project update'):
                action(self.ident,body)
        self.projects.semantic_cancel(self.ident)
        self.assertEqual(self.projects.graph(self.ident),previous)
        self.assertEqual(self.projects.ask(self.ident,body)['status'],'queued')

    def test_parallel_files_stream_before_publication_and_resume_failed_file(self):
        import threading
        self.projects.upload(self.ident,'second.txt',b'Factory investment supports additional production.')
        arrived=threading.Barrier(2);release=threading.Event();seen=[]
        original=self.bridge
        def slow(path,body=None,**kwargs):
            if path=='/projects/semantic':
                seen.append(body['passages'][0]['text']);arrived.wait(timeout=5)
                if 'additional' in body['passages'][0]['text']:
                    release.wait(5);raise ValueError('Fixture semantic rejection')
            return original(path,body,**kwargs)
        self.wiki.bridge_request=slow
        self.projects.semantic_start(self.ident,{'model':'fixture','workers':2})
        thread=threading.Thread(target=self.projects.semantic_process,args=(self.ident,));thread.start()
        import time
        for _ in range(100):
            draft=self.projects.semantic_graph(self.ident,draft=True)
            if any(n['kind']=='passage' for n in draft['nodes']):break
            time.sleep(.02)
        self.assertTrue(draft['draft']);self.assertTrue(any(n['kind']=='passage' for n in draft['nodes']))
        self.assertEqual(self.projects.semantic_graph(self.ident)['nodes'],[])
        release.set();thread.join(6);self.assertFalse(thread.is_alive())
        self.assertEqual(self.projects.get(self.ident)['semantic_job']['status'],'failed')
        self.assertEqual(len(seen),2)
        before=sum('passages' in c for c in self.calls);self.wiki.bridge_request=original
        self.projects.semantic_start(self.ident,{'model':'fixture','workers':1});self.projects.semantic_process(self.ident)
        self.assertEqual(self.projects.get(self.ident)['semantic_job']['status'],'completed')
        self.assertEqual(sum('passages' in c for c in self.calls)-before,1)

    def test_cross_document_relations_require_exact_quotes_and_never_create_time_edges(self):
        self.projects.upload(self.ident,'second.txt',b'Factory investment supports additional production.')
        original=self.bridge
        def related(path,body=None,**kwargs):
            if path=='/projects/relations':
                pair=body['pairs'][0];a,b=pair['source'],pair['target']
                return {'relations':[{'source':a['id'],'target':b['id'],'type':'related','rationale':'Both discuss factory investment with different claims.','source_quote':a['text'],'target_quote':b['text']}]}
            return original(path,body,**kwargs)
        self.wiki.bridge_request=related
        self.projects.semantic_start(self.ident,{'model':'fixture'});self.projects.semantic_process(self.ident)
        graph=self.projects.semantic_graph(self.ident)
        edges=[e for e in graph['edges'] if e['origin']=='llm']
        self.assertEqual(len(edges),1)
        self.assertEqual(len(edges[0]['citations']),2)
        self.assertTrue(all(n.get('published_at') is None for n in graph['nodes']))


    def test_cancel_late_reply_and_restart_keep_published_head(self):
        self.projects.semantic_start(self.ident,{'model':'fixture'});self.projects.semantic_process(self.ident)
        before=self.projects.semantic_graph(self.ident)
        self.projects.upload(self.ident,'new.txt',b'New evidence added after the completed graph.')
        def cancel(path,body=None,**kw):
            if path=='/projects/semantic':self.projects.semantic_cancel(self.ident)
            return self.bridge(path,body,**kw)
        self.wiki.bridge_request=cancel
        self.projects.semantic_start(self.ident,{'model':'fixture'});self.projects.semantic_process(self.ident)
        self.assertEqual(self.projects.get(self.ident)['semantic_job']['status'],'cancelled')
        self.assertEqual(self.projects.semantic_graph(self.ident),before)
        self.wiki.bridge_request=self.bridge
        self.projects.semantic_start(self.ident,{'model':'fixture'})
        restarted=Projects(self.root,wiki=self.wiki,start_worker=False)
        try:
            self.assertEqual(restarted.get(self.ident)['semantic_job']['status'],'interrupted')
            self.assertEqual(restarted.semantic_graph(self.ident),before)
        finally:restarted.close()

    def test_colors_are_display_only_workers_bounded_and_wiki_snapshot_frozen(self):
        with self.assertRaises(ValueError):self.projects.semantic_start(self.ident,{'model':'fixture','workers':2})
        self.projects.semantic_start(self.ident,{'model':'fixture'})
        self.projects.configure(self.ident,{'colors':{'tree':'#123456'}})
        self.assertEqual(self.calls,[])
        with self.assertRaises(ValueError):self.projects.configure(self.ident,{'news_sources':[]})
        self.projects.semantic_process(self.ident)
        graph=self.projects.semantic_graph(self.ident)
        self.assertEqual(self.projects.semantic_graph(self.ident,generation=graph['generation'],after=graph['cursor'])['events'],[])
        self.projects.upload(self.ident,'later.txt',b'Later evidence outside the completed graph.')
        self.projects.wiki_start(self.ident,{'model':'fixture'});self.projects.process(self.ident)
        self.assertEqual(len(self.l1),1)
        self.assertEqual(self.projects.get(self.ident)['pending']['added'],1)
        self.assertEqual(self.projects.wiki_start(self.ident,{'model':'fixture'})['status'],'noop')

    def test_invalid_edge_cannot_publish_and_removal_retires_incident_edges(self):
        self.projects.upload(self.ident,'second.txt',b'Factory investment supports additional production.')
        def related(path,body=None,**kw):
            if path=='/projects/relations':
                a,b=body['pairs'][0]['source'],body['pairs'][0]['target']
                return {'relations':[{'source':a['id'],'target':b['id'],'type':'supports','rationale':'Fixture','source_quote':'Invented source quote','target_quote':b['text']}]}
            return self.bridge(path,body,**kw)
        self.wiki.bridge_request=related
        self.projects.semantic_start(self.ident,{'model':'fixture'});self.projects.semantic_process(self.ident)
        self.assertEqual(self.projects.get(self.ident)['semantic_job']['status'],'failed')
        self.assertFalse(self.projects.get(self.ident).get('semantic_published'))
        self.wiki.bridge_request=self.bridge
        self.projects.semantic_start(self.ident,{'model':'fixture'});self.projects.semantic_process(self.ident)
        self.projects.remove_upload(self.ident,'second.txt')
        self.projects.semantic_start(self.ident,{'model':'fixture'});self.projects.semantic_process(self.ident)
        graph=self.projects.semantic_graph(self.ident)
        self.assertFalse(any(n.get('file')=='second.txt' for n in graph['nodes']))
        ids={n['id'] for n in graph['nodes']}
        self.assertTrue(all(e['source'] in ids and e['target'] in ids for e in graph['edges']))


    def test_reading_graph_does_not_make_fresh_l2_stale(self):
        from test_research import fusion
        self.projects.semantic_start(self.ident,{'model':'fixture'});self.projects.semantic_process(self.ident)
        self.projects.wiki_start(self.ident,{'model':'fixture'});self.projects.process(self.ident)
        self.projects.graph(self.ident)
        self.wiki.runner=lambda store,job,article,context:{'proposal':fusion(article['research_bundle'])}
        job=self.projects.ask(self.ident,{'query':'overview','model':'fixture'})
        self.projects.graph(self.ident)
        self.projects.process_research(self.ident)
        result=self.projects.research_read(self.ident,'job',job['job_id'])
        self.assertEqual(result['status'],'completed',result)
        self.projects.graph(self.ident)
        run=self.projects.research_read(self.ident,'run',result['payload']['run_id'])
        self.assertFalse(run['stale'],[run['bundle']['manifest']['epochs'],run['current_epochs']])


    def test_retry_transient_model_failure_but_not_validation_and_news_time_only(self):
        from test_server import row
        from news_atlas.wiki.store import now
        news=self.wiki.news.for_ticker('TSLA')
        self.wiki.store('NASDAQ:TSLA')
        news.save('google','TSLA',[row('google',title='Factory investment first',suffix='one'),row('google',title='Factory investment second',suffix='two')],[])
        self.projects.configure(self.ident,{'news_sources':['NASDAQ:TSLA']})
        attempts=[]
        def transient(path,body=None,**kw):
            if path=='/projects/semantic':
                attempts.append(body)
                if len(attempts)==1:raise RuntimeError('429 rate limit temporarily exceeded')
            return self.bridge(path,body,**kw)
        self.wiki.bridge_request=transient
        self.projects.semantic_start(self.ident,{'model':'fixture'});self.projects.semantic_process(self.ident)
        self.assertEqual(len(attempts),2)
        graph=self.projects.semantic_graph(self.ident);nodes={n['id']:n for n in graph['nodes']}
        timed=[e for e in graph['edges'] if e['type']=='temporal'];self.assertTrue(timed)
        for e in timed:
            self.assertEqual(nodes[e['source']]['kind'],'news');self.assertEqual(nodes[e['target']]['kind'],'news')
            self.assertEqual(len(e['citations']),2)
        self.assertTrue(all(n.get('published_at') is None for n in nodes.values() if n['kind'] in ('document','section','passage')))

if __name__=='__main__':unittest.main()
