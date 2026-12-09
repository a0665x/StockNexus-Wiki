"""Project documents and Wiki start separately; public services with fixture models."""
from pathlib import Path
import tempfile
import unittest
from news_atlas.projects import Projects
from news_atlas.graph_storage import GraphRepository
from news_atlas.wiki.compiler import WikiService
from test_wiki import proposal
from test_server import row


class SemanticProjects(unittest.TestCase):
    def setUp(self):
        self.tmp=tempfile.TemporaryDirectory(); self.addCleanup(self.tmp.cleanup)
        self.root=Path(self.tmp.name); self.calls=[]; self.l1=[]
        def wiki_run(store,job,article,context):
            self.l1.append(article)
            value=proposal(article)
            if article.get('document'):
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

    def test_status_keeps_published_hash_when_same_name_file_is_modified(self):
        self.assertEqual(self.projects.get(self.ident)['available_file_hashes'], {})
        self.projects.semantic_start(self.ident, {'model':'fixture'})
        self.projects.semantic_process(self.ident)
        completed = self.projects.get(self.ident)
        published_hash = completed['files'][0]['hash']
        self.assertEqual(completed['available_file_hashes'], {'report.txt': published_hash})
        self.projects.upload(self.ident, 'report.txt', b'Changed source; graph not rebuilt yet.')
        pending = self.projects.get(self.ident)
        self.assertNotEqual(pending['files'][0]['hash'], published_hash)
        self.assertEqual(pending['available_file_hashes'], completed['available_file_hashes'])
        self.assertEqual(pending['pending']['modified'], 1)
        self.assertEqual(pending['semantic_published'], completed['semantic_published'])

    def test_empty_l1_blocks_research_and_explicit_retry_reextracts_without_losing_history(self):
        self.projects.semantic_start(self.ident,{'model':'fixture'})
        self.projects.semantic_process(self.ident)
        original=self.wiki.runner
        self.wiki.runner=lambda *args:{'proposal':{'nodes':[],'relations':[]}}
        self.projects.wiki_start(self.ident,{'model':'fixture'})
        self.projects.process(self.ident)
        self.assertEqual(self.projects.get(self.ident)['wiki_opinion_count'],0)
        old=self.projects.wiki_store(self.ident)
        old_graph=old.graph()
        for action in (self.projects.research_preview,self.projects.ask):
            with self.assertRaisesRegex(ValueError,'no viewpoints'):
                action(self.ident,{'query':'What changed?','model':'fixture'})
        self.assertEqual(self.projects.wiki_start(self.ident,{'model':'fixture'})['status'],'noop')
        with self.assertRaisesRegex(ValueError,'boolean'):
            self.projects.wiki_start(self.ident,{'model':'fixture','retry_empty':'true'})
        self.wiki.runner=original
        self.projects.wiki_start(self.ident,{'model':'fixture','retry_empty':True})
        self.projects.process(self.ident)
        self.assertEqual(self.projects.get(self.ident)['wiki_opinion_count'],1)
        self.assertEqual(len(self.l1),1,'retry must re-extract the same source rather than reuse an empty extraction')
        self.assertEqual(old.graph(),old_graph,'the prior source-only snapshot remains intact')
        with self.assertRaisesRegex(ValueError,'only available'):
            self.projects.wiki_start(self.ident,{'model':'fixture','retry_empty':True})

    def test_skipped_optional_relations_are_reported_without_losing_valid_document_graph(self):
        original=self.bridge
        def omitted(path,body=None,**kw):
            value=original(path,body,**kw)
            if path=='/projects/semantic':value['omitted_relations']=2
            return value
        self.wiki.bridge_request=omitted
        self.projects.semantic_start(self.ident,{'model':'fixture'})
        self.projects.semantic_process(self.ident)
        state=self.projects.get(self.ident)
        self.assertEqual(state['semantic_job']['status'],'completed')
        self.assertEqual(state['semantic_published']['omitted_relations'],2)
        graph=self.projects.semantic_graph(self.ident)
        self.assertTrue(any(n['kind']=='passage' for n in graph['nodes']))
        self.assertFalse(any(e['origin']=='llm' for e in graph['edges']))

    def test_legacy_news_selection_does_not_enter_document_graph_or_project_l1(self):
        stock='NASDAQ:NVDA'
        self.wiki.store(stock)
        self.wiki.news.for_ticker('NVDA').save('google','nvda',[row('google',title='Factory investment news')],[])
        self.projects.configure(self.ident,{'news_sources':[stock]})
        self.projects.semantic_start(self.ident,{'model':'fixture'});self.projects.semantic_process(self.ident)
        graph=self.projects.semantic_graph(self.ident)
        self.assertFalse(any(n['kind'] in ('news','news_source') for n in graph['nodes']))
        self.projects.wiki_start(self.ident,{'model':'fixture','news_sources':[stock]});self.projects.process(self.ident)
        self.assertTrue(all(a['provider']=='document' for a in self.l1))
        before=self.projects.graph(self.ident)
        self.projects.configure(self.ident,{'news_sources':[]})
        self.assertFalse(self.projects.get(self.ident)['wiki_stale'])
        self.assertTrue(self.projects.research_preview(self.ident,{'query':'overview','scope_mode':'project'})['opinions'])
        self.assertEqual(self.projects.graph(self.ident),before)
        self.assertEqual(self.projects.semantic_graph(self.ident),graph)
        self.assertEqual(self.wiki.store(stock).graph()['nodes'],[])

    def test_new_l2_uses_available_l1_while_documents_have_new_content(self):
        self.projects.semantic_start(self.ident,{'model':'fixture'})
        self.projects.semantic_process(self.ident)
        self.projects.wiki_start(self.ident,{'model':'fixture'})
        self.projects.process(self.ident)
        previous=self.projects.graph(self.ident)
        self.projects.upload(self.ident,'report.txt',b'Factory investment changed after the previous research snapshot.')
        self.projects.semantic_start(self.ident,{'model':'fixture'})
        self.projects.semantic_process(self.ident)
        self.assertTrue(self.projects.get(self.ident)['wiki_stale'])
        self.assertEqual(self.projects.ask(self.ident,{'model':'fixture','query':'What changed?','scope_mode':'project'})['status'],'queued')
        self.assertEqual(self.projects.graph(self.ident),previous)

    def test_pending_document_job_allows_l2_without_replacing_l1(self):
        body={'model':'fixture','query':'overview','scope_mode':'project'}
        self.projects.semantic_start(self.ident,{'model':'fixture'})
        self.projects.semantic_process(self.ident)
        self.projects.wiki_start(self.ident,{'model':'fixture'})
        self.projects.process(self.ident)
        previous=self.projects.graph(self.ident)
        self.projects.upload(self.ident,'next.txt',b'Additional source for the next document graph.')
        self.projects.semantic_start(self.ident,{'model':'fixture'})
        self.assertTrue(self.projects.research_preview(self.ident,body)['opinions'])
        self.assertEqual(self.projects.ask(self.ident,body)['status'],'queued')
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
        try:
            for _ in range(100):
                if self.projects.semantic_graph(self.ident)['nodes']:break
                time.sleep(.02)
            self.assertTrue(self.projects.semantic_graph(self.ident)['nodes'])
        finally:
            release.set();thread.join(6)
        self.assertFalse(thread.is_alive())
        self.assertEqual(self.projects.get(self.ident)['semantic_job']['status'],'partial')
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

    def test_cross_document_batches_use_selected_capacity_and_count_completed_pairs(self):
        import threading
        for i in range(4):self.projects.upload(self.ident,f'other-{i}.txt',f'Factory investment increases customer demand scenario {i}.'.encode())
        original=self.bridge;calls=[];active=[0,0];lock=threading.Lock()
        def parallel(path,body=None,**kw):
            if path=='/projects/relations':
                import time
                with lock:
                    calls.append(body);active[0]+=1;active[1]=max(active)
                time.sleep(.01)
                with lock:active[0]-=1
            return original(path,body,**kw)
        self.wiki.bridge_request=parallel
        self.projects.semantic_start(self.ident,{'model':'fixture','workers':2,'candidate_limit':4})
        self.projects.semantic_process(self.ident)
        state=self.projects.get(self.ident)
        self.assertEqual(state['semantic_job']['status'],'completed',state['semantic_job'])
        pairs=[frozenset((p['source']['id'],p['target']['id'])) for call in calls for p in call['pairs']]
        self.assertEqual(len(pairs),10);self.assertEqual(len(set(pairs)),10)
        self.assertTrue(all(len(call['pairs'])<=6 for call in calls))
        self.assertLessEqual(active[1],2)
        self.assertEqual(state['semantic_job']['relation_done'],10)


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
        with self.assertRaises(ValueError):self.projects.semantic_start(self.ident,{'model':'fixture','workers':11})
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
        self.assertEqual(self.projects.get(self.ident)['semantic_job']['status'],'partial')
        self.assertTrue(self.projects.get(self.ident).get('semantic_published'))
        self.assertFalse(any(e['origin']=='llm' for e in self.projects.semantic_graph(self.ident)['edges']))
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

    def test_stopping_running_research_cancels_bridge_and_prevents_review_or_late_failure(self):
        from test_research import fusion
        self.projects.semantic_start(self.ident,{'model':'fixture'});self.projects.semantic_process(self.ident)
        self.projects.wiki_start(self.ident,{'model':'fixture'});self.projects.process(self.ident)
        before=self.projects.graph(self.ident);cancelled=[]
        original=self.bridge
        def bridge(path,body=None,**kw):
            if path=='/wiki/cancel':cancelled.append(body['job_id'])
            return original(path,body,**kw)
        self.wiki.bridge_request=bridge
        for fail in (False,True):
            turns=[]
            def run(store,job,article,context):
                turns.append(job['payload']['operation']);self.projects.cancel_research(self.ident)
                if fail:raise RuntimeError('SDK aborted after cancellation')
                return {'proposal':fusion(article['research_bundle'])}
            self.wiki.runner=run
            job=self.projects.ask(self.ident,{'query':'overview','model':'fixture'})
            self.projects.process_research(self.ident)
            result=self.projects.research_read(self.ident,'job',job['job_id'])
            self.assertEqual(result['status'],'cancelled')
            self.assertIn(job['job_id'],cancelled)
            self.assertEqual(turns,['research_fusion'],'no review model call after cancellation')
            self.assertEqual(self.projects.graph(self.ident),before)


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
        self.assertFalse(any(e['type']=='temporal' for e in graph['edges']))
        self.assertFalse(any(n['kind'] in ('news','news_source') for n in nodes.values()))
        self.assertTrue(all(n.get('published_at') is None for n in nodes.values() if n['kind'] in ('document','section','passage')))

if __name__=='__main__':unittest.main()
