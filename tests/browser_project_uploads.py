"""Native picker + real HTTP/SQLite upload journey; no model work or production data."""
import base64
import json
import os
from pathlib import Path
import tempfile
import threading
import time
from urllib.parse import parse_qs,urlsplit
from unittest.mock import patch

import server
from browser_chat_language import Browser
from browser_projects import fill,wait
from browser_wiki_timeline import click,viewport
from browser_research_workbench import choose
from news_atlas.graph_storage import GraphRepository
from news_atlas.projects import Projects
from news_atlas.wiki.compiler import WikiService
from test_document_pdf import pdf_fixture


def main():
    output=Path(os.environ.get('UPLOAD_BDD_OUTPUT','/tmp/stocknexus-project-uploads'))
    output.mkdir(parents=True,exist_ok=True);steps=[];started=time.monotonic()
    def checkpoint(page,name):
        page.call('Page.bringToFront')
        (output/(name+'.png')).write_bytes(base64.b64decode(page.call('Page.captureScreenshot',{'format':'png'})['data']))
        steps.append({'scenario':name,'status':'passed','elapsed_seconds':round(time.monotonic()-started,3)})
        (output/'report.json').write_text(json.dumps({'boundary':'real Chromium native-picker events, HTTP and SQLite; no model calls','steps':steps},ensure_ascii=False,indent=2))
        print('PASS '+name,flush=True)
    with tempfile.TemporaryDirectory(prefix='project-upload-bdd-') as tmp:
        root=Path(tmp);news=GraphRepository(root/'data/news-atlas.sqlite3');model_calls=[]
        wiki=WikiService(news,runner=lambda *a:model_calls.append(a),start_worker=False)
        wiki.bridge_request=lambda *a,**kw: (_ for _ in ()).throw(RuntimeError('Model bridge is deliberately unavailable'))
        projects=Projects(news.data_root,wiki=wiki,start_worker=False);uploads=[];failures={'retry.txt'}
        entered=threading.Event();release=threading.Event()
        class Handler(server.Handler):
            def log_message(self,*args):pass
            def do_GET(self):
                if self.path=='/api/wiki/models':self.json_response(503,{'error':'Model bridge unavailable'});return
                if self.path=='/api/arena/runs':self.json_response(200,{'runs':[]});return
                super().do_GET()
            def do_POST(self):
                u=urlsplit(self.path)
                if u.path=='/api/projects/upload':
                    path=parse_qs(u.query)['path'][0];uploads.append(path)
                    if path in failures:
                        failures.remove(path);self.rfile.read(int(self.headers['Content-Length']));self.json_response(503,{'error':'Temporary upload failure'});return
                    if path=='slow.txt':entered.set();assert release.wait(30)
                super().do_POST()
        http=server.ThreadingHTTPServer(('127.0.0.1',0),Handler);http.store=news;http.wiki=wiki;http.projects=projects
        url=f'http://127.0.0.1:{http.server_port}';threading.Thread(target=http.serve_forever,daemon=True).start()
        browser=None
        try:
            with patch.dict(os.environ,{'NEWS_ATLAS_WIKI_ORIGINS':url}):
                browser=Browser(root/'chrome');page=browser.page(url);viewport(page,1393,1000)
                events=[];recv=page.ws.recv
                def observe(*args,**kwargs):
                    value=recv(*args,**kwargs);parsed=json.loads(value)
                    if parsed.get('method')=='Page.fileChooserOpened':events.append(parsed['params'])
                    return value
                page.ws.recv=observe;page.call('Page.enable');page.call('Page.setInterceptFileChooserDialog',{'enabled':True})
                def select_files(button,selector,files):
                    before=len(events);click(page,button);page.js('0');assert len(events)>before,'button must open the native picker'
                    doc=page.call('DOM.getDocument',{'depth':-1})['root']['nodeId']
                    node=page.call('DOM.querySelector',{'nodeId':doc,'selector':selector})['nodeId']
                    page.call('DOM.setFileInputFiles',{'nodeId':node,'files':[str(p) for p in files]})
                wait(page,"typeof document.querySelector('#modeDocuments')?.onclick==='function'")
                click(page,'#modeDocuments');wait(page,"!!document.querySelector('#projectPicker') && !!window.AtlasProjects")
                choose(page,'#projectPicker','__new__');click(page,'#uploadAlternative summary');click(page,'#useHostFolder');fill(page,'#projectName','Uploaded research')
                click(page,'#chooseProjectFiles');page.js('0');assert events[-1]['mode']=='selectMultiple'
                assert not page.js("document.querySelector('#projectFolderDialog').open")
                assert projects.list()==[]
                checkpoint(page,'01-native-picker-cancel-no-project')
                pdf=root/'report.pdf';pdf.write_bytes(pdf_fixture());text=root/'retry.txt';text.write_text('Source passage without a publication date.');bad=root/'unsupported.exe';bad.write_bytes(b'not supported')
                select_files('#chooseProjectFiles','#newProjectFiles',[pdf,text,bad]);wait(page,"document.querySelectorAll('#newFileList li').length===3")
                assert projects.list()==[] and not model_calls
                checkpoint(page,'02-staged-files-types-and-sizes')
                click(page,'#createProjectButton');wait(page,"document.querySelector('#uploadQueue').textContent.includes('Temporary upload failure')")
                ident=projects.list()[0]['id'];assert len(projects.list())==1
                assert [f['path'] for f in projects.get(ident)['files']]==['report.pdf']
                checkpoint(page,'03-partial-upload-keeps-success')
                click(page,'#sendProjectUploads');wait(page,"document.querySelectorAll('#projectFiles .project-file').length===2")
                assert uploads.count('report.pdf')==1 and uploads.count('retry.txt')==2
                assert not projects.get(ident).get('semantic_job') and not model_calls
                assert page.js("document.querySelector('#updateButton').disabled"),'missing model never blocks file management'
                checkpoint(page,'04-retry-only-failed-files-no-model')
                dropped=root/'dropped.txt';dropped.write_text('Dropped evidence')
                point=page.js("(()=>{const el=document.querySelector('#projectUploadManager');el.scrollIntoView({block:'center'});const r=el.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()")
                for kind in ('dragEnter','dragOver','drop'):
                    page.call('Input.dispatchDragEvent',{'type':kind,**point,'data':{'items':[],'files':[str(dropped)],'dragOperationsMask':1}})
                wait(page,"document.querySelector('#uploadQueue').textContent.includes('dropped.txt')")
                click(page,'#sendProjectUploads');wait(page,"document.querySelectorAll('#projectFiles .project-file').length===3")
                assert not model_calls
                checkpoint(page,'05-drop-files-through-browser-input')
                slow=root/'slow.txt';slow.write_text('Late upload for the original project.')
                select_files('#addProjectFiles','#moreProjectFiles',[slow]);click(page,'#sendProjectUploads');assert entered.wait(5)
                click(page,'#modeWiki');click(page,'#modeDocuments');release.set()
                wait(page,"document.querySelectorAll('#projectFiles .project-file').length===4")
                assert set(f['path'] for f in projects.get(ident)['files'])=={'report.pdf','retry.txt','slow.txt','dropped.txt'}
                page.call('Page.reload');wait(page,"document.querySelector('#activeProject')?.textContent==='Uploaded research'")
                assert len(projects.list())==1 and not model_calls
                # File removal is explicit; old originals remain independently readable.
                original_hash=next(f['hash'] for f in projects.get(ident)['files'] if f['path']=='retry.txt')
                page.js("window.confirm=()=>true")
                click(page,'#projectFileDetails summary');click(page,'#projectFiles [data-path="retry.txt"] .project-file-remove');wait(page,"document.querySelectorAll('#projectFiles .project-file').length===3")
                assert (projects.folder(ident)/'artifacts/originals'/original_hash).read_text()==text.read_text()
                checkpoint(page,'06-reopen-and-file-management-without-bridge')
                # A directory picker uses browser-selected relative paths, not a server grant.
                folder=root/'folder';(folder/'nested').mkdir(parents=True);(folder/'nested'/'note.md').write_text('Nested source')
                select_files('#addProjectFolder','#moreProjectFolder',[folder]);wait(page,"document.querySelector('#uploadQueue').textContent.includes('nested/note.md')")
                click(page,'#sendProjectUploads');wait(page,"document.querySelectorAll('#projectFiles .project-file').length===4")
                assert 'folder/nested/note.md' in {f['path'] for f in projects.get(ident)['files']}
                page.language('en');viewport(page,420,950)
                wait(page,"document.querySelector('#addProjectFiles').textContent==='Add files…'")
                assert page.js("document.documentElement.scrollWidth<=innerWidth+2")
                assert page.js("document.querySelector('#projectLeft').clientHeight>400"),'file manager must not collapse into a tiny nested scroller'
                checkpoint(page,'07-folder-upload-and-narrow-english')
                # Reproduce the user's folder-first flow with an empty project name and an offline model service.
                viewport(page,1393,1000);page.language('zh-Hant');choose(page,'#projectPicker','__new__');click(page,'#uploadAlternative summary');click(page,'#useHostFolder');fill(page,'#projectName','')
                assert page.js("!document.querySelector('#projectStart').hidden && document.querySelector('#projectLeft').contains(document.querySelector('#projectModel'))")
                assert page.js("document.querySelector('#projectModel').disabled && !document.querySelector('#projectModelStatus').hidden")
                select_files('#chooseUploadFolder','#newProjectFolder',[folder])
                wait(page,"document.querySelector('#projectName').value==='folder' && !document.querySelector('#createProjectButton').disabled")
                assert page.js("document.querySelector('#newFileList').textContent.includes('folder/nested/note.md')")
                assert len(projects.list())==1 and not model_calls
                checkpoint(page,'08-folder-first-default-name-and-visible-model-settings')
                click(page,'#projectProcessingSettings');wait(page,"document.querySelector('#projectRelationDialog').open")
                assert not page.js("document.querySelector('#newsDays') || document.querySelector('#edgeType option[value=temporal]')")
                assert '新聞' not in page.js("document.querySelector('#projectRelationDialog').textContent")
                checkpoint(page,'09-personal-document-settings-without-news-filter')
                click(page,'#closeProjectSettings');click(page,'#createProjectButton')
                wait(page,"document.querySelector('#activeProject').textContent==='folder' && document.querySelectorAll('#projectFiles .project-file').length===1")
                created=next(p for p in projects.list() if p['id']!=ident)
                assert created['name']=='folder' and created['news_sources']==[] and not created.get('semantic_job')
                assert not model_calls
                checkpoint(page,'10-folder-project-created-and-uploaded-without-model')
                # Dropping a directory must traverse its files, not treat the folder itself as an empty file.
                choose(page,'#projectPicker','__new__');fill(page,'#projectName','')
                point=page.js("(()=>{const el=document.querySelector('#projectDropzone');el.scrollIntoView({block:'center'});const r=el.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()")
                for kind in ('dragEnter','dragOver','drop'):
                    page.call('Input.dispatchDragEvent',{'type':kind,**point,'data':{'items':[],'files':[str(folder)],'dragOperationsMask':1}})
                wait(page,"document.querySelector('#newFileList').textContent.includes('folder/nested/note.md') && !document.querySelector('#createProjectButton').disabled")
                assert page.js("document.querySelector('#projectName').value")==folder.name
                assert len(projects.list())==2 and not model_calls
                checkpoint(page,'11-native-folder-drop-stages-nested-files')
                assert not model_calls and projects.get(ident)['news_sources']==[]
                print('PASS native uploads, retries, navigation, versioned originals, folders and responsive layout',flush=True)
        except Exception:
            if browser:
                print(page.js('document.body.innerText'),flush=True)
                page.call('Page.bringToFront');(output/'failure.png').write_bytes(base64.b64decode(page.call('Page.captureScreenshot',{'format':'png'})['data']))
            raise
        finally:
            release.set();projects.close();wiki.close()
            if browser:browser.close()
            http.shutdown();http.server_close()


if __name__=='__main__':main()
