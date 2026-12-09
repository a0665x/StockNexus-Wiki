"""2026-12-07 Project BDD: public services, isolated sources, fixture model boundary."""
import unittest
import threading
import time

import test_project_semantics as fixtures
from test_research import fusion


class ProjectWorkflow(unittest.TestCase):
    setUp = fixtures.SemanticProjects.setUp
    bridge = fixtures.SemanticProjects.bridge

    def document_l1(self):
        self.projects.semantic_start(self.ident, {'model': 'fixture'})
        self.projects.semantic_process(self.ident)
        self.projects.wiki_start(self.ident, {'model': 'fixture'})
        self.projects.process(self.ident)

    def research(self):
        original = self.wiki.runner
        self.wiki.runner = lambda store, job, article, context: {'proposal': fusion(article['research_bundle'])}
        try:
            job = self.projects.ask(self.ident, {'query': 'overview', 'model': 'fixture'})
            self.projects.process_research(self.ident)
            result = self.projects.research_read(self.ident, 'job', job['job_id'])
            self.assertEqual(result['status'], 'completed', result)
            return result['payload']['run_id']
        finally:
            self.wiki.runner = original

    def test_p09_empty_l1_retry_preserves_history_through_public_reader(self):
        self.document_l1()
        old_run = self.research()
        old_result = self.projects.research_read(self.ident, 'run', old_run)['result']
        self.projects.upload(self.ident, 'report.txt', b'Navigation and legal boilerplate for this report.')
        original = self.wiki.runner
        self.wiki.runner = lambda *args: {'proposal': {'nodes': [], 'relations': []}}
        self.document_l1()
        self.wiki.runner = original
        self.assertEqual(self.projects.get(self.ident)['wiki_opinion_count'], 0)
        self.projects.wiki_start(self.ident, {'model': 'fixture', 'retry_empty': True})
        self.projects.process(self.ident)
        self.assertGreater(self.projects.get(self.ident)['wiki_opinion_count'], 0)
        self.assertIn(old_run, [r['id'] for r in self.projects.research_read(self.ident, 'runs')['runs']])
        self.assertEqual(self.projects.research_read(self.ident, 'run', old_run)['result'], old_result)

    def test_p03_completed_document_can_start_l1_while_another_file_is_running(self):
        self.projects.upload(self.ident, 'z_later.txt', b'Later file is still processing.')
        entered, release = threading.Event(), threading.Event()
        original = self.bridge
        def delayed(path, body=None, **kwargs):
            if path == '/projects/semantic' and 'Later file' in body['passages'][0]['text']:
                entered.set()
                if not release.wait(5): raise RuntimeError('fixture timeout')
                raise ValueError('This file cannot be processed')
            return original(path, body, **kwargs)
        self.wiki.bridge_request = delayed
        self.projects.semantic_start(self.ident, {'model': 'fixture', 'workers': 1})
        worker = threading.Thread(target=self.projects.semantic_process, args=(self.ident,))
        worker.start()
        try:
            self.assertTrue(entered.wait(5))
            self.assertEqual(self.projects.get(self.ident).get('available_files'), ['report.txt'])
            self.projects.wiki_start(self.ident, {'model': 'fixture'})
            self.projects.process(self.ident)
            self.assertEqual(self.projects.get(self.ident)['wiki_opinion_count'], 1)
        finally:
            release.set(); worker.join(6)
        self.assertEqual(self.projects.get(self.ident)['semantic_job']['status'], 'partial')
        self.assertEqual(self.projects.get(self.ident)['available_files'], ['report.txt'])

    def test_p04_legacy_news_binding_never_enters_project_l1(self):
        from test_server import row
        stock = 'NASDAQ:NVDA'
        store = self.wiki.store(stock)
        self.wiki.news.for_ticker('NVDA').save('google','nvda',[row('google', title='Factory investment news')],[])
        self.projects.configure(self.ident, {'news_sources':[stock]})
        before = store.graph()
        self.document_l1()
        self.assertTrue(self.l1)
        self.assertTrue(all(a['provider']=='document' for a in self.l1))
        self.assertEqual(store.graph(), before)

    def test_p05_exclude_file_changes_l1_without_deleting_document_or_research(self):
        self.projects.upload(self.ident, 'reference.txt', b'Reference market statement about production.')
        self.document_l1()
        old = self.research()
        self.projects.configure(self.ident, {'excluded_files':['reference.txt']})
        self.l1.clear()
        self.projects.wiki_start(self.ident, {'model':'fixture'})
        self.projects.process(self.ident)
        graph = self.projects.graph(self.ident)
        self.assertFalse(any(n.get('document',{}).get('path')=='reference.txt' for n in graph['nodes']))
        self.assertIn('reference.txt', self.projects.get(self.ident)['available_files'])
        self.assertTrue(any(n.get('file')=='reference.txt' for n in self.projects.semantic_graph(self.ident)['nodes']))
        self.assertTrue(self.projects.research_read(self.ident, 'run', old)['result']['claims'])

    def test_p06_l2_freezes_published_opinions_while_l1_continues(self):
        self.projects.upload(self.ident, 'second.txt', b'Governance committee approved new independent directors.')
        def distinct(path, body=None, **kwargs):
            value=self.bridge(path,body,**kwargs)
            if path=='/projects/semantic':value['groups'][0]['title']=body['passages'][0]['text'][:60]
            return value
        self.wiki.bridge_request=distinct
        self.projects.semantic_start(self.ident, {'model':'fixture'})
        self.projects.semantic_process(self.ident)
        entered, release = threading.Event(), threading.Event()
        original = self.wiki.runner
        count = [0]
        def slow(store, job, article, context):
            count[0] += 1
            if count[0] == 2:
                entered.set()
                if not release.wait(5): raise RuntimeError('fixture timeout')
            value=original(store, job, article, context)
            value['proposal']['nodes'][0]['summary']=article['summary']
            return value
        self.wiki.runner = slow
        self.projects.wiki_start(self.ident, {'model':'fixture'})
        worker = threading.Thread(target=self.projects.process, args=(self.ident,))
        worker.start()
        try:
            self.assertTrue(entered.wait(5))
            self.assertEqual(self.projects.get(self.ident).get('wiki_opinion_count'), 1)
            queued = self.projects.ask(self.ident, {'query':'overview', 'model':'fixture'})
        finally:
            release.set();worker.join(6);self.wiki.runner=original
        self.assertEqual(self.projects.get(self.ident)['wiki_opinion_count'], 2, self.projects.get(self.ident)['job'])
        self.wiki.runner=lambda store,job,article,context:{'proposal':fusion(article['research_bundle'])}
        self.projects.process_research(self.ident)
        job=self.projects.research_read(self.ident,'job',queued['job_id'])
        run=self.projects.research_read(self.ident,'run',job['payload']['run_id'])
        self.assertEqual(len(run['bundle']['opinions']), 1)

    def test_p07_pinned_news_l1_is_only_used_for_l2_and_survives_source_changes(self):
        from test_server import row
        from news_atlas.wiki.store import capture
        store=self.wiki.store('NASDAQ:NVDA')
        store.ingest([capture(row('google',title='Demand for factory equipment is increasing'))])
        store.enqueue('fixture'); self.wiki.process(store)
        version=store.graph()['version']
        self.assertGreater(version,0)
        self.document_l1()
        before=self.projects.graph(self.ident)
        self.projects.configure(self.ident, {'news_l1':[{'instrument':'NASDAQ:NVDA','version':version}]})
        body={'query':'overview','model':'fixture'}
        first=self.projects.research_preview(self.ident,body)
        self.assertTrue(any(o.get('source_instrument')=='NASDAQ:NVDA' for o in first['opinions']))
        self.assertEqual(self.projects.graph(self.ident),before)
        store.ingest([capture(row('google',title='An unrelated later opinion about a new venture'))])
        store.enqueue('fixture'); self.wiki.process(store)
        again=self.projects.research_preview(self.ident,body)
        self.assertEqual(first['opinions'],again['opinions'])
        self.assertEqual(first['manifest']['news_l1'],again['manifest']['news_l1'])
        self.assertEqual(self.projects.get(self.ident)['pending']['news'],0)

    def test_p11_project_topics_are_independent_and_manual_names_survive_l1_update(self):
        self.document_l1()
        tax=self.projects.graph(self.ident)['taxonomy']
        labels=[t['label'] for t in tax['terms']]
        self.assertIn('factory investment',labels)
        term=next(t for t in tax['terms'] if t['label']=='factory investment')
        self.assertTrue(term['node_ids'])
        self.projects.edit_taxonomy(self.ident, {'term':term['id'],'label':'產能投資','expected_revision':tax['revision_id']})
        renamed=next(t for t in self.projects.graph(self.ident)['taxonomy']['terms'] if t['id']==term['id'])
        self.assertEqual(renamed['node_ids'],term['node_ids'])
        self.projects.upload(self.ident,'new.txt',b'Factory investment plans for the next assembly line.')
        self.document_l1()
        terms=self.projects.graph(self.ident)['taxonomy']['terms']
        self.assertEqual(next(t for t in terms if t['id']==term['id'])['label'],'產能投資')

    def test_e01_cross_file_candidates_are_not_consumed_by_same_file_neighbors(self):
        paragraph='Factory production planning assembly forecast revenue customer operations. '
        dense=''.join((paragraph+str(i)+' ')*(4000//len(paragraph)+1) for i in range(6))
        self.projects.upload(self.ident,'report.txt',dense.encode())
        self.projects.upload(self.ident,'other.txt',b'Factory production follows a different organizational approach.')
        def semantic(path,body=None,**kwargs):
            if path=='/projects/semantic':
                return {'groups':[{'end':i,'title':'Manufacturing capacity','topics':['製造產能']} for i,_ in enumerate(body['passages'])],'relations':[]}
            if path=='/projects/relations':
                return {'relations':[dict(source=p['source']['id'],target=p['target']['id'],type='related',rationale='Both discuss manufacturing capacity; no agreement is implied.',source_quote=p['source']['text'][:60],target_quote=p['target']['text'][:60]) for p in body['pairs']]}
            return self.bridge(path,body,**kwargs)
        self.wiki.bridge_request=semantic
        self.projects.semantic_start(self.ident,{'model':'fixture','candidate_limit':2})
        self.projects.semantic_process(self.ident)
        graph=self.projects.semantic_graph(self.ident)
        nodes={n['id']:n for n in graph['nodes']}
        passages={n['id'] for n in nodes.values() if n['kind']=='passage' and n['file']=='report.txt'}
        linked={key for e in graph['edges'] if nodes[e['source']].get('file')!=nodes[e['target']].get('file') for key in (e['source'],e['target'])}
        self.assertTrue(passages<=linked, 'Every relevant passage has a separate cross-file candidate budget')

    def test_e07_verified_cross_file_links_are_usable_before_last_document_finishes(self):
        self.projects.upload(self.ident,'second.txt',b'Factory investment increases future production capacity.')
        self.projects.upload(self.ident,'z_last.txt',b'Last file remains in progress.')
        entered, release=threading.Event(),threading.Event()
        def semantic(path,body=None,**kwargs):
            if path=='/projects/semantic' and 'Last file' in body['passages'][0]['text']:
                entered.set();release.wait(5)
            if path=='/projects/relations':
                return {'relations':[dict(source=p['source']['id'],target=p['target']['id'],type='related',rationale='Shared manufacturing topic only.',source_quote=p['source']['text'],target_quote=p['target']['text']) for p in body['pairs']]}
            return self.bridge(path,body,**kwargs)
        self.wiki.bridge_request=semantic
        self.projects.semantic_start(self.ident,{'model':'fixture','workers':1})
        worker=threading.Thread(target=self.projects.semantic_process,args=(self.ident,));worker.start()
        try:
            self.assertTrue(entered.wait(5))
            edges=self.projects.semantic_graph(self.ident)['edges']
            self.assertTrue(any(e['type']=='related' and len(e['citations'])==2 for e in edges))
        finally:
            release.set();worker.join(6)

    def test_p05_excluding_canonical_duplicate_keeps_selected_copy_evidence(self):
        content=(self.projects.folder(self.ident)/'artifacts'/'originals'/self.projects.get(self.ident)['files'][0]['hash']).read_bytes()
        self.projects.upload(self.ident,'z_duplicate.txt',content)
        self.projects.semantic_start(self.ident,{'model':'fixture'});self.projects.semantic_process(self.ident)
        self.projects.configure(self.ident,{'excluded_files':['report.txt']})
        self.projects.wiki_start(self.ident,{'model':'fixture'});self.projects.process(self.ident)
        self.assertGreater(self.projects.get(self.ident)['wiki_opinion_count'],0)
        self.assertEqual({a['document']['path'] for a in self.l1},{'z_duplicate.txt'})

    def test_e01_dense_same_file_cannot_hide_another_file_by_node_id(self):
        from news_atlas.project_links import candidates
        nodes=[dict(id=str(i),file='a',title='Factory investment',text='Capital production plans') for i in range(501)]
        for ident in ('a_other','z_other'):
            pairs,_=candidates(nodes+[dict(nodes[0],id=ident,file='b')],budget=10000)
            self.assertEqual(sum(ident in pair for pair in pairs),501)

    def test_e02_shared_model_topics_retrieve_different_languages(self):
        self.projects.upload(self.ident,'report.txt','製造設備擴充帶動產能成長。'.encode())
        self.projects.upload(self.ident,'english.txt',b'Factory expansion increases production capacity.')
        seen=[]
        def semantic(path,body=None,**kwargs):
            if path=='/projects/semantic':
                return {'groups':[{'end':len(body['passages'])-1,'title':'Capacity','topics':['製造產能'],'aliases':['manufacturing capacity']}],'relations':[]}
            if path=='/projects/relations':
                seen.extend(body['pairs'])
                return {'relations':[]}
            return self.bridge(path,body,**kwargs)
        self.wiki.bridge_request=semantic
        self.projects.semantic_start(self.ident,{'model':'fixture'});self.projects.semantic_process(self.ident)
        self.assertTrue(any(p['source']['file']!=p['target']['file'] for p in seen))
        self.assertFalse(any(e['origin']=='llm' for e in self.projects.semantic_graph(self.ident)['edges']))

    def test_p07_news_pin_respects_explicit_api_window(self):
        from test_server import row
        from news_atlas.wiki.store import capture
        store=self.wiki.store('NASDAQ:NVDA')
        store.ingest([capture(row('google',title='Old investment evidence',day='2020-01-01'))])
        store.enqueue('fixture');self.wiki.process(store)
        self.document_l1()
        self.projects.configure(self.ident,{'news_l1':[{'instrument':'NASDAQ:NVDA','version':store.graph()['version']}]})
        result=self.projects.research_preview(self.ident,{'query':'overview','scope_mode':'window','lookback_days':1,'include_background':False})
        self.assertFalse(result['opinions'])

    def test_p07_pinned_news_remains_readable_when_original_store_disappears(self):
        from test_server import row
        from news_atlas.wiki.store import capture
        store=self.wiki.store('NASDAQ:NVDA')
        store.ingest([capture(row('google',title='Pinned production capacity evidence'))])
        store.enqueue('fixture');self.wiki.process(store)
        self.document_l1()
        pin={'instrument':'NASDAQ:NVDA','version':store.graph()['version']}
        self.projects.configure(self.ident,{'news_l1':[pin]})
        before=self.projects.research_preview(self.ident,{'query':'overview'})['opinions']
        store.folder.rename(self.root/'archived-stock')
        self.projects.configure(self.ident,{'news_l1':[pin]})
        self.assertEqual(self.projects.research_preview(self.ident,{'query':'overview'})['opinions'],before)

    def test_p11_category_merge_preserves_membership_and_does_not_change_stock_taxonomy(self):
        original=self.bridge
        def semantic(path,body=None,**kwargs):
            result=original(path,body,**kwargs)
            if path=='/projects/semantic':result['groups'][0]['topics']=['Factory investment','Production capacity']
            return result
        self.wiki.bridge_request=semantic
        stock=self.wiki.store('NASDAQ:NVDA');before=stock.graph()['taxonomy']
        self.document_l1()
        tax=self.projects.graph(self.ident)['taxonomy'];source=next(t for t in tax['terms'] if t['label']=='Factory investment');target=next(t for t in tax['terms'] if t['label']=='Production capacity')
        self.assertTrue(source['node_ids'])
        self.projects.edit_taxonomy(self.ident,{'term':source['id'],'merge_into':target['id'],'expected_revision':tax['revision_id']})
        merged=self.projects.graph(self.ident)['taxonomy']
        self.assertEqual(next(t for t in merged['terms'] if t['id']==target['id'])['node_ids'],source['node_ids'])
        self.assertEqual(stock.graph()['taxonomy'],before)
        self.projects.upload(self.ident,'new.txt',b'Factory investment rises with capacity.')
        original_runner=self.wiki.runner
        def classify_active(store,job,article,context):
            result=original_runner(store,job,article,context)
            active={t['id'] for t in article['_taxonomy']['terms'] if t['status']=='active'}
            for node in result['proposal']['nodes']:
                node['classification']['labels']=[item for item in node['classification']['labels'] if item['term_id'] in active]
            return result
        self.wiki.runner=classify_active
        self.document_l1()
        self.assertEqual(self.projects.get(self.ident)['job']['status'],'completed')
        self.assertEqual(next(t for t in self.projects.graph(self.ident)['taxonomy']['terms'] if t['id']==source['id'])['status'],'deprecated')

    def test_e07_reused_file_joins_new_file_before_last_worker_finishes(self):
        self.projects.semantic_start(self.ident,{'model':'fixture'});self.projects.semantic_process(self.ident)
        self.projects.upload(self.ident,'a_new.txt',b'Factory investment supports production planning.')
        self.projects.upload(self.ident,'z_slow.txt',b'Slow file is still being processed.')
        entered,release=threading.Event(),threading.Event()
        def semantic(path,body=None,**kwargs):
            if path=='/projects/semantic' and 'Slow file' in body['passages'][0]['text']:
                entered.set();release.wait(5)
            if path=='/projects/relations':
                return {'relations':[dict(source=p['source']['id'],target=p['target']['id'],type='related',rationale='Shared topic only',source_quote=p['source']['text'],target_quote=p['target']['text']) for p in body['pairs']]}
            return self.bridge(path,body,**kwargs)
        self.wiki.bridge_request=semantic
        self.projects.semantic_start(self.ident,{'model':'fixture','workers':1})
        worker=threading.Thread(target=self.projects.semantic_process,args=(self.ident,));worker.start()
        try:
            self.assertTrue(entered.wait(5))
            self.assertTrue(any(e['type']=='related' for e in self.projects.semantic_graph(self.ident)['edges']))
        finally:
            release.set();worker.join(6)

    def test_e07_reused_files_do_not_block_pending_document_workers(self):
        self.projects.upload(self.ident,'a_old.txt',b'Factory investment supports existing capacity.')
        self.projects.semantic_start(self.ident,{'model':'fixture','cross_document':False})
        self.projects.semantic_process(self.ident)
        self.projects.upload(self.ident,'z_new.txt',b'New factory investment needs fresh document analysis.')
        started,reviewing,release=threading.Event(),threading.Event(),threading.Event()
        def delayed(path,body=None,**kwargs):
            if path=='/projects/semantic':
                started.set();release.wait(5)
            if path=='/projects/relations':
                reviewing.set();release.wait(5)
            return self.bridge(path,body,**kwargs)
        self.wiki.bridge_request=delayed
        self.projects.semantic_start(self.ident,{'model':'fixture','workers':1})
        worker=threading.Thread(target=self.projects.semantic_process,args=(self.ident,));worker.start()
        try:
            self.assertTrue(started.wait(3),'new document batches get the first slot before restored relation work')
            self.assertFalse(reviewing.is_set(),'one shared worker cannot run document and relation models simultaneously')
            status=self.projects.get(self.ident)
            self.assertEqual(status['semantic_job']['documents']['report.txt']['status'],'completed')
            self.assertEqual(status['semantic_job']['documents']['a_old.txt']['status'],'completed')
        finally:
            release.set();worker.join(6)
        self.assertTrue(reviewing.is_set(),'restored relations still run after the shared slot becomes free')
        self.assertEqual(self.projects.get(self.ident)['semantic_job']['status'],'completed')
