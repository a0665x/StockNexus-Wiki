"""The navigation catalog must not sort or decode complete saved 3D views."""
import json
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from news_atlas.storage import Store


class SnapshotCatalogTests(unittest.TestCase):
    def test_catalog_reads_only_metadata_and_preserves_latest_fifty(self):
        with tempfile.TemporaryDirectory() as folder:
            store=Store(Path(folder)/'news.sqlite3')
            view=json.dumps({'sources':['google','massive'],'article_order':{'massive':['x'*100]*1000}})
            with store.connection() as db:
                db.executemany('INSERT INTO snapshots VALUES (?,?,?,?,?)',
                    [(str(i),'Saved '+str(i),f'2026-01-{i//24+1:02}T{i%24:02}:00:00Z','{}',view) for i in range(55)])
            decode=json.loads
            def metadata_only(value,*args,**kwargs):
                self.assertLess(len(value),100,'Catalog decoded an entire saved view')
                return decode(value,*args,**kwargs)
            with patch('news_atlas.storage.json.loads',side_effect=metadata_only):
                rows=store.list_snapshots()
            self.assertEqual([r['id'] for r in rows],list(map(str,range(54,4,-1))))
            self.assertTrue(all(r['sources']==['google','massive'] for r in rows))
            with store.connection() as db:
                plan=db.execute('EXPLAIN QUERY PLAN SELECT id,name,created_at FROM snapshots ORDER BY created_at DESC LIMIT 50').fetchall()
            self.assertFalse(any('TEMP B-TREE' in r[3] for r in plan),[tuple(r) for r in plan])
