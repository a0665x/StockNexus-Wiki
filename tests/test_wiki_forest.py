"""Full News universe root coverage, independent of rendered or clicked nodes."""
import unittest,tempfile,json
from pathlib import Path
from news_atlas.graph_storage import GraphRepository
from news_atlas.wiki.compiler import WikiService
from news_atlas.wiki.store import capture
from test_server import row
from test_wiki import proposal

class ForestTests(unittest.TestCase):
    def setUp(self):
        self.tmp=tempfile.TemporaryDirectory();self.addCleanup(self.tmp.cleanup)
        self.news=GraphRepository(Path(self.tmp.name)/'news.sqlite3');self.calls=[]
        def runner(store,job,a,c):
            self.calls.append(a);return {'proposal':proposal(a),'usage':{}}
        self.service=WikiService(self.news,runner=runner,start_worker=False);self.store=self.service.store('NASDAQ:TSLA')
    def body(self,rows,dates=None):
        for provider in {a['source']['provider'] for a in rows}:
            self.news.for_ticker('TSLA').save(provider,'fixture',[a for a in rows if a['source']['provider']==provider],[])
        return dict(instrument='NASDAQ:TSLA',model='fixture',strategy='root',evidence_size=5,scope='global',date_range=dates,
            graph_universe={'ticker':'TSLA','articles':[{'id':a['id'],'provider':a['source']['provider']} for a in rows]},
            graph_settings={'relation_settings':{'entity':False,'topic':False,'title':True,'title_days':366,'title_similarity':.1,'title_terms_min':2},'exploration':{'depth':2,'branchLimit':4,'maxNodes':150}})

    def test_sampled_plan_is_stable_and_full_pass_only_credits_real_evidence(self):
        rows=[row(title='Shared Tesla delivery results and outlook',suffix=str(i),
                  day=f'2026-01-{i+1:02d}') for i in range(10)]
        body=self.body(rows)
        body['graph_settings']['exploration']['branchLimit']=12
        with self.assertRaises(ValueError):
            self.service.plan(dict(body,coverage_level='surprise'))
        seen=set()
        for level,limit in [('low',2),('medium',5),('high',10)]:
            request=dict(body,coverage_level=level)
            counts=self.service.range_counts(request)
            plan=self.service.plan(request)
            self.assertEqual(counts['maintenance'],plan['maintenance'])
            self.assertEqual(plan['trees']['total'],1)
            self.assertEqual(plan['selected'],10)
            self.assertEqual(plan['maintenance']['total'],limit)
            self.assertEqual(plan['next_batch'],limit-len(seen))
            self.service.start({'plan_id':plan['plan_id']})
            self.service.process(self.store)
            self.service.refresh(self.store)
            job=self.store.jobs()[0]
            self.assertEqual(job['status'],'completed')
            self.assertEqual(job['done'],limit-len(seen))
            self.assertTrue(seen.isdisjoint(job['payload']['revisions']))
            seen.update(job['payload']['revisions'])
            self.assertIn(capture(rows[-1])['revision_id'],seen)
            coverage=self.service.coverage(self.store)
            self.assertEqual((coverage['scope_done'],coverage['scope_total']),(limit,10))
            self.assertEqual(coverage['trees']['done'],int(level=='high'))
            self.assertEqual(coverage['maintenance']['pending'],0)
            self.assertEqual(self.service.plan(request)['next_batch'],0)
            self.assertFalse(self.store.config()['catch_up'])
            if level!='high':
                self.assertLessEqual(len(self.calls[-1]['_evidence']),limit)

    def test_tags_reuse_forest_and_leave_l1_coverage_and_model_calls_unchanged(self):
        from unittest.mock import patch
        from news_atlas.wiki.forest import prepare
        from news_atlas.source_tags import parse
        rows=[row(suffix='food',title='Restaurant earnings'),row(suffix='jobs',title='Employment report')]
        body=self.body(rows)
        args=(self.news,'NASDAQ:TSLA',body['graph_universe'],body['graph_settings'],None)
        targets,context,forest=prepare(*args)
        plan=self.service.plan(body);self.service.start({'plan_id':plan['plan_id']})
        self.service.tick();self.service.tick()
        before=self.store.graph();coverage=self.service.coverage(self.store);calls=len(self.calls)
        rows[0]['source_tags']=parse(['Food'],'massive','keywords');self.body(rows)
        with patch('news_atlas.wiki.forest.build_cached',side_effect=AssertionError('tag-only change must reuse forest')):
            self.assertEqual(prepare(*args,cached=forest),(targets,context,forest))
        next_plan=self.service.plan(body)
        self.assertEqual(next_plan['pending'],0)
        self.assertEqual(self.service.coverage(self.store),coverage)
        self.assertEqual(self.store.graph(),before);self.assertEqual(len(self.calls),calls)
    def test_no_clicked_root_full_tree_context_and_date_only_coverage(self):
        rows=[row(title='Tesla factory production earnings update',day='2026-01-02',suffix='old'),row(title='Tesla factory production earnings followup',day='2026-02-02',suffix='new'),row(title='Unrelated litigation court',day='2026-02-03',suffix='solo')]
        body=self.body(rows,{'start':'2026-02-01','end':'2026-02-28'})
        plan=self.service.plan(body)
        self.assertEqual(plan['selected'],2);self.assertEqual(plan['graph_selection']['mode'],'coverage')
        self.assertEqual(plan['graph_selection']['universe_articles'],3)
        self.service.start({'plan_id':plan['plan_id']});self.service.tick()
        c=self.service.coverage(self.store);self.assertEqual((c['scope_total'],c['scope_done'],c['scope_percent']),(2,2,100))
        self.assertTrue(any(capture(rows[0])['revision_id'] in {a['revision_id'] for a in c['_evidence']} for c in self.calls))
        self.assertEqual(len(self.store.known([capture(rows[0])])),1,'Outside-date context must not become processed coverage')
        self.assertEqual(self.service.plan(body)['pending'],0)
        count=len(self.calls);self.service.resume({'instrument':'NASDAQ:TSLA'});self.service.tick();self.assertEqual(len(self.calls),count)
    def test_all_unrendered_nodes_and_singletons_are_included(self):
        rows=[row(title='Unique '+str(i),suffix=str(i)) for i in range(810)]
        body=self.body(rows);body['graph_settings']['relation_settings'].update(title=False)
        p=self.service.plan(body);self.assertEqual(p['selected'],810)
        trees=p['graph_selection']['trees'];self.assertEqual(len(trees),810)
        self.assertEqual(len({a['id'] for tree in trees for a in tree['articles']}),810)

    def test_large_news_universe_keeps_selected_date_work_bounded(self):
        rows=[row(title='Archive report '+str(i),suffix=str(i),day='2025-01-02') for i in range(10000)]
        rows.append(row(title='Current operating report',suffix='current',day='2026-11-04'))
        body=self.body(rows,{'start':'2026-11-01','end':'2026-11-30'})
        body['graph_settings']['relation_settings']['title']=False
        body['workers']=10
        plan=self.service.plan(body)
        self.assertEqual(plan['graph_selection']['universe_articles'],10001)
        self.assertEqual((plan['selected'],plan['pending']),(1,1))
        self.assertEqual(plan['workers'],10)
        self.service.start({'plan_id':plan['plan_id']});self.service.process(self.store)
        self.assertEqual(self.store.jobs()[0]['done'],1)
        self.assertEqual(len(self.calls),1,'Worker limit must not duplicate a single eligible tree')
        # Only expanding the selected dates authorizes the other trees.
        full=self.service.plan({**body,'date_range':None})
        self.assertEqual((full['selected'],full['pending'],full['reused']),(10001,10000,1))

    def test_large_loaded_archive_filters_dates_and_revisions_before_counting(self):
        old=row(day='2026-09-19')
        current=row(day='2026-09-20',suffix='boundary')
        end=row(day='2026-12-19',suffix='last')
        later=row(day='2026-12-20',suffix='later')
        body=dict(instrument='NASDAQ:TSLA',model='fixture',scope='loaded',
                  articles=[old]*10000+[current,current,end,later],
                  date_range={'start':'2026-09-20','end':'2026-12-19'})
        self.assertEqual(self.service.range_counts(body),dict(selected=2,pending=2,reused=0))
        plan=self.service.plan(body)
        self.service.start({'plan_id':plan['plan_id']})
        self.service.process(self.store)
        self.assertEqual(self.service.range_counts(body),dict(selected=2,pending=0,reused=2))
        self.assertEqual({a['id'] for a in self.calls},{current['id'],end['id']})

    def test_large_stock_db_all_targets_are_scheduled_once_in_bounded_segments(self):
        from news_atlas.wiki.forest import groups
        rows=[row(title='Story '+str(i),suffix=str(i),day='2026-10-02') for i in range(10002)]
        body=self.body(rows,{'start':'2026-09-20','end':'2026-12-19'})
        body['graph_settings']['relation_settings']['title']=False
        body.pop('graph_universe')
        body.update(news_db=True,workers=3)
        preview=self.service.range_counts(body)
        self.assertEqual((preview['selected'],preview['pending']),(10002,10002))
        plan=self.service.plan(body)
        frozen=self.service.plans[plan['plan_id']]
        self.service.start({'plan_id':plan['plan_id']})
        payload=self.store.jobs()[0]['payload']
        queue=set(payload['revisions'])
        self.assertEqual(len(queue),10002)
        self.assertEqual(queue,{capture(a)['revision_id'] for a in rows})
        targets=[a for a in frozen['rows'] if a['revision_id'] in queue]
        credited=[]
        for evidence,_,covered in groups(targets,frozen['context_rows'],payload['graph_selection']):
            self.assertLessEqual(len(evidence),12)
            credited.extend(a['revision_id'] for a in covered)
        self.assertCountEqual(credited,queue)
        self.assertFalse(self.calls)

    def test_grounding_order_uses_index_after_upgrade(self):
        with self.store.connection() as db:
            db.execute('DROP INDEX IF EXISTS articles_by_capture')
        upgraded=self.service.store('NASDAQ:TSLA')
        with upgraded.connection() as db:
            plan=list(db.execute('EXPLAIN QUERY PLAN SELECT * FROM articles ORDER BY captured_at,id'))
        self.assertFalse(any('TEMP B-TREE' in r[3] for r in plan),[r[3] for r in plan])
    def test_preview_counts_pending_trees_from_in_range_targets(self):
        rows=[row(title=title,suffix=str(i),day='2026-11-02') for i,title in enumerate([
            'Tesla factory earnings today','Tesla factory earnings growth','Isolated court ruling'])]
        rows[2]['published_at']='2026-11-03T01:30:00+08:00'
        body=self.body(rows,{'start':'2026-11-02','end':'2026-11-02'})
        initial=self.service.plan({'instrument':'NASDAQ:TSLA','model':'fixture','articles':[rows[0],rows[2]]})
        self.service.start({'plan_id':initial['plan_id']});self.service.tick()
        calls=len(self.calls)
        preview=self.service.range_counts(body)
        self.assertEqual(preview,{'selected':3,'pending':1,'reused':2,'trees':{'total':2,'done':1,'pending':1},
                                  'maintenance':{'level':'high','total':3,'done':2,'pending':1,'omitted':0}})
        self.assertFalse(self.service.plans)
        from unittest.mock import patch
        with patch('news_atlas.wiki.forest.build_cached',side_effect=AssertionError('unexpected forest rebuild')):
            actual=self.service.plan(body)
        self.assertEqual(preview,{key:actual[key] for key in preview})
        self.assertEqual(len(self.calls),calls)
        empty=self.service.range_counts({**body,'date_range':{'start':'2026-11-03','end':'2026-11-03'}})
        self.assertEqual(empty,{'selected':0,'pending':0,'reused':0,'trees':{'total':0,'done':0,'pending':0},
                                'maintenance':{'level':'high','total':0,'done':0,'pending':0,'omitted':0}})
    def test_saved_forest_reuse_requires_exact_evidence_dates_and_rules(self):
        from unittest.mock import patch
        from news_atlas.wiki.forest import prepare
        from news_atlas.wiki.evidence import graph_options
        rows=[row(title='Tesla factory earnings update',suffix='cached')]
        body=self.body(rows);cfg=graph_options(body['graph_settings'])
        first=prepare(self.news,'NASDAQ:TSLA',body['graph_universe'],cfg,None)
        with patch('news_atlas.wiki.forest.build_cached',side_effect=AssertionError('unexpected graph rebuild')):
            reused=prepare(self.news,'NASDAQ:TSLA',body['graph_universe'],cfg,None,cached=first[2])
            self.assertEqual(reused,first)
        import copy
        for variant in ['date','rule','content','separate']:
            fresh=copy.deepcopy(body);settings=copy.deepcopy(cfg);dates=None
            if variant=='date':dates={'start':'2026-01-01','end':'2026-12-31'}
            if variant=='rule':settings['exploration']['branchLimit']=6
            if variant=='separate':fresh['graph_universe']['separate']=True
            if variant=='content':self.body([{**rows[0],'title':'Changed evidence'}])
            with patch('news_atlas.wiki.forest.build_cached',side_effect=ValueError('cache invalidated')):
                with self.assertRaisesRegex(ValueError,'cache invalidated'):
                    prepare(self.news,'NASDAQ:TSLA',fresh['graph_universe'],settings,dates,cached=first[2])
    def test_no_duplicate_tree_call_and_same_stock_boundary(self):
        rows=[row(title='Tesla factory production earnings '+str(i),suffix=str(i)) for i in range(3)]
        body=self.body(rows);p=self.service.plan(body)
        self.assertEqual(len(p['graph_selection']['trees']),1)
        self.service.start({'plan_id':p['plan_id']});self.service.tick();self.assertEqual(len(self.calls),1)
        with self.assertRaises(ValueError):self.service.plan({**body,'instrument':'NASDAQ:AAPL'})

    def test_each_sampled_tree_matches_browser_click_in_mixed_and_separate_views(self):
        import subprocess
        from news_atlas.graph_payload import graph_payload
        from news_atlas.wiki.evidence import graph_options
        rows=[row(provider=p,title='Tesla factory production earnings '+str(i),suffix=str(i)) for p in ['google','yahoo','massive'] for i in range(5)]
        body=self.body(rows)
        body['graph_settings']['exploration'].update(pathMin=0,branchLimit=3)
        cfg=graph_options(body['graph_settings'])
        graph=graph_payload(rows,self.news.for_ticker('TSLA').list_channels(),cfg['relation_settings'])
        for separate in [False,True]:
            body['graph_universe']['separate']=separate
            plan=self.service.plan(body);forest=plan['graph_selection']
            payload={'graph':graph,'cfg':cfg['exploration'],'roots':[t['root_id'] for t in forest['trees']],'separate':separate}
            js="const V=require('./dist/graph-view.js'),f=JSON.parse(require('fs').readFileSync(0,'utf8')),v=V.select(f.graph,['google','yahoo','massive'],f.separate),e=V.filterEdges(v.relations,f.cfg);console.log(JSON.stringify(f.roots.map(r=>[...V.trace(e,r,f.cfg).nodes.keys()].sort())))"
            result=subprocess.run(['node','-e',js],input=json.dumps(payload),text=True,capture_output=True,check=True)
            for tree,ids in zip(forest['trees'],json.loads(result.stdout)):
                expected=sorted({(a['provider']+'::' if separate else '')+a['id'] for a in tree['articles']})
                self.assertEqual(ids,expected)
            self.assertEqual(sum(len(t['targets']) for t in forest['trees']),len(rows))

    def test_partial_tree_failure_never_credits_unfinished_targets(self):
        rows=[row(title='Tesla factory production earnings '+str(i),suffix=str(i)) for i in range(15)]
        for a in rows:a['summary']='Factory evidence. '*650
        body=self.body(rows);body['graph_settings']['exploration'].update(branchLimit=10,depth=3,pathMin=0)
        p=self.service.plan(body);self.assertGreater(len(p['graph_selection']['trees'][0]['articles']),5)
        def fail_second(store,job,a,c):
            self.calls.append(a)
            if len(self.calls)==2:raise RuntimeError('simulated interrupted segment')
            return {'proposal':proposal(a),'usage':{}}
        self.service.runner=fail_second
        self.service.start({'plan_id':p['plan_id']});self.service.tick()
        self.assertEqual(self.store.jobs()[0]['status'],'failed')
        failed_tree=p['graph_selection']['trees'][0]
        targets={(r['provider'],r['id']) for r in failed_tree['targets']}
        pending=self.store.pending()
        self.assertEqual({(r['provider'],r['id']) for r in pending},targets)
        self.assertEqual(self.service.coverage(self.store)['scope_done'],len(rows)-len(targets))
        self.assertEqual(self.store.graph()['version'],len(self.calls)-1)
        self.assertEqual(self.calls[0]['_covered_articles'],[])
        self.assertGreater(self.calls[0]['_group']['parts'],1)
        published_first=self.calls[0]['_checkpoint']
        self.calls=[]
        def success(store,job,a,c):
            self.calls.append(a);return {'proposal':proposal(a),'usage':{}}
        self.service.runner=success
        self.service.resume({'instrument':'NASDAQ:TSLA'});self.service.tick()
        self.assertEqual(self.store.jobs()[0]['status'],'completed')
        self.assertEqual(self.service.coverage(self.store)['scope_done'],15)
        self.assertTrue(all(call['_checkpoint']!=published_first for call in self.calls),'Published segments must not be replayed on explicit resume')
        self.assertTrue(all(a['_group']['root_id']==failed_tree['root_id'] for a in self.calls))
        self.assertEqual(sum(len(a['_covered_articles']) for a in self.calls),len(targets))
        # Bookkeeping can contain the whole tree, but must not inflate LLM input.
        bodies=[]
        self.service.bridge_request=lambda path,body,**kw:bodies.append(body)
        for call in self.calls:self.service.bridge(self.store,self.store.jobs()[0],call,[])
        self.assertTrue(all('_covered_articles' not in b['article'] and len(json.dumps(b))<200000 for b in bodies))

    def test_apply_switches_active_fixed_batch_to_automatic_forest(self):
        rows=[row(title='Tesla factory production earnings '+str(i),suffix=str(i)) for i in range(3)]
        body=self.body(rows)
        p=self.service.plan({**body,'strategy':'lexical','articles':rows,'evidence_size':20})
        job=self.service.start({'plan_id':p['plan_id']})['job_id']
        self.service.bridge_request=lambda *a,**k:{}
        result=self.service.apply(body)
        self.assertTrue(result['resumed'])
        self.assertEqual(next(j for j in self.store.jobs() if j['id']==job)['status'],'cancelled')
        self.service.tick()
        self.assertEqual(len(self.calls),1)
        self.assertEqual(self.store.config()['graph_selection']['mode'],'coverage')
        self.assertEqual(self.service.coverage(self.store)['scope_done'],3)

    def test_continue_at_ten_workers_keeps_completed_tree_and_runs_ten_pending_trees_together(self):
        import threading
        # Eleven independent news trees; first finish one with the old single worker.
        rows=[row(title='Independent report '+str(i),suffix=str(i)) for i in range(11)]
        body=self.body(rows);body['graph_settings']['relation_settings']['title']=False
        plan=self.service.plan({**body,'workers':1})
        old=self.service.start({'plan_id':plan['plan_id']})['job_id']
        self.service.process(self.store,max_groups=1)
        self.assertEqual(len(self.calls),1)
        completed=self.calls[0]['revision_id']
        self.assertEqual(self.store.jobs()[0]['status'],'queued')
        self.service.bridge_request=lambda *a,**kw:{}
        resumed=self.service.apply({**body,'workers':10,'include_vix':False})
        self.assertTrue(resumed['resumed'])
        self.assertEqual(self.store.config()['workers'],10)
        barrier=threading.Barrier(10);seen=[];guard=threading.Lock()
        def runner(store,job,article,context):
            with guard:seen.append((article['revision_id'],job['call_id']))
            barrier.wait(timeout=10)  # Fails if the scheduler still has one lane.
            return {'proposal':proposal(article),'usage':{}}
        self.service.runner=runner
        self.service.process(self.store)
        jobs={job['id']:job for job in self.store.jobs()};job=jobs[resumed['job_id']]
        self.assertEqual(jobs[old]['status'],'cancelled')
        self.assertEqual(job['status'],'completed',job['error'])
        self.assertEqual(job['done'],10)
        self.assertEqual(len({call for _,call in seen}),10)
        self.assertNotIn(completed,{revision for revision,_ in seen})
        self.assertEqual(len(job['payload']['workers_state']),10)
        self.assertEqual(self.service.coverage(self.store)['scope_done'],11)
        with self.store.connection() as db:
            self.assertEqual(db.execute('SELECT count(*) FROM extractions').fetchone()[0],11)

    def test_fair_scheduler_yields_only_after_all_tree_segments_publish(self):
        rows=[row(title='Tesla factory production earnings '+str(i),suffix=str(i)) for i in range(15)]
        for a in rows:a['summary']='Factory evidence. '*650
        rows.append(row(title='Isolated unrelated court ruling',suffix='isolated'))
        body=self.body(rows);body['graph_settings']['exploration'].update(branchLimit=10,depth=3,pathMin=0)
        plan=self.service.plan(body);self.service.start({'plan_id':plan['plan_id']})
        self.service.tick(max_groups=1)
        first=len(self.calls)
        self.assertGreater(first,1,'Large tree must publish all segments before yielding')
        self.assertEqual(self.store.jobs()[0]['status'],'queued')
        self.assertEqual(self.service.coverage(self.store)['scope_done'],len(plan['graph_selection']['trees'][0]['targets']))
        root=self.calls[0]['_group']['root_id']
        self.assertEqual(first,self.calls[0]['_group']['parts'])
        for _ in plan['graph_selection']['trees']:self.service.tick(max_groups=1)
        self.assertFalse(any(a['_group']['root_id']==root for a in self.calls[first:]),'Committed segments must not be replayed')
        self.assertEqual(self.store.jobs()[0]['status'],'completed')
        self.assertEqual(self.service.coverage(self.store)['scope_done'],16)

    def test_many_roots_share_one_index_without_changing_browser_tree_results(self):
        from unittest.mock import patch
        from news_atlas.exploration import adjacency_index, trace
        rows=[row(title='Isolated '+str(i),suffix=str(i)) for i in range(8)]
        body=self.body(rows)
        body['graph_settings']['relation_settings'].update(title=False)
        observed=[]
        def checked(edges,root,cfg,**kw):
            result=trace(edges,root,cfg,**kw)
            self.assertEqual(result,trace(edges,root,cfg))
            observed.append(id(kw['adjacency']))
            return result
        with patch('news_atlas.wiki.forest.adjacency_index',wraps=adjacency_index) as build, patch('news_atlas.wiki.forest.trace',side_effect=checked):
            plan=self.service.plan(body)
        self.assertGreater(len(plan['graph_selection']['trees']),1)
        self.assertEqual(build.call_count,1)
        self.assertEqual(len(set(observed)),1)
        self.assertEqual(sum(len(t['targets']) for t in plan['graph_selection']['trees']),len(rows))

if __name__=='__main__':unittest.main()
