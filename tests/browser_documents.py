"""Real document upload UI and SQLite; temporary data, no model or news calls."""
import base64
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import threading
import time
from unittest.mock import patch

from browser_chat_language import Browser
from browser_wiki_timeline import click, key, viewport
import server
from news_atlas.documents import query
from news_atlas.graph_storage import GraphRepository
from test_document_pdf import pdf_fixture


ROOT = Path(__file__).resolve().parents[1]


def main():
    output=Path(os.environ.get('DOCUMENT_BDD_OUTPUT','/tmp/stocknexus-documents-bdd'))
    output.mkdir(parents=True,exist_ok=True)
    events=[];passed=False
    def record(page,name,started,expected):
        events.append({'scenario':name,'status':'passed','wait_ms':round((time.monotonic()-started)*1000),'expected':expected,
                       'view':page.js("({status:document.querySelector('#importStatus').textContent,preview:document.querySelector('#documentPreview').open,count:document.querySelector('#previewCount').textContent,errors:document.querySelector('#previewFileErrors')?.textContent||''})")})
        (output/f'{len(events):02}-{name}.png').write_bytes(base64.b64decode(page.call('Page.captureScreenshot',{'format':'png'})['data']))
        (output/'report.json').write_text(json.dumps({'boundary':'real HTTP/SQLite/Chromium; model writes rejected','events':events},ensure_ascii=False,indent=2))
    with tempfile.TemporaryDirectory(prefix='atlas-documents-') as tmp:
        folder = Path(tmp)
        data = folder / 'data'
        unexpected = []
        prepared = []

        class Handler(server.Handler):
            def log_message(self, *args):
                pass

            def do_POST(self):
                if self.path.startswith('/api/documents/prepare?'):
                    prepared.append(self.path)
                if self.path.startswith(('/api/documents/import?','/api/documents/prepare?')):
                    return super().do_POST()
                # The real global-language workbench may persist view preferences.
                # This does not permit document jobs, Wiki compilation or model calls.
                if self.path=='/api/workspace':
                    return super().do_POST()
                unexpected.append(self.path)
                self.json_response(403, {'error': 'Only document import is allowed in this test'})

        http = server.ThreadingHTTPServer(('127.0.0.1', 0), Handler)
        http.store = GraphRepository(data / 'news-atlas.sqlite3')
        url = f'http://127.0.0.1:{http.server_port}'
        thread = threading.Thread(target=http.serve_forever, daemon=True)
        thread.start()
        browser = None
        try:
            with patch.dict(os.environ, {'NEWS_ATLAS_WIKI_ORIGINS': url}):
                browser = Browser(folder / 'browser')
                page = browser.page(url + '/documents')
                page.wait("document.querySelector('#importDocuments')?.onsubmit != null")
                page.check('document graph keeps layout guidance behind a named control',
                           "document.querySelector('#layoutNote').hidden&&!!document.querySelector('[aria-describedby=layoutNote]')")
                click(page,'button[aria-describedby=layoutNote]')
                page.check('opening layout help explains distance and leaves import idle',
                           "document.querySelector('#layoutNote').innerText.includes('遠近由布局決定')&&"
                           "!document.querySelector('#importStatus').textContent")
                key(page,'Escape',27)
                assert page.js("document.querySelector('#layoutNote').hidden")

                def upload(path, mode='apply', source='manuals'):
                    page.js("document.querySelector('[name=source]').value=" + json.dumps(source))
                    dom = page.call('DOM.getDocument')['root']['nodeId']
                    node = page.call('DOM.querySelector', {
                        'nodeId': dom, 'selector': 'input[name=records]'})['nodeId']
                    paths = path if isinstance(path, list) else [path]
                    page.call('DOM.setFileInputFiles', {'nodeId': node, 'files': [str(p) for p in paths]})
                    page.js(f"document.querySelector('button[value={mode}]').click()")
                    page.wait("document.querySelector('#importDocuments').ariaBusy === 'false'")
                    return page.js("document.querySelector('#importStatus').textContent")

                example = ROOT / 'skills/stocknexus-document-import/examples/manual.jsonl'
                assert '預覽（未寫入）' in upload(example, 'preview')
                assert not (data / 'graph/my_research/documents.sqlite3').exists()
                print('PASS preview leaves document storage absent', flush=True)
                assert '新增 3' in upload(example)
                page.wait("document.querySelector('#counts').textContent.startsWith('3 節點 · 2 關係')")
                assert '未變更 3' in upload(example)
                page.check('3D canvas initializes', "!!document.querySelector('#docGraph canvas') && !document.querySelector('#counts').textContent.includes('3D 無法使用')")
                print('PASS upload opens hierarchy and retry is idempotent', flush=True)

                rows = [json.loads(line) for line in example.read_text().splitlines()]
                original = rows[-1]['text']
                rows[-1]['text'] = 'Updated local fixture instructions.'
                updated = folder / 'updated.jsonl'
                updated.write_text('\n'.join(json.dumps(row) for row in rows))
                assert '更新 1' in upload(updated)
                claim = folder / 'claim.jsonl'
                claim.write_text(json.dumps({
                    'id': 'fixture-claim', 'kind': 'claim', 'title': 'Fixture L2 claim',
                    'layer': 'L2', 'question': 'What should be checked first?',
                    'links': [{'type': 'cites', 'source': 'manuals', 'id': 'fan-check', 'revision': 1}]
                }))
                assert '新增 1' in upload(claim, source='analysis')
                page.js("document.querySelector('#outline .entry').click()")
                page.js("document.querySelector('#details button').click()")
                page.wait("document.querySelector('#details pre')?.textContent === " + json.dumps(original))
                page.check('citation reads original revision after update', "document.querySelector('#details').textContent.includes('v1')")

                page.js("document.querySelector('#documentChoices input[value=manuals]').click()")
                page.wait("document.querySelector('#counts').textContent.startsWith('4 節點 · 3 關係')")
                page.js("const layers=document.querySelector('#layers');layers.value='L2';layers.dispatchEvent(new Event('change'))")
                page.wait("document.querySelector('#counts').textContent.startsWith('1 節點 · 0 關係')")
                print('PASS combined sources and L2 display filter', flush=True)

                bad = folder / 'invalid.jsonl'
                bad.write_text(example.read_text() + '\n{invalid}')
                assert 'Line ' in upload(bad)
                assert len(query(data, 'my_research')['nodes']) == 4
                assert page.js('window.languageErrors') == []
                page.call('Page.reload')
                page.wait("document.querySelector('#counts').textContent.startsWith('1 節點')")
                assert query(data, 'my_research', 'manuals', 'fan-check', 2)['record']['text'] == rows[-1]['text']
                assert not unexpected, unexpected
                assert page.js('window.languageErrors') == []
                print('PASS invalid upload preserves data; reload restores saved graph; no model writes or JS errors', flush=True)

                articles = folder / 'untitled'
                articles.mkdir()
                bodies = {
                    'note-a.txt': 'Device A stops when its cooling fan loses power.',
                    'note-b.txt': 'For Device A cooling failures, check the fan power supply.',
                    'other.txt': 'The library opens on weekdays.',
                }
                for filename, body in bodies.items():
                    (articles / filename).write_text(body, encoding='utf-8')
                export = folder / 'untitled.jsonl'
                scripts = ROOT / 'skills/stocknexus-document-import/scripts'
                subprocess.run([sys.executable, str(scripts/'convert_folder.py'), str(articles),
                                '--output', str(export)], check=True)
                records = [json.loads(line) for line in export.read_text().splitlines()]
                by_path = {record['path']: record for record in records}
                reason = 'Both passages concern Device A fan power; literal markup <b>stays text</b>.'
                by_path['note-a.txt']['links'] = [{'id': by_path['note-b.txt']['id'],
                                                  'type': 'related', 'rationale': reason}]
                export.write_text('\n'.join(json.dumps(record) for record in records))
                subprocess.run([sys.executable, str(scripts/'validate_export.py'), str(export),
                                '--input', str(articles)], check=True)
                page.js("document.querySelector('[name=collection]').value='untitled'")
                assert '新增 3' in upload(export)
                page.wait("document.querySelector('#counts').textContent.startsWith('3 節點 · 1 關係')")
                page.js("[...document.querySelectorAll('#outline .entry')].find(el=>el.textContent==='note-a').click()")
                page.check('untitled article keeps its body and unknown date',
                           "document.querySelector('#details').textContent.includes('日期未知') && document.querySelector('#details pre').textContent === " + json.dumps(bodies['note-a.txt']))
                page.check('content relation has readable literal rationale',
                           "document.querySelector('#details').textContent.includes(" + json.dumps(reason) + ") && !document.querySelector('#details b')")
                page.js("document.querySelector('#details button').click()")
                page.wait("document.querySelector('#details h2').textContent === 'note-b'")
                page.check('unrelated article remains in the same graph',
                           "[...document.querySelectorAll('#outline .entry')].some(el=>el.textContent==='other')")
                docs = browser.page(url + '/docs')
                docs.wait("!!document.querySelector('#swagger-ui .info')&&!!document.querySelector('#workbenchHelpWord')")
                click(docs,'button[aria-describedby=apiUsageHelp]')
                docs.check('API navigation exposes English help, agent reference and machine-readable contracts',
                           "document.querySelector('#apiUsageHelp').innerText.includes('cache')&&"
                           "!!document.querySelector('nav a[href=\"/docs/agent.txt\"]')&&"
                           "!!document.querySelector('nav a[href=\"/api/agent/workflows\"]')&&"
                           "!!document.querySelector('nav a[href=\"/openapi.json\"]')&&!!document.querySelector('nav a[href=\"/api/schema\"]')")
                assert docs.js('window.languageErrors') == []
                assert not unexpected, unexpected
                assert page.js('window.languageErrors') == []
                print('PASS heading-free, undated articles: converter -> validator -> Web upload -> explained content link', flush=True)

                pdf=folder/'report.pdf'
                pdf.write_bytes(pdf_fixture())
                page.call('Page.bringToFront')
                broken=folder/'broken.pdf'
                broken.write_bytes(b'not a PDF')
                page.js("document.querySelector('[name=collection]').value='partial_reports'")
                began=time.monotonic()
                upload([pdf,broken],'preview')
                page.check('a bad PDF keeps the good PDF preview open',
                           "document.querySelector('#documentPreview').open&&document.querySelector('#previewCount').textContent.includes('1 份文件')")
                page.check('failed PDF is named with a retry action',
                           "document.querySelector('#previewFileErrors').textContent.includes('broken.pdf')&&!!document.querySelector('#previewFileErrors button')")
                record(page,'mixed-pdf-preview',began,'Good document retained, bad filename and recovery controls visible; no AI or publication')
                prepared.clear()
                began=time.monotonic()
                click(page,'#previewFileErrors button')
                page.wait("!document.querySelector('#previewFileErrors button').disabled")
                assert len(prepared)==1 and 'broken.pdf' in prepared[0], prepared
                assert not unexpected, unexpected
                assert not (data/'graph/partial_reports/documents.sqlite3').exists()
                record(page,'retry-failed-pdf-only',began,'Exactly one request for broken.pdf; good draft unchanged')
                viewport(page,390,900)
                language_page=browser.page(url)
                language_page.wait("!!window.AtlasWiki&&document.readyState==='complete'")
                language_page.language('en');page.call('Page.bringToFront')
                assert language_page.js("AtlasI18n.language()")=='en'
                page.wait("document.querySelector('#previewFileErrors button').textContent==='Retry this file'")
                assert page.js("document.querySelector('#closePreview').textContent==='Close preview'")
                assert page.js("document.querySelector('#modelStatus').textContent.includes('Source preview remains available')&&document.querySelector('#semanticPassages').disabled")
                assert page.js("document.querySelector('#documentPreview').scrollWidth<=document.querySelector('#documentPreview').clientWidth+1")
                began=time.monotonic();prepared.clear()
                page.js("document.querySelector('#previewFileErrors button').focus()")
                key(page,'Enter',13)
                page.wait("!document.querySelector('#previewFileErrors button').disabled")
                assert len(prepared)==1 and 'broken.pdf' in prepared[0],prepared
                assert page.js("document.activeElement===document.querySelector('#previewFileErrors button')")
                record(page,'mobile-english-keyboard-retry',began,'390px dialog without horizontal overflow; Enter retries only failed PDF')
                language_page.language('zh-Hant')
                page.wait("document.querySelector('#previewFileErrors button').textContent==='重試此檔'")
                viewport(page,1393,1000)
                click(page,'#closePreview')
                click(page,'#resumeDocumentDraft')
                page.wait("document.querySelector('#documentPreview').open")
                page.check('partial draft restores successful preview and failed file',
                           "document.querySelector('#previewCount').textContent.includes('1 份文件')&&document.querySelector('#previewFileErrors').textContent.includes('broken.pdf')")
                began=time.monotonic()
                click(page,'#applyPreview');page.wait("!document.querySelector('#documentPreview').open")
                assert query(data,'partial_reports')['nodes']
                click(page,'#resumeDocumentDraft');page.wait("document.querySelector('#documentPreview').open")
                page.check('importing good files preserves failed files for retry',
                           "document.querySelector('#previewCount').textContent.includes('0 份文件')&&!document.querySelector('#previewFileErrors').hidden&&document.querySelector('#semanticPassages').disabled&&document.querySelector('#applyPreview').disabled")
                record(page,'good-files-import-failed-files-retained',began,'Good content published; only failed file remains in draft, empty AI/import disabled')
                broken.write_bytes(pdf_fixture())
                prepared.clear();began=time.monotonic()
                dom=page.call('DOM.getDocument')['root']['nodeId']
                node=page.call('DOM.querySelector',{'nodeId':dom,'selector':'#previewFileErrors input[type=file]'})['nodeId']
                page.call('DOM.setFileInputFiles',{'nodeId':node,'files':[str(broken)]})
                page.wait("document.querySelector('#previewFileErrors').hidden&&!document.querySelector('#applyPreview').disabled")
                assert len(prepared)==1 and 'broken.pdf' in prepared[0],prepared
                assert not unexpected,unexpected
                record(page,'corrected-file-replacement',began,'Only replacement parsed; error clears, preview and explicit import restored, no AI')
                click(page,'#closePreview')
                print('PASS partial PDF preview keeps good files, retries only failed files, and restores draft without AI',flush=True)
                page.js("document.querySelector('[name=collection]').value='pdf_reports'")
                assert '預覽已準備' in upload(pdf,'preview')
                page.wait("document.querySelector('#documentPreview').open")
                assert not (data/'graph/pdf_reports/documents.sqlite3').exists()
                page.js("const chapter=document.querySelector('#previewChapter');chapter.selectedIndex=1;chapter.dispatchEvent(new Event('change'))")
                page.wait("!document.querySelector('#previewEditor').hidden")
                before=page.js("document.querySelector('#previewCount').textContent")
                click(page,'#mergePassage')
                assert page.js("document.querySelector('#previewCount').textContent")!=before
                click(page,'#undoPassage')
                assert page.js("document.querySelector('#previewCount').textContent")==before
                page.js("document.querySelector('#passageTitle').value='Reviewed revenue passage';document.querySelector('#passageInstruments').value='NASDAQ:NVDA'")
                click(page,'#savePassage')
                click(page,'#closePreview')
                click(page,'#resumeDocumentDraft')
                page.wait("document.querySelector('#documentPreview').open")
                assert page.js("document.querySelector('#passageTitle').value")=='Reviewed revenue passage'
                assert 'sha256=' in page.js("document.querySelector('#passageOriginal').href")
                click(page,'#applyPreview')
                page.wait("!document.querySelector('#documentPreview').open")
                saved=query(data,'pdf_reports')['nodes']
                assert any(n['title']=='Reviewed revenue passage' for n in saved)
                assert len([n for n in saved if n['kind']=='passage'])>=4
                page.check('PDF import opens chapter overview',"document.querySelector('#documentGranularity').value==='sections'")
                assert page.js('window.languageErrors')==[]
                print('PASS PDF preview, merge, undo, metadata, draft resume and graph apply',flush=True)
                passed=True
        except Exception as error:
            events.append({'status':'failed','error':str(error)})
            if browser:
                (output/'failure.png').write_bytes(base64.b64decode(page.call('Page.captureScreenshot',{'format':'png'})['data']))
            raise
        finally:
            (output/'report.json').write_text(json.dumps({'status':'passed' if passed else 'failed','boundary':'real HTTP/SQLite/Chromium; model writes rejected','events':events},ensure_ascii=False,indent=2))
            if browser:
                browser.close()
            http.shutdown()
            http.server_close()
            thread.join(timeout=5)


if __name__ == '__main__':
    main()
