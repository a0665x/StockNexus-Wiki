#!/usr/bin/env python3
"""Capture the real UI with disposable teaching data and deterministic model fixtures.

No production DB, original PDF, external search or paid model is used.
Run from the repository: python scripts/capture_operation_guide.py
Requires Chromium, websocket-client and pdftotext (same as browser BDD).
"""
import argparse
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

ROOT = Path(__file__).resolve().parents[1]
sys.path[:0] = [str(ROOT), str(ROOT / 'tests')]
import server
from browser_chat_language import Browser
from browser_wiki_timeline import click, viewport
from browser_research_workbench import choose
from browser_projects import fill, wait
from news_atlas.project_host import HostFolders
from news_atlas.graph_storage import GraphRepository
from news_atlas.wiki.compiler import WikiService
from news_atlas.wiki.store import capture
from news_atlas.projects import Projects
from test_document_pdf import pdf_fixture
from test_wiki import proposal
from test_research import fusion
from test_server import row

GUIDE = ROOT / 'docs/guide'


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--language', choices=('zh', 'en'), default='zh')
    language = parser.parse_args().language
    t = lambda zh, en: en if language == 'en' else zh
    OUT = GUIDE / ('media/en' if language == 'en' else 'media')
    OUT.mkdir(parents=True, exist_ok=True)
    shots = []
    with tempfile.TemporaryDirectory(prefix='stocknexus-guide-') as tmp:
        root = Path(tmp)
        source = root / 'demo-research'
        source.mkdir()
        for i, name in enumerate(('01-demand.pdf', '02-investment.pdf', '03-risk.pdf')):
            (source / name).write_bytes(pdf_fixture() + f'\n% teaching fixture {i}\n'.encode())
        news = GraphRepository(root / 'data/news.sqlite3')
        release = threading.Event()
        release.set()

        def runner(store, job, article, context):
            if 'research_bundle' in article:
                return {'proposal': fusion(article['research_bundle']), 'usage': {}}
            result = proposal(article)
            if language == 'en':
                result['nodes'][0]['summary'] = 'Source statement, awaiting interpretation.'
            if article.get('document'):
                result['nodes'][0]['citations'] = [{'revision_id': article['revision_id'], 'field': 'summary', 'quote': article['summary']}]
            return {'proposal': result, 'usage': {}}

        wiki = WikiService(news, runner=runner, start_worker=False)
        host = HostFolders(news.data_root, roots=[source])

        def bridge(path, body=None, **kw):
            if path.endswith('models'):
                return {'models': [{'id': 'fixture', 'name': t('教學模型（示範）', 'Teaching model (fixture)')}], 'default_model': 'fixture'}
            if path == '/projects/folders':
                return host.handle(body)
            if path == '/projects/semantic':
                if not release.wait(45):
                    raise RuntimeError('Teaching capture timed out')
                return {'groups': [{'end': len(body['passages']) - 1, 'title': t('需求與投資 · 教學範例', 'Demand and investment · Teaching example'), 'topics': ['investment']}], 'relations': []}
            if path == '/projects/relations':
                a, b = body['pairs'][0]['source'], body['pairs'][0]['target']
                return {'relations': [{'source': a['id'], 'target': b['id'], 'type': 'related', 'rationale': t('教學範例：兩段原文共享需求與成長主題；這不是支持或反證。', 'Teaching example: both passages share demand and growth themes; this is not support or contradiction.'), 'source_quote': a['text'][:80], 'target_quote': b['text'][:80]}]}
            return {'wiki_ready': True, 'wiki_model': 'fixture', 'wiki_worker_limit': 10}

        wiki.bridge_request = bridge
        rows = []
        for symbol in ('TSLA', 'NVDA'):
            articles = [row('google', title=t(f'{symbol} 示範新聞：需求與投資 {i+1}', f'{symbol} teaching news: demand and investment {i+1}'), day=f'2026-12-0{i+1}', suffix=f'teaching-{symbol}-{i}', symbols=[symbol]) for i in range(6)]
            stock = wiki.store('NASDAQ:' + symbol)
            stock.ingest([capture(a) for a in articles])
            stock.enqueue('fixture')
            wiki.process(stock)
            news.for_ticker(symbol).save('google', 'NASDAQ:' + symbol, articles, [])
            if symbol == 'TSLA':
                rows = articles
        projects = Projects(news.data_root, roots=[source], wiki=wiki, stable_seconds=.1)

        class Handler(server.Handler):
            def do_GET(self):
                if self.path == '/api/arena/runs':
                    return self.json_response(200, {'runs': []})
                return super().do_GET()

            def log_message(self, *args):
                pass

        http = server.ThreadingHTTPServer(('127.0.0.1', 0), Handler)
        http.store, http.wiki, http.projects = news, wiki, projects
        url = f'http://127.0.0.1:{http.server_port}'
        threading.Thread(target=http.serve_forever, daemon=True).start()
        browser = None
        try:
            with patch.dict(os.environ, {'NEWS_ATLAS_WIKI_ORIGINS': url}):
                browser = Browser(root / 'browser')
                page = browser.page(url + '/#documents', lang=language)
                viewport(page, 1600, 1000)
                wait(page, "document.querySelector('#projectModel')?.value==='fixture'")

                def shot(ident, selector):
                    page.js(f'document.querySelector({json.dumps(selector)}).scrollIntoView({{block:"center"}})')
                    time.sleep(.35)
                    rect = page.js(f'(()=>{{const r=document.querySelector({json.dumps(selector)}).getBoundingClientRect();return {{x:r.x,y:r.y,width:r.width,height:r.height}};}})()')
                    assert rect['width'] > 0 and rect['height'] > 0, selector
                    assert rect['x'] >= 0 and rect['y'] >= 0 and rect['y'] + rect['height'] <= 1001, (selector, rect)
                    (OUT / f'{ident}.png').write_bytes(base64.b64decode(page.call('Page.captureScreenshot', {'format': 'png'})['data']))
                    shots.append({'id': ident, 'image': (OUT / f'{ident}.png').relative_to(GUIDE).as_posix(), 'viewport': {'width': 1600, 'height': 1000}, 'selector': selector, 'focus': rect})
                    print('CAPTURE ' + ident, flush=True)

                choose(page, '#projectPicker', '__new__')
                fill(page, '#projectName', t('需求與投資 · 教學專案', 'Demand and investment · Demo'))
                click(page, '#chooseFolder')
                wait(page, "!!document.querySelector('#folderEntries button')")
                click(page, '#folderEntries button')
                wait(page, "!document.querySelector('#selectFolder').disabled")
                shot('project-folder', '#projectFolderDialog')
                click(page, '#selectFolder')
                shot('project-create', '#createProject')
                click(page, '#createProject button[type=submit]')
                wait(page, "document.querySelectorAll('#projectFileOverview button[data-state=new]').length===3 && !document.querySelector('#updateButton').disabled")
                ident = projects.list()[0]['id']
                click(page, '#projectProcessingSettings')
                shot('project-workers', '#documentProcessingSettings')
                click(page, '#closeProjectSettings')
                shot('project-start', '#projectStart')
                release.clear()
                click(page, '#updateButton')
                click(page, '#projectFileDetails summary')
                wait(page, "!!document.querySelector('.project-file[data-processing=true]')")
                shot('project-progress', '#projectFileSection')
                release.set()
                wait(page, "document.querySelector('#projectStatus').textContent===" + json.dumps(t('顯示已完成文件圖。', 'Showing completed document graph.')))
                shot('project-ready', '#projectFileSection')
                click(page, '.project-node-list summary')
                graph = projects.semantic_graph(ident)
                relation = next(e for e in graph['edges'] if e['type'] == 'related')
                click(page, '#projectNodes button[data-node="' + relation['source'] + '"]')
                click(page, '.project-node-list summary')
                click(page, '#projectExplorationSettings summary')
                shot('project-explore', '#projectExplorationSettings')
                click(page, '#projectExplorationSettings summary')
                click(page, '#projectGlowSettings summary')
                shot('project-glow', '#projectGlowSettings')
                buttons = page.js("[...document.querySelectorAll('#projectReaders article button')].map(b=>b.textContent)")
                edge_index = next(i for i, text in enumerate(buttons) if t('探索線索', 'exploratory') in text)
                click(page, '#projectReaders article button:nth-of-type(' + str(edge_index + 1) + ')')
                shot('project-citations', '#projectRight')
                click(page, '#project' + ident + 'chatTab')
                shot('project-chat', '#projectReaders .chat-context')
                click(page, '#modeWiki')
                wait(page, "!document.querySelector('#wikiPanel').hidden")
                click(page, '[name=newsWikiSource][value=project]')
                wait(page, "document.querySelector('#wikiPanel').contains(document.querySelector('#projectWorkbench'))")
                shot('project-l1', '#projectStart')
                click(page, '#updateButton')
                wait(page, "document.querySelector('#projectStatus').textContent===" + json.dumps(t('顯示上次完成的 Wiki。', 'Showing the last completed Wiki.')))
                choose(page, '#wikiProjectLayer', 'l2')
                click(page, '#newsSources input[value="NASDAQ:TSLA"]')
                click(page, '#saveSources')
                fill(page, '#projectResearchQuestion', 'overview')
                shot('project-l2', '#projectSettings')
                shot('project-question', '#wikiResearch')
                click(page, '#askProject')
                wait(page, "document.querySelector('#projectResearchResult h3')?.textContent==='overview'")
                shot('project-result', '#projectResearchResult')
                page = browser.page(url + '/#network', lang=language)
                viewport(page, 1600, 1000)
                wait(page, "typeof AtlasWiki!=='undefined' && !workspaceRestoring")
                page.js('pendingSearchMeta=' + json.dumps({'instrument': 'NASDAQ:TSLA', 'ticker': 'TSLA'}) + ';acceptSearchGraph(' + json.dumps(server.graph_payload(rows)) + ',true)')
                if page.js("document.querySelector('#openSearch').getBoundingClientRect().width > 0"):
                    click(page, '#openSearch')
                fill(page, '#ticker', 'TSLA')
                shot('news-search', '#searchPanel')
                if page.js("document.querySelector('#closeSearch').getBoundingClientRect().width > 0"):
                    click(page, '#closeSearch')
                click(page, '#relationOpen')
                shot('news-relations', '#relationForm')
                click(page, '#relationClose')
                click(page, '#modeWiki')
                wait(page, "!document.querySelector('#wikiPanel').classList.contains('project-wiki')")
                shot('news-wiki', '#wikiControls')
                (OUT / 'captures.json').write_text(json.dumps({'language': language, 'boundary': 'Real application UI, disposable SQLite/PDF teaching fixtures and deterministic model responses. No private documents or live model output.', 'revision': subprocess.check_output(['git', 'rev-parse', 'HEAD'], cwd=ROOT, text=True).strip(), 'shots': shots}, ensure_ascii=False, indent=2))
                (GUIDE / ('captures.en.js' if language == 'en' else 'captures.js')).write_text('window.GUIDE_CAPTURES = ' + (OUT / 'captures.json').read_text() + ';\n')
                print('DONE ' + str(len(shots)), flush=True)
        except Exception:
            if browser:
                (Path('/tmp') / 'stocknexus-guide-capture-error.png').write_bytes(base64.b64decode(page.call('Page.captureScreenshot', {'format': 'png'})['data']))
                print(page.js('document.body.innerText')[-10000:], flush=True)
            raise
        finally:
            release.set()
            if browser:
                browser.close()
            http.shutdown()
            http.server_close()
            projects.close()
            wiki.close()


if __name__ == '__main__':
    main()
