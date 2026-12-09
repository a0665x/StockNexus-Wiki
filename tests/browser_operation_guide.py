"""Actual Chromium verification of the read-only screenshot tour."""
import argparse
import base64
import json
import os
from pathlib import Path
import tempfile
import threading
import server
from browser_chat_language import Browser
from browser_wiki_timeline import click, viewport

ROOT = Path(__file__).resolve().parents[1]
OUT_BASE = Path(os.environ.get('GUIDE_CHECK_OUTPUT', '/tmp/stocknexus-guide-check'))


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--language', choices=('zh', 'en'), default='zh')
    language = parser.parse_args().language
    english = language == 'en'
    guide_page = 'en.html' if english else 'index.html'
    diagram_page = 'dataflow-en.html' if english else 'dataflow.html'
    media = ROOT / 'docs/guide' / ('media/en' if english else 'media')
    OUT = OUT_BASE / language
    OUT.mkdir(parents=True, exist_ok=True)
    requests = []
    class Handler(server.Handler):
        def log_message(self, *args):
            pass
        def do_GET(self):
            requests.append(self.path)
            return super().do_GET()
    http = server.ThreadingHTTPServer(('127.0.0.1', 0), Handler)
    threading.Thread(target=http.serve_forever, daemon=True).start()
    url = f'http://127.0.0.1:{http.server_port}/guide/'
    checks = []
    with tempfile.TemporaryDirectory(prefix='guide-check-') as tmp:
        browser = Browser(Path(tmp) / 'chrome')
        try:
            page = browser.page(url + guide_page)
            viewport(page, 1600, 1100)
            page.wait("document.querySelector('#screenImage')?.naturalWidth===1600")
            ids = page.js("[...document.querySelectorAll('.step-link')].map(a=>a.hash)")
            for ident in ids:
                page.js('location.hash=' + json.dumps(ident))
                page.wait("document.querySelector('#screenImage').complete && document.querySelector('#screenImage').naturalWidth===1600")
                assert page.js("document.querySelectorAll('[aria-current=step]').length===1")
                assert page.js("document.querySelector('#screenImage').getAttribute('src').includes(location.hash.slice(1))")
                assert page.js("(()=>{const a=document.querySelector('#screenImage').getBoundingClientRect(),b=document.querySelector('#hotspot').getBoundingClientRect();return b.width>0&&b.height>0&&b.left>=a.left-1&&b.right<=a.right+1&&b.top>=a.top-1&&b.bottom<=a.bottom+1})()")
            checks.append(f'{len(ids)} screenshot steps, source images and hotspot geometry')
            assert page.js("document.documentElement.lang") == ('en' if english else 'zh-Hant')
            if english:
                assert not page.js("/[\\u3400-\\u9fff]/u.test(document.body.innerText.replaceAll('繁體中文',''))")
            other = 'zh' if english else 'en'
            click(page, f'[data-guide-language="{other}"]')
            page.wait("document.documentElement.lang==="+json.dumps('zh-Hant' if english else 'en')+" && document.querySelector('#screenImage')?.naturalWidth===1600")
            assert page.js("location.hash") == '#news-wiki'
            click(page, f'[data-guide-language="{language}"]')
            page.wait("document.documentElement.lang==="+json.dumps('en' if english else 'zh-Hant')+" && document.querySelector('#screenImage')?.naturalWidth===1600")
            assert page.js("location.hash") == '#news-wiki'
            assert page.js("document.querySelector('#screenImage').getAttribute('src').startsWith('media/en/')") == english
            checks.append('Language switch preserves the step and loads matching screenshots')
            page.js("location.hash='#project-explore'")
            page.wait("document.querySelector('#screenImage').getAttribute('src').includes('project-explore')")
            click(page, '#zoomIn')
            assert page.js("document.querySelector('#zoomValue').textContent==='180%'")
            click(page, '#hotspot')
            assert page.js("document.activeElement.id==='zoomWindow'")
            checks.append('Zoom, hotspot and focus interaction')
            click(page, '#openFull')
            assert page.js("document.querySelector('#fullDialog').open")
            page.call('Input.dispatchKeyEvent', {'type':'keyDown','key':'Escape','code':'Escape','windowsVirtualKeyCode':27})
            page.call('Input.dispatchKeyEvent', {'type':'keyUp','key':'Escape','code':'Escape','windowsVirtualKeyCode':27})
            assert page.js("!document.querySelector('#fullDialog').open")
            assert page.js("document.activeElement.id==='openFull'")
            checks.append('Native full-size dialog, Escape and returned focus')
            click(page, '#zoomOut')
            click(page, '#stepTitle')
            viewport(page, 1600, 1360)
            page.js('scrollTo(0,0)')
            (media / 'guide-preview.png').write_bytes(base64.b64decode(page.call('Page.captureScreenshot', {'format':'png'})['data']))
            click(page, '#flowTab')
            page.wait("!!document.querySelector('#flowFrame').contentDocument?.querySelector('svg')")
            assert page.js("document.querySelector('#flowFrame').contentDocument.body.innerText.includes('Project L1')")
            assert page.js("document.querySelector('#flowFrame').getAttribute('src')") == diagram_page
            click(page, f'[data-guide-language="{other}"]')
            page.wait("document.documentElement.lang==="+json.dumps('zh-Hant' if english else 'en')+" && !document.querySelector('#flowView').hidden && !!document.querySelector('#flowFrame').contentDocument?.querySelector('svg')")
            click(page, f'[data-guide-language="{language}"]')
            page.wait("document.documentElement.lang==="+json.dumps('en' if english else 'zh-Hant')+" && !document.querySelector('#flowView').hidden && !!document.querySelector('#flowFrame').contentDocument?.querySelector('svg')")
            assert page.js("document.querySelector('#flowFrame').getAttribute('src')") == diagram_page
            checks.append('Language switch preserves dataflow mode and matching diagram')
            (OUT / 'dataflow.png').write_bytes(base64.b64decode(page.call('Page.captureScreenshot', {'format':'png'})['data']))
            # The standalone native output must also work outside the wrapper.
            native = browser.page(url + diagram_page)
            viewport(native, 1440, 1000)
            native.wait("!!document.querySelector('svg') && !!window.Archify")
            (OUT / 'dataflow-native.png').write_bytes(base64.b64decode(native.call('Page.captureScreenshot', {'format':'png'})['data']))
            checks.append('Native Archify diagram loaded embedded and standalone')
            page.call('Page.bringToFront')
            # Follow a real diagram destination; it must not create a nested guide.
            link = page.js("(()=>{const d=document.querySelector('#flowFrame').contentDocument;return [...d.querySelectorAll('a[href]')].map(a=>a.getAttribute('href')).find(x=>x.includes('#project-'));})()")
            if link:
                page.js("(()=>{const d=document.querySelector('#flowFrame').contentDocument;[...d.querySelectorAll('a[href]')].find(a=>a.getAttribute('href')==="+json.dumps(link)+").dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}));})()")
                page.wait("!document.querySelector('#tourView').hidden")
                checks.append('Diagram link returns to screenshot step without nested guide')
                click(page, '#flowTab')
                page.wait("!!document.querySelector('#flowFrame').contentDocument?.querySelector('#btn-parent-back')")
                page.js("document.querySelector('#flowFrame').contentDocument.querySelector('#btn-parent-back').click()")
                page.wait("!document.querySelector('#tourView').hidden")
            else:
                raise AssertionError('Native diagram has no clickable step links')
            click(page, '#next')
            page.wait("location.hash==='#project-folder' && document.querySelector('[aria-current=step]').hash==='#project-folder'")
            click(page, '#previous')
            page.wait("location.hash==='#project-create' && document.querySelector('[aria-current=step]').hash==='#project-create'")
            checks.append('Previous/next buttons and diagram parent navigation')
            for width in (390, 754, 1024):
                viewport(page, width, 900)
                page.js("location.hash='#project-workers';scrollTo(0,0)")
                page.wait("document.querySelector('#screenImage').complete")
                assert page.js("document.documentElement.scrollWidth <= innerWidth+1"), width
                (OUT / f'guide-{width}.png').write_bytes(base64.b64decode(page.call('Page.captureScreenshot', {'format':'png'})['data']))
            checks.append('390 / 754 / 1024 px layouts have no page-wide overflow')
            page.call('Emulation.setEmulatedMedia', {'features':[{'name':'prefers-reduced-motion','value':'reduce'}]})
            assert page.js("getComputedStyle(document.querySelector('#next')).transitionDuration==='0s'")
            assert not page.js('window.languageErrors'), page.js('window.languageErrors')
            assert not any(path.startswith('/api/') for path in requests)
            checks.append('Reduced motion, no JS errors, no API/database/model requests')
            offline = browser.page((ROOT / 'docs/guide' / guide_page).as_uri() + '#project-l2')
            offline.wait("document.querySelector('#screenImage').naturalWidth===1600")
            assert offline.js("document.querySelector('[aria-current=step]').hash==='#project-l2'")
            offline.js("document.querySelector('#flowTab').click()")
            offline.wait("!document.querySelector('#offlineFlow').hidden && document.querySelector('#flowFrame').hidden")
            checks.append('Offline file:// tour, deep link and standalone diagram fallback without fetch')
            (OUT / 'report.json').write_text(json.dumps({'status':'pass','language':language,'checks':checks}, ensure_ascii=False, indent=2))
            print(json.dumps(checks, ensure_ascii=False, indent=2))
        except Exception:
            (OUT / 'failure.png').write_bytes(base64.b64decode(page.call('Page.captureScreenshot', {'format':'png'})['data']))
            print(page.js("({hash:location.hash,errors:window.languageErrors,flowHidden:document.querySelector('#flowView').hidden,src:document.querySelector('#flowFrame').src,frameText:document.querySelector('#flowFrame').contentDocument?.body?.innerText?.slice(0,500)})"), flush=True)
            raise
        finally:
            browser.close()
            http.shutdown()
            http.server_close()

if __name__ == '__main__':
    main()
