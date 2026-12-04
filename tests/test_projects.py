"""Project BDD through its public service, real folders and SQLite; models are fixtures."""
from pathlib import Path
import tempfile
import unittest

from news_atlas.projects import Projects
from news_atlas.graph_storage import GraphRepository
from news_atlas.wiki.compiler import WikiService
from test_wiki import proposal
from test_server import row
from test_research import fusion


class ProjectBDD(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)
        self.source = self.root / 'source'
        self.source.mkdir()
        self.clock = [100.0]
        self.calls = []
        self.news = GraphRepository(self.root/'data'/'news-atlas.sqlite3')
        def runner(store, job, article, context):
            self.calls.append(article)
            if article.get('research_bundle'):
                return {'proposal':fusion(article['research_bundle']),'usage':{}}
            result = proposal(article)
            if article.get('document'):
                result['nodes'][0]['citations'] = [{'revision_id':article['revision_id'], 'field':'summary', 'quote':article['summary']}]
            return {'proposal':result,'usage':{}}
        self.wiki = WikiService(self.news, runner=runner, start_worker=False)
        self.addCleanup(self.wiki.close)
        self.projects = Projects(self.root / 'data', roots=[self.source],
                                 clock=lambda: self.clock[0], start_worker=False, wiki=self.wiki)
        self.addCleanup(self.projects.close)

    def settle(self, ident):
        self.projects.scan(ident)
        self.clock[0] += 10
        return self.projects.scan(ident)

    def ready(self):
        (self.source/'notes.txt').write_text('Capital spending rose with customer demand.')
        ident = self.projects.create({'name':'Capital','folder':str(self.source)})['id']
        self.settle(ident)
        self.projects.update(ident,{'model':'fixture'})
        self.projects.process(ident)
        self.assertEqual(self.projects.get(ident)['job']['status'],'completed')
        return ident

    def test_P01_P21_create_reuse_rename_and_scan_without_ai(self):
        for i in range(7):
            path = self.source / 'nested' / f'{i}.pdf'
            path.parent.mkdir(exist_ok=True)
            path.write_bytes(b'%PDF-1.4\n' + str(i).encode())
        p = self.projects.create({'name':'Research pool', 'folder':str(self.source)})
        repeated = self.projects.create({'name':'Duplicate click', 'folder':str(self.source)})
        self.assertEqual(repeated['id'], p['id'])
        p = self.settle(p['id'])
        self.assertEqual(p['pending']['added'], 7)
        self.assertEqual(p['job'], None)
        self.assertFalse(p['published'])
        self.assertEqual(len(p['files']), 7)
        self.assertEqual(p['news_sources'], [])
        self.assertEqual(self.projects.file_bytes(p['id'], 'nested/0.pdf'), b'%PDF-1.4\n0')
        renamed = self.projects.configure(p['id'], {'name':'New name'})
        self.assertEqual(renamed['id'], p['id'])
        self.assertEqual(len(self.projects.list()), 1)
        self.assertEqual(self.calls, [])

    def test_P02_P03_P10_manual_incremental_update_is_atomic_and_idempotent(self):
        (self.source/'notes.txt').write_text('Capital spending rose with customer demand.')
        p = self.projects.create({'name':'Capital', 'folder':str(self.source)})
        ident = p['id']
        self.settle(ident)
        self.assertEqual(self.calls, [])
        job = self.projects.update(ident, {'model':'fixture'})
        self.assertEqual(self.projects.update(ident, {'model':'fixture'})['id'], job['id'])
        self.assertEqual(self.projects.graph(ident)['nodes'], [])
        self.projects.process(ident)
        p = self.projects.get(ident)
        self.assertEqual(p['job']['status'], 'completed', p['job'])
        self.assertTrue(self.projects.graph(ident)['nodes'])
        self.assertEqual(p['pending']['total'], 0)
        calls = len(self.calls)
        self.assertEqual(self.projects.update(ident, {'model':'fixture'})['status'], 'noop')
        self.assertEqual(len(self.calls), calls)
        (self.source/'more.txt').write_text('Production investment increased alongside capacity.')
        p = self.settle(ident)
        self.assertEqual(p['pending']['added'], 1)
        self.assertEqual(len(self.calls), calls)
        old = self.projects.graph(ident)
        self.projects.update(ident, {'model':'fixture'})
        self.assertEqual(self.projects.graph(ident), old)
        self.projects.process(ident)
        self.assertEqual(self.projects.get(ident)['job']['status'],'completed')
        self.assertEqual(len(self.calls), calls+1)

    def test_P05_P07_content_identity_survives_rename_duplicates_and_revert(self):
        ident = self.ready()
        calls = len(self.calls)
        path = self.source/'notes.txt'
        original = path.read_text()
        path.write_text('Temporary revision')
        self.assertEqual(self.settle(ident)['pending']['modified'],1)
        path.write_text(original)
        self.assertEqual(self.settle(ident)['pending']['total'],0)
        path.rename(self.source/'renamed.txt')
        (self.source/'copy.txt').write_text(original)
        self.settle(ident)
        self.projects.update(ident,{'model':'fixture'})
        self.projects.process(ident)
        self.assertEqual(len(self.calls),calls)
        self.assertEqual(self.projects.get(ident)['pending']['total'],0)
        self.assertEqual(len([n for n in self.projects.graph(ident)['nodes'] if n['kind']=='ArticleRevision']),1)

    def test_P08_P09_source_outage_does_not_delete_but_explicit_update_removes(self):
        ident = self.ready()
        original = self.projects.graph(ident)
        moved = self.root/'offline'
        self.source.rename(moved)
        p = self.projects.scan(ident)
        self.assertEqual(p['scan_status'],'unavailable')
        self.assertEqual(p['pending']['removed'],0)
        self.assertEqual(self.projects.graph(ident),original)
        moved.rename(self.source)
        (self.source/'notes.txt').unlink()
        self.assertEqual(self.settle(ident)['pending']['removed'],1)
        self.assertEqual(self.projects.graph(ident),original)
        self.projects.update(ident,{'model':'fixture'})
        self.projects.process(ident)
        self.assertEqual(self.projects.graph(ident)['nodes'],[])

    def test_P04_P06_P11_P12_failed_cancelled_and_interrupted_updates_keep_complete_graph(self):
        ident = self.ready()
        before = self.projects.graph(ident)
        (self.source/'notes.txt').write_text('Revised capital spending outlook.')
        self.settle(ident)
        self.projects.update(ident,{'model':'fixture'})
        run = self.wiki.runner
        def cancel_late(store,job,article,context):
            (self.source/'next.txt').write_text('Next batch evidence.')
            self.settle(ident)
            self.assertEqual(self.projects.get(ident)['pending_next']['added'],1)
            self.projects.cancel(ident)
            return run(store,job,article,context)
        self.wiki.runner = cancel_late
        self.projects.process(ident)
        self.assertEqual(self.projects.get(ident)['job']['status'],'cancelled')
        self.assertEqual(self.projects.graph(ident),before)
        self.assertEqual(self.projects.get(ident)['pending']['total'],2)
        def failure(*args):
            raise RuntimeError('Fixture model unavailable')
        self.wiki.runner = failure
        self.projects.update(ident,{'model':'fixture'})
        self.projects.process(ident)
        self.assertEqual(self.projects.get(ident)['job']['status'],'failed')
        self.assertEqual(self.projects.graph(ident),before)
        def restart(store,job,article,context):
            restarted = Projects(self.root/'data',roots=[self.source],wiki=self.wiki,start_worker=False)
            self.addCleanup(restarted.close)
            self.assertEqual(restarted.get(ident)['job']['status'],'interrupted')
            return run(store,job,article,context)
        self.wiki.runner = restart
        self.projects.update(ident,{'model':'fixture'})
        self.projects.process(ident)
        self.assertEqual(self.projects.get(ident)['job']['status'],'interrupted')
        self.assertEqual(self.projects.graph(ident),before)
        self.wiki.runner = run
        self.projects.update(ident,{'model':'fixture'})
        self.projects.process(ident)
        self.assertEqual(self.projects.get(ident)['job']['status'],'completed')
        self.assertEqual(self.projects.get(ident)['pending']['total'],0)

    def test_P13_P14_P15_P17_P20_multiple_news_sources_are_explicit_and_isolated(self):
        ident = self.ready()
        stock = self.wiki.store('NASDAQ:TSLA')
        before = stock.graph()
        for symbol in ('TSLA','SPACE'):
            news = self.news.for_ticker(symbol)
            if symbol == 'SPACE':
                self.wiki.store('COMPANY:SPACE')
            news.save('google',symbol,[row('google',title=symbol+' capital spending',suffix=symbol)],[])
        other = self.projects.create({'name':'Other','mode':'upload'})['id']
        with self.assertRaises(ValueError):self.projects.configure(ident,{'news_sources':['company:Unavailable']})
        self.projects.configure(ident,{'news_sources':['NASDAQ:TSLA','COMPANY:SPACE']})
        self.assertEqual(self.projects.get(ident)['pending']['news'],2)
        self.assertEqual(self.projects.get(ident)['source_gaps'],[])
        self.projects.update(ident,{'model':'fixture'})
        self.projects.process(ident)
        self.assertEqual(self.projects.get(ident)['job']['status'],'completed')
        articles=[n for n in self.projects.graph(ident)['nodes'] if n['kind']=='ArticleRevision']
        self.assertEqual(len(articles),3)
        self.assertEqual({n['provider'] for n in articles},{'document','google'})
        self.assertEqual(stock.graph(),before)
        self.assertEqual(self.projects.graph(other)['nodes'],[])
        self.projects.configure(ident,{'news_sources':[]})
        self.projects.update(ident,{'model':'fixture'})
        self.projects.process(ident)
        self.assertEqual(len([n for n in self.projects.graph(ident)['nodes'] if n['kind']=='ArticleRevision']),1)
        self.assertEqual(sum(s['articles'] for s in self.wiki.news_catalog()),2)

    def test_P18_P19_undated_project_research_and_stale_results(self):
        ident = self.ready()
        whole = self.projects.research_preview(ident,{'query':'overview','scope_mode':'project'})
        self.assertEqual(len(whole['opinions']),1)
        window = self.projects.research_preview(ident,{'query':'overview','scope_mode':'window'})
        self.assertEqual(window['opinions'],[])
        background = self.projects.research_preview(ident,{'query':'overview','scope_mode':'window','include_background':True})
        self.assertEqual(len(background['opinions']),1)
        self.assertEqual(background['manifest']['period_count'],0)
        self.assertEqual(background['opinions'][0]['evidence_role'],'background')
        job = self.projects.ask(ident,{'query':'overview','scope_mode':'project','model':'fixture'})
        self.projects.process_research(ident)
        result = self.projects.research_read(ident,'job',job['job_id'])
        self.assertEqual(result['status'],'completed',result)
        run_id = result['payload']['run_id']
        self.assertFalse(self.projects.research_read(ident,'run',run_id)['stale'])
        (self.source/'notes.txt').write_text('Capital spending declined as demand slowed.')
        self.settle(ident)
        calls = sum('research_bundle' in a for a in self.calls)
        self.projects.update(ident,{'model':'fixture'})
        self.projects.process(ident)
        prior = self.projects.research_read(ident,'run',run_id)
        self.assertTrue(prior['stale'])
        self.assertTrue(prior['result']['claims'])
        self.assertEqual(sum('research_bundle' in a for a in self.calls),calls)

    def test_P22_P24_upload_and_linked_folder_boundaries(self):
        secret = self.root/'outside.txt'
        secret.write_text('Must not enter the project')
        (self.source/'escape.txt').symlink_to(secret)
        (self.source/'unsupported.bin').write_bytes(b'opaque')
        for directory in ('a','b'):
            (self.source/directory).mkdir()
            (self.source/directory/'same.txt').write_text(directory+' distinct evidence')
        ident = self.projects.create({'name':'Folder','folder':str(self.source)})['id']
        p = self.settle(ident)
        self.assertEqual({f['path'] for f in p['files']},{'a/same.txt','b/same.txt','unsupported.bin'})
        self.assertIn('escape.txt',p['skipped'])
        self.assertEqual(p['pending']['added'],2)
        uploaded = self.projects.create({'name':'Upload','mode':'upload'})['id']
        self.projects.upload(uploaded,'folder/report.txt',b'Uploaded original')
        self.assertEqual(self.projects.scan(uploaded)['mode'],'upload')
        self.assertIsNone(self.projects.get(uploaded)['source'])
        for path in ('../outside.txt','/absolute.txt','dir/../../outside.txt'):
            with self.assertRaises(ValueError):
                self.projects.upload(uploaded,path,b'Invalid')
        self.assertEqual(self.calls,[])

    def test_P04_partial_and_corrupt_pdf_never_publish(self):
        ident = self.ready()
        before = self.projects.graph(ident)
        (self.source/'broken.pdf').write_bytes(b'%PDF-1.4\nnot complete')
        self.projects.scan(ident)
        with self.assertRaises(ValueError):self.projects.update(ident,{'model':'fixture'})
        calls = len(self.calls)
        self.settle(ident)
        self.projects.update(ident,{'model':'fixture'})
        self.projects.process(ident)
        self.assertEqual(self.projects.get(ident)['job']['status'],'failed')
        self.assertEqual(self.projects.graph(ident),before)
        self.assertEqual(len(self.calls),calls)

    def test_P23_project_never_binds_into_continuous_stock_l1(self):
        from news_atlas import documents
        from news_atlas.wiki.document_evidence import snapshot
        ident = self.ready()
        self.assertEqual(snapshot(self.root/'data','NASDAQ:TSLA'),([],[]))
        with self.assertRaises(ValueError):
            documents.bind_source(self.root/'data','legacy','source','PROJECT:'+ident)
        stock = self.wiki.store('NASDAQ:TSLA')
        stock.configure({'enabled':True,'model':'fixture','subscriptions':[], 'include_documents':True,'revision_ids':[],'document_ids':[]})
        calls = len(self.calls)
        self.wiki.refresh(stock)
        self.assertEqual(stock.graph()['nodes'],[])
        self.assertEqual(len(self.calls),calls)

    def test_P21_one_time_upload_creation_is_idempotent_after_lost_response(self):
        body={'name':'Uploaded pool','mode':'upload','request_id':'bdd-create-request'}
        p=self.projects.create(body)
        self.assertEqual(self.projects.create(body)['id'],p['id'])
        self.assertEqual(len(self.projects.list()),1)

    def test_P16_same_filename_does_not_create_entity_or_cross_company_edges(self):
        ident=self.projects.create({'name':'Separate subjects','mode':'upload'})['id']
        self.projects.upload(ident,'company-a/Expansion.txt',b'Company A increased factory investment.')
        self.projects.upload(ident,'company-b/Expansion.txt',b'Company B reduced launch investment.')
        def separate(store,job,article,context):
            result=proposal(article)
            result['nodes'][0].update(summary=article['summary'],scope=article['summary'].split(' investment')[0],
                citations=[{'revision_id':article['revision_id'],'field':'summary','quote':article['summary']}])
            return {'proposal':result}
        self.wiki.runner=separate
        self.projects.update(ident,{'model':'fixture'});self.projects.process(ident)
        graph=self.projects.graph(ident)
        self.assertEqual(len([n for n in graph['nodes'] if n['kind']=='ArticleRevision']),2)
        self.assertEqual(len([n for n in graph['nodes'] if n['kind']=='Claim']),2)
        self.assertFalse(any(e['relation_type']=='RELATED_TO' for e in graph['edges']))


if __name__ == '__main__':
    unittest.main()
