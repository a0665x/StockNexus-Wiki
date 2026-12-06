"""Opt-in actual-model browser acceptance; independent data and HTTP service, real host Codex bridge."""
import json
import os
from pathlib import Path
import subprocess
import threading
import time
import urllib.request

if os.environ.get('ATLAS_LIVE_ACCEPTANCE')!='1':
    raise SystemExit('Requires explicit authorization for real files and model usage: ATLAS_LIVE_ACCEPTANCE=1')

import server
from news_atlas.graph_storage import GraphRepository
from news_atlas.projects import Projects
from news_atlas.wiki.compiler import WikiService

root=Path(__file__).resolve().parents[1]
output=Path(os.environ.get('LIVE_SAMPLE_OUTPUT','/tmp/stocknexus-project-live-sample-20261205'));output.mkdir(parents=True,exist_ok=True)
data=output/'data';(data/'private').mkdir(parents=True,exist_ok=True)
sock=data/'private/chat.sock'
if not sock.is_symlink():sock.symlink_to(root/'data/private/chat.sock')
base='http://127.0.0.1:18089'
os.environ['NEWS_ATLAS_WIKI_ORIGINS']=base
os.environ['NEWS_ATLAS_CHAT_ORIGINS']=base
store=GraphRepository(data/'news-atlas.sqlite3');wiki=WikiService(store,start_worker=False)
projects=Projects(data,wiki=wiki)
class Handler(server.Handler):
    def log_message(self,*args):pass
http=server.ThreadingHTTPServer(('127.0.0.1',18089),Handler);http.store=store;http.wiki=wiki;http.projects=projects
threading.Thread(target=http.serve_forever,daemon=True).start()
env={**os.environ,'NODE_PATH':os.environ.get('NODE_PATH','/tmp/stocknexus-ui-checks/node_modules'),'LIVE_PROJECT_URL':base,'LIVE_PROJECT_OUTPUT':str(output)}

def browser(phase):
    subprocess.run(['node','tests/browser_project_live.cjs',phase],cwd=root,env=env,check=True)

def status():
    ident=json.loads((output/'state.json').read_text())['project']
    with urllib.request.urlopen(base+'/api/projects/status?project='+ident,timeout=20) as r:return json.load(r)

def wait_job(kind):
    started=time.monotonic()
    while time.monotonic()-started<3600:
        state=status();job=state.get(kind) or {}
        if kind=='research_job' and not job:
            ident=state['id']
            with projects.wiki_store(ident).connection() as db:
                last=db.execute('SELECT id,status,error FROM research_jobs ORDER BY created_at DESC LIMIT 1').fetchone()
            if not last or last['status']!='completed':raise RuntimeError('Research did not complete: '+str(dict(last) if last else None))
            print('RESEARCH completed '+last['id'],flush=True);return
        info={k:job.get(k) for k in ('id','status','stage','done','total','relation_done','relation_total','error')}
        print('PROGRESS '+json.dumps({kind:info},ensure_ascii=False),flush=True)
        (output/('latest-'+kind+'.json')).write_text(json.dumps(state,ensure_ascii=False,indent=2))
        if job.get('status')=='completed':return
        if job.get('status') not in ('running','queued'):raise RuntimeError(kind+': '+str(info))
        time.sleep(20)
    raise RuntimeError(kind+' exceeded acceptance time budget; state retained')

try:
    if not (output/'state.json').exists() or not json.loads((output/'state.json').read_text()).get('project'):browser('sample-prepare')
    state=status()
    if not state.get('semantic_published'):wait_job('semantic_job')
    browser('review')
    if not status().get('published') or status().get('wiki_opinion_count')==0:browser('wiki');wait_job('job')
    if not status().get('wiki_opinion_count'):raise RuntimeError('L1 still has no cited viewpoints')
    with projects.wiki_store(status()['id']).connection() as db:
        existing=[json.loads(row['payload']) for row in db.execute("SELECT payload FROM research_objects WHERE kind='run'")]
    if not any(run.get('result',{}).get('claims') for run in existing):
        browser('research');time.sleep(3);wait_job('research_job')
    browser('wiki-review')
    browser('research-stop')
    state=status();graph=projects.graph(state['id'])
    with projects.wiki_store(state['id']).connection() as db:
        runs=[json.loads(row['payload']) for row in db.execute("SELECT payload FROM research_objects WHERE kind='run'")]
    summary={'project':state['id'],'model':state['job']['model'],'l1':{'nodes':len(graph['nodes']),'opinions':state['wiki_opinion_count']},'l2':[{'model':r['model'],'claims':len(r['result']['claims']),'usage':r.get('usage'),'semantic_validation':r['result'].get('semantic_validation')} for r in runs]}
    (output/'acceptance.json').write_text(json.dumps(summary,ensure_ascii=False,indent=2))
    print('PASS actual PDF → document graph → L1 → L2 → restored citations; Chat is checked separately on the trusted production origin',flush=True)
finally:
    http.shutdown();http.server_close();projects.close();wiki.close()
