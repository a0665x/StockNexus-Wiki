"""A background PDF draft checkpoints original text and can resume after interruption."""
import copy
from pathlib import Path
import tempfile
import unittest

from news_atlas.document_jobs import DocumentJobs
from news_atlas.document_pdf import extract_pdf
from test_document_pdf import pdf_fixture


class DocumentJobTests(unittest.TestCase):
    def setUp(self):
        tmp=tempfile.TemporaryDirectory();self.addCleanup(tmp.cleanup)
        self.root=Path(tmp.name)
        path=self.root/'fixture.pdf';path.write_bytes(pdf_fixture())
        self.draft=extract_pdf(path,'fixture.pdf')
        self.calls=[]
        def bridge(root,path,body=None):
            if path=='/wiki/models':return {'default_model':'fixture','models':[{'id':'fixture'}]}
            self.calls.append(body)
            return {'groups':[{'end':len(body['passages'])-1,'title':'Investment outlook','topics':['growth'],'instruments':[]}]}
        self.bridge=bridge
        self.jobs=DocumentJobs(self.root,start_worker=False,segment=bridge)
        self.addCleanup(self.jobs.close)

    def start(self,**kw):
        return self.jobs.start({'collection':'research','source':'reports',**self.draft,**kw})['id']

    def test_queue_completes_without_a_browser_and_originals_remain_verbatim(self):
        ident=self.start()
        with self.assertRaises(ValueError):self.start()
        self.jobs.process(ident)
        job=self.jobs.get(ident)
        self.assertEqual((job['status'],job['done']),('completed',job['total']))
        original=[r for r in self.draft['records'] if r['kind']=='passage']
        grouped=[r for r in job['draft']['records'] if r['kind']=='passage']
        self.assertLess(len(grouped),len(original))
        for row in grouped:
            peers=[r for r in original if r['parent_id']==row['parent_id']]
            self.assertEqual(row['text'],'\n\n'.join(r['text'] for r in peers))
            self.assertTrue(row['locator']['spans'])
        self.assertFalse((self.root/'graph'/'research'/'documents.sqlite3').exists())
        self.assertNotIn('records',self.jobs.list()[0])
        compact=self.jobs.get(ident,job['updated_at'])
        self.assertTrue(compact['unchanged'])
        self.assertNotIn('draft',compact)

    def test_failure_preserves_completed_section_and_resume_skips_it(self):
        def interrupted(root,path,body=None):
            if len(self.calls)==1:raise RuntimeError('Bridge offline')
            return self.bridge(root,path,body)
        self.jobs.segment=interrupted
        ident=self.start(model='fixture');self.jobs.process(ident)
        failed=self.jobs.get(ident)
        self.assertEqual(failed['status'],'failed')
        self.assertGreater(failed['done'],0)
        prior=copy.deepcopy([r for r in failed['draft']['records'] if r.get('extraction')=='model-grouped-original-text'])
        self.jobs.segment=self.bridge
        self.jobs.start({'job_id':ident});self.jobs.process(ident)
        completed=self.jobs.get(ident)
        self.assertEqual(completed['status'],'completed')
        self.assertEqual(len(self.calls),2)
        self.assertEqual([r for r in completed['draft']['records'] if r['id'] in {p['id'] for p in prior}],prior)

    def test_cancel_queued_never_calls_model_and_restart_marks_running_interrupted(self):
        ident=self.start();self.jobs.cancel(ident);self.jobs.process(ident)
        self.assertEqual(self.jobs.get(ident)['status'],'cancelled')
        self.assertEqual(self.calls,[])
        self.jobs.start({'job_id':ident})
        with self.jobs.connect() as db:db.execute("UPDATE jobs SET status='running' WHERE id=?",(ident,))
        reopened=DocumentJobs(self.root,start_worker=False,segment=self.bridge);self.addCleanup(reopened.close)
        self.assertEqual(reopened.get(ident)['status'],'interrupted')
        reopened.start({'job_id':ident});reopened.process(ident)
        self.assertEqual(reopened.get(ident)['status'],'completed')

    def test_late_model_result_after_cancel_cannot_replace_checkpoint(self):
        ident=self.start(model='fixture')
        def cancel_during_call(root,path,body=None):
            if path.endswith('/cancel'):return {}
            self.jobs.cancel(ident)
            return self.bridge(root,path,body)
        self.jobs.segment=cancel_during_call
        self.jobs.process(ident)
        result=self.jobs.get(ident)
        self.assertEqual((result['status'],result['done']),('cancelled',0))
        self.assertEqual(result['draft']['records'],self.draft['records'])
        self.jobs.archive(ident)
        self.assertEqual(self.jobs.get(ident)['status'],'archived')

    def test_resume_cannot_compete_with_new_draft_for_same_source(self):
        old=self.start();self.jobs.cancel(old)
        new=self.start()
        with self.assertRaises(ValueError):self.jobs.start({'job_id':old})
        with self.assertRaises(ValueError):self.jobs.archive(new)
        self.jobs.cancel(new);self.jobs.start({'job_id':old})
        self.assertEqual(self.jobs.get(old)['status'],'queued')

    def test_distinct_files_can_queue_in_same_collection_and_source(self):
        first=self.start()
        other=extract_pdf(self.root/'fixture.pdf','another-report.pdf')
        second=self.start(records=other['records'])
        self.assertEqual(len(self.jobs.list()),2)
        self.jobs.process(first);self.jobs.process(second)
        self.assertTrue(all(job['status']=='completed' for job in self.jobs.list()))
        self.assertTrue(all(job['label'] for job in self.jobs.list()))
