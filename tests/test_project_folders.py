from pathlib import Path
import tempfile
import unittest
from news_atlas.project_host import HostFolders
from news_atlas.projects import Projects
from news_atlas.wiki.compiler import WikiService
from news_atlas.graph_storage import GraphRepository

class HostFolderBDD(unittest.TestCase):
    def test_picker_grants_only_selected_host_folder_and_open_project_restores_lost_copy(self):
        with tempfile.TemporaryDirectory() as tmp:
            base=Path(tmp);source=base/'documents';source.mkdir();(source/'note.txt').write_text('Original document content')
            data=base/'data';folders=HostFolders(data,roots=[base]);wiki=WikiService(GraphRepository(data/'news-atlas.sqlite3'),start_worker=False)
            wiki.bridge_request=lambda path,body=None,**kwargs:folders.handle(body)
            projects=Projects(data,wiki=wiki,start_worker=False)
            try:
                page=folders.handle({'action':'browse','path':str(base)})
                self.assertEqual([p['name'] for p in page['entries']],['documents'])
                with self.assertRaises(ValueError):folders.handle({'action':'choose','path':str(base)})
                with self.assertRaises(ValueError):folders.handle({'action':'browse','path':'/'})
                selected=folders.handle({'action':'choose','path':str(source)})
                p=projects.create({'name':'Host source','mode':'host','folder_grant':selected['grant']})
                with self.assertRaisesRegex(ValueError,'already has a Project'):projects.create({'name':'Duplicate','mode':'host','folder_grant':selected['grant']})
                projects.scan(p['id'])
                import time;time.sleep(2.05)
                p=projects.scan(p['id']);self.assertEqual(p['pending']['added'],1)
                mirror=projects.folder(p['id'])/'files/note.txt';mirror.unlink()
                projects.scan(p['id']);self.assertEqual(mirror.read_text(),'Original document content')
                blob=projects.folder(p['id'])/'artifacts/originals'/p['files'][0]['hash'];blob.write_bytes(b'corrupt')
                projects.scan(p['id']);self.assertEqual(blob.read_text(),'Original document content')
                self.assertIsNone(projects.get(p['id'])['job'])
                self.assertNotIn('folder_grant',projects.get(p['id']))
            finally:projects.close();wiki.close()
if __name__=='__main__':unittest.main()
