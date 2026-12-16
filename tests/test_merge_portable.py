"""Portable merge BDD using real stores, no network or model service."""
import hashlib
import io
import json
from pathlib import Path
import sqlite3
import tempfile
import unittest

from news_atlas import documents
from news_atlas.graph_storage import GraphRepository
from news_atlas.project_host import HostFolders
from news_atlas.projects import Projects
from news_atlas.wiki.compiler import WikiService
from news_atlas.wiki.store import WikiStore, capture, digest
from news_atlas.wiki.workspaces import inputs
from scripts.merge_data import run
import test_project_workflow as workflow
from test_server import row


class PortableData(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.src,self.dst = (Path(tmp.name)/p for p in ('from','to'))

    def test_market_conflict_blocks_news_prices_and_cross_store_mismatch(self):
        for root,exchange in [(self.src,'NYSE'),(self.dst,'NASDAQ')]:
            graph = GraphRepository(root/'news-atlas.sqlite3').for_ticker('ABC')
            with graph.connection() as db:
                db.execute("INSERT INTO graph_metadata VALUES ('instrument',?)",(exchange+':ABC',))
        for preview in (True,False):
            with self.assertRaisesRegex(ValueError,'Instrument mismatch'):
                run(self.src,self.dst,preview)
        self.assertFalse((self.dst/'.merge-backups').exists())
        wiki = WikiStore(self.src/'llm_wiki','NYSE:ABC')
        with self.assertRaisesRegex(ValueError,'Instrument mismatch'):
            run(wiki.folder,self.dst)
        with graph.connection() as db:
            db.execute("UPDATE graph_metadata SET value='WRONG' WHERE key='ticker'")
        with self.assertRaisesRegex(ValueError,'ticker mismatch'):
            run(self.src/'graph/ABC',graph.path.parent)

    def collection(self,root,title='Filing'):
        pdf = b'%PDF-example'
        sha = hashlib.sha256(pdf).hexdigest()
        record = dict(id='filing',kind='document',title=title,original_sha256=sha)
        result = documents.import_stream(root,'reports','manuals',io.StringIO(json.dumps(record)),False,'NASDAQ:TSLA')
        base = root/'graph/reports'
        (base/'originals').mkdir(exist_ok=True)
        (base/'originals'/(sha+'.pdf')).write_bytes(pdf)
        return base,Path(result['archive'])

    def test_mixed_wiki_and_collection_roundtrip_without_stock_authority(self):
        base,archive = self.collection(self.src)
        definition = {'stock':'NASDAQ:TSLA','collection':'reports'}
        name = 'RESEARCH:'+digest(definition)[:20].upper()
        WikiStore(self.src/'llm_wiki','NASDAQ:TSLA')
        wiki = WikiStore(self.src/'llm_wiki',name)
        with wiki.connection() as db:
            db.execute("INSERT INTO metadata VALUES ('research_inputs',?)",(json.dumps(definition),))
        with self.assertRaisesRegex(ValueError,'Missing document collection'):
            run(wiki.folder,self.dst)
        preview = run(self.src,self.dst,True)
        self.assertEqual(preview['databases']['graph/reports/documents.sqlite3']['new_attachments'],2)
        self.assertFalse(self.dst.exists())
        run(self.src,self.dst,stock_only=True)
        self.assertFalse((self.dst/'graph/reports').exists())
        self.assertFalse((self.dst/'llm_wiki'/wiki.folder.name).exists())
        report = run(self.src,self.dst)
        self.assertEqual(inputs(self.dst,name),definition)
        self.assertEqual(report['databases']['graph/reports/documents.sqlite3']['skipped_stock_bindings'],1)
        with sqlite3.connect(self.dst/'graph/reports/documents.sqlite3') as db:
            self.assertEqual(db.execute('SELECT count(*) FROM current_nodes').fetchone()[0],1)
            self.assertFalse(db.execute('SELECT * FROM wiki_bindings').fetchall())
        for f in [archive,*base.glob('originals/*')]:
            self.assertEqual(f.read_bytes(),(self.dst/f.relative_to(self.src)).read_bytes())
        repeat = run(self.src,self.dst)
        self.assertFalse(sum(r['inserted'] for r in repeat['databases'].values()))
        with wiki.connection() as db:
            db.execute("UPDATE metadata SET value='{}' WHERE key='research_inputs'")
        with self.assertRaisesRegex(ValueError,'research_inputs'):
            run(self.src,self.dst)

    def test_divergent_revision_and_wrong_hash_block_before_commit(self):
        base,_ = self.collection(self.src)
        self.collection(self.dst,'Different')
        with self.assertRaisesRegex(ValueError,'Divergent document'):
            run(self.src,self.dst)
        next(base.glob('originals/*')).write_bytes(b'corrupt')
        with self.assertRaisesRegex(ValueError,'Corrupt document'):
            run(base,self.dst.parent/'new')

    def test_deferred_revisions_union_excludes_completed_work(self):
        for root,values in [(self.src,['old','pending']),(self.dst,['local'])]:
            store = WikiStore(root/'llm_wiki','NASDAQ:NVDA')
            with store.connection() as db:
                db.execute("INSERT INTO metadata VALUES ('deferred_l1_revisions',?)",(json.dumps(values),))
        with store.connection() as db:
            db.execute("INSERT INTO articles VALUES ('old','id','2026','{}')")
            db.execute("INSERT INTO versions VALUES (1,'2026','job','test')")
            db.execute("INSERT INTO extractions VALUES ('old','test','prompt',1)")
        run(self.src,self.dst)
        with store.connection() as db:
            row = db.execute("SELECT value FROM metadata WHERE key='deferred_l1_revisions'").fetchone()
            self.assertEqual(json.loads(row[0]),['local','pending'])


class PortableProjects(unittest.TestCase):
    bridge = workflow.ProjectWorkflow.bridge
    document_l1 = workflow.ProjectWorkflow.document_l1
    research = workflow.ProjectWorkflow.research

    def setUp(self):
        workflow.ProjectWorkflow.setUp(self)
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.dst = Path(tmp.name)/'copy'
        self.folder = self.projects.folder(self.ident)

    def open_copy(self):
        wiki = WikiService(GraphRepository(self.dst/'news-atlas.sqlite3'),start_worker=False)
        self.addCleanup(wiki.close)
        projects = Projects(self.dst,wiki=wiki,start_worker=False)
        self.addCleanup(projects.close)
        return projects

    def test_reopen_graph_l1_l2_and_news_pin_without_model_or_source_stock(self):
        news = self.wiki.store('NASDAQ:NVDA')
        news.ingest([capture(row('google',title='Demand for factory equipment is increasing'))])
        news.enqueue('fixture')
        self.wiki.process(news)
        self.document_l1()
        self.projects.configure(self.ident,{'news_l1':[{'instrument':'NASDAQ:NVDA','version':1}]})
        run_id = self.research()
        calls = len(self.calls)
        preview = run(self.folder,self.dst,True)
        self.assertEqual(preview['projects'][self.ident]['news_pins'],1)
        self.assertFalse(self.dst.exists())
        run(self.folder,self.dst)
        copy = self.open_copy()
        self.assertEqual(copy.semantic_graph(self.ident)['nodes'],self.projects.semantic_graph(self.ident)['nodes'])
        self.assertEqual(copy.graph(self.ident)['nodes'],self.projects.graph(self.ident)['nodes'])
        self.assertEqual(copy.research_read(self.ident,'run',run_id)['result'],
                         self.projects.research_read(self.ident,'run',run_id)['result'])
        result = copy.research_preview(self.ident,{'query':'overview','model':'fixture'})
        self.assertTrue(any(o.get('source_instrument')=='NASDAQ:NVDA' for o in result['opinions']))
        self.assertFalse((self.dst/'llm_wiki/NVDA').exists())
        self.assertEqual(run(self.folder,self.dst)['projects'][self.ident]['action'],'duplicate')
        self.assertEqual(len(self.calls),calls)

    def test_divergent_project_requires_explicit_choice_and_backups(self):
        run(self.root,self.dst)
        copy = self.open_copy()
        previous = copy.file_bytes(self.ident,'report.txt')
        self.projects.upload(self.ident,'report.txt',b'changed')
        preview = run(self.root,self.dst,True)
        self.assertEqual(preview['blocked_projects'],[self.ident])
        self.assertEqual(preview['projects'][self.ident]['changes']['modified'],1)
        with self.assertRaisesRegex(ValueError,'Divergent Project'):
            run(self.root,self.dst)
        run(self.folder,self.dst,project_conflict='keep-local')
        self.assertEqual(copy.file_bytes(self.ident,'report.txt'),previous)
        report = run(self.folder,self.dst,project_conflict='use-source')
        before = Path(report['backup'])/'before/projects'
        self.assertTrue((before/'projects.sqlite3').is_file())
        self.assertEqual((before/self.folder.name/'files/report.txt').read_bytes(),previous)
        self.assertEqual(copy.file_bytes(self.ident,'report.txt'),b'changed')
        self.assertEqual(len(copy.list()),1)

    def test_detached_until_new_host_grant_and_no_private_files(self):
        state = self.projects.state(self.ident)
        state['folder_grant']='old-private-token'
        self.projects.save(self.ident,state)
        (self.folder/'artifacts/private').mkdir(exist_ok=True)
        (self.folder/'artifacts/private/token').write_text('secret')
        run(self.root/'projects',self.dst)
        copy = self.open_copy()
        self.assertEqual(copy.record(self.ident)['mode'],'upload')
        self.assertIsNone(copy.state(self.ident)['folder_grant'])
        self.assertFalse((copy.folder(self.ident)/'artifacts/private').exists())
        source = self.dst.parent/'new-host'
        source.mkdir()
        host = HostFolders(self.dst,roots=[source])
        copy.wiki.bridge_request=lambda path,body,**kw:host.handle(body)
        with self.assertRaises(ValueError):
            copy.reconnect(self.ident,'old-private-token')
        grant=host.handle({'action':'choose','path':str(source)})['grant']
        old = copy.state(self.ident)['files']
        result = copy.reconnect(self.ident,grant)
        self.assertEqual(result['mode'],'host')
        self.assertEqual(old,copy.state(self.ident)['files'])
        self.assertNotIn('folder_grant',result)
        with self.assertRaises(ValueError):
            copy.reconnect(self.ident,grant)

    def test_same_name_different_id_and_ignored_machine_data(self):
        copy = self.open_copy()
        other = copy.create({'name':'Documents first','mode':'upload'})
        (self.root/'private').mkdir(exist_ok=True)
        (self.root/'private/documents.sqlite3').write_bytes(b'private')
        (self.root/'unrecognized.sqlite3').write_bytes(b'unknown')
        result = run(self.root,self.dst)
        self.assertEqual(result['unsupported'],['unrecognized.sqlite3'])
        self.assertEqual({p['id'] for p in copy.list()},{self.ident,other['id']})
        self.assertEqual(len({p['name'] for p in copy.list()}),2)
        self.assertEqual(run(self.root,self.dst)['projects'][self.ident]['action'],'duplicate')

    def test_reject_busy_and_symlinked_original(self):
        original = next(self.folder.glob('artifacts/originals/*'))
        saved = original.rename(original.with_suffix('.old'))
        original.symlink_to(saved)
        with self.assertRaisesRegex(ValueError,'Symlink'):
            run(self.folder,self.dst)
        self.projects.semantic_start(self.ident,{'model':'fixture'})
        with self.assertRaisesRegex(ValueError,'busy'):
            run(self.folder,self.dst)
        self.assertFalse(self.dst.exists())
