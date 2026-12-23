"""Real Chromium clicks on the shipped Wiki UI, with scoped API fixtures."""
import tempfile
from pathlib import Path
from browser_wiki_timeline import SETUP, Browser, click, generate, viewport


def run(page):
    viewport(page, 1380, 980)
    page.wait("typeof AtlasWiki!=='undefined'")
    page.js(SETUP.replace("AtlasWiki.show();", """
      terms.push({id:'concept.packaging',dynamic:true,label:'先進封裝',
        translations:{en:{label:'Advanced packaging'}},color:'#7de3bd'});
      rows[0].classification_terms.push('concept.packaging');
      window.confirmed=false;window.requests=[];
      window.confirm=message=>{window.message=message;return confirmed;};
      const previousFetch=window.fetch;
      window.fetch=async(url,opts)=>{
        if(!String(url).includes('/research/concept-'))return previousFetch(url,opts);
        requests.push(JSON.parse(opts.body));
        return {ok:true,json:async()=>({confirmation:'frozen-scope',total:3,pending:3,min_calls:1})};
      };
      AtlasWiki.show();
    """))
    page.wait("AtlasWiki.runtime.state().version===124")
    page.js("$('wikiRange').value='all';$('wikiRange').dispatchEvent(new Event('change'))")
    selector='#wikiTimeline [data-term="concept.packaging"]'
    page.wait("!!document.querySelector('#wikiTimeline [data-term=\"concept.packaging\"]')")
    click(page,selector)
    page.check('legend selects dynamic ID and preserves both old labels',
        """$('wikiAssessment').value==='concept.packaging'&&
        $('wikiAssessment').selectedOptions[0].textContent.includes('先進封裝 · 1')&&
        $('wikiAssessment').options[1].textContent.includes('50')&&requests.length===0""")
    page.wait("!$('wikiConceptPreview').disabled")
    click(page,'#wikiConceptPreview')
    page.wait("requests.length===1")
    page.check('cancelling quota confirmation only previews',
               "message.includes('3')&&message.includes('fixture')&&!requests[0].confirmation")
    page.js("window.confirmed=true")
    click(page,'#wikiConceptPreview')
    page.wait("requests.length===3")
    page.check('explicit confirmation submits exactly one scoped review',
        "requests[2].confirmation==='frozen-scope'&&requests[2].concept_id==='concept.packaging'&&requests[2].instrument==='NASDAQ:TSLA'")
    page.language('en')
    page.wait("$('wikiConceptName').textContent.includes('Advanced packaging')")
    page.check('English label survives switching language',
               "$('wikiAssessment').value==='concept.packaging'&&$('wikiConceptPreview').textContent==='Preview review scope'")
    viewport(page,390,844)
    page.check('scope and review fit mobile width',
               "$('wikiConceptPanel').scrollWidth<=$('wikiConceptPanel').clientWidth+1")
    page.check('no script errors',"!errors.length&&!languageErrors.length")


if __name__=='__main__':
    with tempfile.TemporaryDirectory(prefix='wiki-evolution-') as tmp:
        folder=Path(tmp)
        html=folder/'fixture.html'
        generate(html)
        source=html.read_text()
        html.write_text(source[:source.rindex('<script>\n(async()=>{try{')]+'</body></html>')
        browser=Browser(folder/'browser')
        try:
            run(browser.page(html.as_uri()))
        finally:
            browser.close()
