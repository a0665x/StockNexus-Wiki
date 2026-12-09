"""The Project's worker count caps ready work, independently of PDF count."""
import threading
import time
import unittest
import test_project_semantics as fixtures


class ProjectWorkQueue(unittest.TestCase):
    setUp = fixtures.SemanticProjects.setUp
    bridge = fixtures.SemanticProjects.bridge

    def test_default_five_and_explicit_ten_do_not_depend_on_file_count(self):
        for value in (None, 'auto', 1, 5, 10):
            with self.subTest(workers=value):
                body = {'model': 'fixture'}
                if value is not None: body['workers'] = value
                job = self.projects.semantic_start(self.ident, body)
                self.assertEqual(job['workers'], 5 if value in (None, 'auto') else value)
                self.projects.semantic_cancel(self.ident)
        for value in (0, 11, -1, True, 1.5, '5'):
            with self.subTest(invalid=value), self.assertRaises(ValueError):
                self.projects.semantic_start(self.ident, {'model':'fixture', 'workers':value})

    def test_one_large_document_fills_workers_and_publishes_only_after_all_batches(self):
        self.projects.upload(self.ident, 'report.txt', ('Factory evidence. ' * 7200).encode())
        entered, release = threading.Event(), threading.Event()
        lock = threading.Lock()
        active = [0, 0, 0]
        def model(path, body=None, **kw):
            if path == '/projects/semantic':
                with lock:
                    active[0] += 1; active[1] = max(active[:2]); active[2] += 1
                    if active[0] == 5: entered.set()
                release.wait(4)
                with lock: active[0] -= 1
            return self.bridge(path, body, **kw)
        self.wiki.bridge_request = model
        self.projects.semantic_start(self.ident, {'model':'fixture', 'cross_document':False})
        thread = threading.Thread(target=self.projects.semantic_process, args=(self.ident,))
        thread.start()
        try:
            filled = entered.wait(2)
            self.assertFalse(self.projects.semantic_graph(self.ident)['nodes'], 'an unfinished file cannot publish')
            self.assertTrue(filled, 'one document must be able to use all five ready worker slots')
        finally:
            release.set(); thread.join(8)
        self.assertFalse(thread.is_alive())
        job = self.projects.get(self.ident)['semantic_job']
        self.assertEqual(job['status'], 'completed', job)
        self.assertEqual(active[1], 5)
        self.assertEqual(job['documents']['report.txt']['done'], active[2])

    def test_out_of_order_batches_count_successes_and_do_not_publish_early(self):
        self.projects.upload(self.ident, 'report.txt', ('Factory evidence. ' * 7200).encode())
        first, release = threading.Event(), threading.Event()
        lock = threading.Lock(); called = [0]
        def model(path, body=None, **kw):
            if path == '/projects/semantic':
                with lock: called[0] += 1; number = called[0]
                if number == 1: first.set(); release.wait(5)
            return self.bridge(path, body, **kw)
        self.wiki.bridge_request = model
        self.projects.semantic_start(self.ident, {'model':'fixture', 'cross_document':False})
        worker = threading.Thread(target=self.projects.semantic_process, args=(self.ident,)); worker.start()
        try:
            self.assertTrue(first.wait(2))
            end = time.monotonic()+3
            while time.monotonic()<end:
                row = self.projects.get(self.ident)['semantic_job']['documents']['report.txt']
                if row['done'] == row['total']-1: break
                time.sleep(.01)
            self.assertGreater(row['done'], 1)
            self.assertEqual(row['done'], row['total']-1)
            self.assertEqual(row['status'], 'processing')
            self.assertEqual(self.projects.semantic_graph(self.ident)['nodes'], [])
        finally: release.set(); worker.join(8)
        self.assertEqual(self.projects.get(self.ident)['semantic_job']['status'], 'completed')

    def test_failed_batch_retry_reuses_all_successful_out_of_order_batches(self):
        self.projects.upload(self.ident, 'report.txt', ('Factory evidence. ' * 7200).encode())
        calls = [0]; lock = threading.Lock()
        def model(path, body=None, **kw):
            if path == '/projects/semantic':
                with lock: calls[0] += 1; number = calls[0]
                if number == 3: raise ValueError('Fixture invalid grouping')
            return self.bridge(path, body, **kw)
        self.wiki.bridge_request = model
        self.projects.semantic_start(self.ident, {'model':'fixture', 'cross_document':False})
        self.projects.semantic_process(self.ident)
        job = self.projects.get(self.ident)['semantic_job']; row = job['documents']['report.txt']
        self.assertEqual(job['status'], 'failed')
        self.assertLess(row['done'], row['total'])
        self.assertFalse(self.projects.semantic_graph(self.ident)['nodes'])
        before = calls[0]
        self.projects.semantic_start(self.ident, {'model':'fixture', 'cross_document':False})
        self.projects.semantic_process(self.ident)
        self.assertEqual(self.projects.get(self.ident)['semantic_job']['status'], 'completed')
        self.assertEqual(calls[0]-before, row['total']-row['done'])

    def test_relations_and_document_batches_share_one_total_worker_limit(self):
        for i in range(4): self.projects.upload(self.ident, f'file{i}.txt', f'Factory evidence increases production number {i}.'.encode())
        active, maximum, kinds = [0], [0], set(); lock = threading.Lock()
        def model(path, body=None, **kw):
            if path in ('/projects/semantic','/projects/relations'):
                with lock: active[0] += 1; maximum[0] = max(maximum[0],active[0]); kinds.add(path)
                time.sleep(.02)
                with lock: active[0] -= 1
            return self.bridge(path, body, **kw)
        self.wiki.bridge_request = model
        self.projects.semantic_start(self.ident, {'model':'fixture', 'workers':2})
        self.projects.semantic_process(self.ident)
        job = self.projects.get(self.ident)['semantic_job']
        self.assertEqual(job['status'], 'completed', job)
        self.assertEqual(maximum[0], 2)
        self.assertEqual(len(kinds), 2)
        self.assertEqual(job['work_queue']['active'], 0)
        self.assertEqual(job['work_queue']['queued'], 0)

    def test_cancel_stops_pending_batches_and_late_results_cannot_publish(self):
        self.projects.upload(self.ident, 'report.txt', ('Factory evidence. ' * 7200).encode())
        entered, release = threading.Event(), threading.Event(); calls = [0]; lock = threading.Lock()
        def model(path, body=None, **kw):
            if path == '/projects/semantic':
                with lock:
                    calls[0] += 1
                    if calls[0]==5: entered.set()
                release.wait(4)
            return self.bridge(path,body,**kw)
        self.wiki.bridge_request = model
        self.projects.semantic_start(self.ident, {'model':'fixture', 'cross_document':False})
        worker = threading.Thread(target=self.projects.semantic_process,args=(self.ident,));worker.start()
        try:
            self.assertTrue(entered.wait(2)); self.projects.semantic_cancel(self.ident)
        finally: release.set(); worker.join(8)
        self.assertFalse(worker.is_alive())
        job = self.projects.get(self.ident)['semantic_job']
        self.assertEqual(job['status'],'cancelled');self.assertEqual(calls[0],5)
        self.assertEqual(job.get('model_calls',{}),{})
        self.assertFalse(self.projects.semantic_graph(self.ident)['nodes'])


if __name__ == '__main__': unittest.main()
