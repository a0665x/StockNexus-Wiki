"""One bounded, work-conserving pool for Project reads, analysis and relations.

The coordinator alone publishes results. Model batches may finish out of order;
file ownership, cache identities and cancellation are independent of worker slots.
"""
from collections import OrderedDict, deque
from concurrent.futures import ThreadPoolExecutor, wait, FIRST_COMPLETED
import json
from pathlib import Path
from urllib.parse import urlencode

from .project_files import atomic
from .project_links import candidates
from .project_semantics import RULES, batches, validate_groups, validate_edges, graph_store
from .wiki.store import digest, encode, now


def run(projects, ident, job, initial):
    graph = graph_store(projects, ident, job['id'])
    previous = initial.get('semantic_published') or {}
    reusable = previous.get('model') == job['model'] and previous.get('rules') == RULES
    prior = graph_store(projects, ident, previous['generation']).read() if reusable else {'nodes':[], 'edges':[]}
    ready, running, documents, canonical = OrderedDict(), {}, {}, {}
    relation_keys, errors, relation_errors = set(), [], []
    counts = {'done':0, 'failed':0, 'skipped':0, 'total':0}
    relation_done = relation_total = relation_omitted = 0
    cache_root = projects.folder(ident)/'artifacts'/'semantic-cache'
    alive = lambda: projects.semantic_alive(ident, job)

    def enqueue(owner, items, *, front=False):
        items = list(items)
        if not items: return
        ready.setdefault(owner, deque()).extend(items)
        counts['total'] += len(items)
        if front: ready.move_to_end(owner, last=False)

    def report():
        with projects.lock:
            if not alive(): return
            state = projects.state(ident); current = state['semantic_job']
            snapshot = dict(counts, active=len(running), queued=sum(map(len, ready.values())))
            stage = 'documents' if any(d['status'] in ('queued','reading','processing') and not d.get('duplicate_of') for d in current['documents'].values()) else 'relations'
            changed = current.get('work_queue')!=snapshot or current['stage']!=stage
            current['work_queue'],current['stage'] = snapshot,stage
            for path, row in current['documents'].items():
                activity = {'active_batches':sum(t[0]=='batch' and t[1]==path for t in running.values()),
                            'queued_batches':sum(t[0]=='batch' for t in ready.get(path, ())),
                            'active_relations':sum(t[0]=='relations' and any(path in (p['source']['file'],p['target']['file']) for p,_ in t[2][0]) for t in running.values())}
                changed |= any(row.get(k)!=v for k,v in activity.items())
                row.update(activity)
            if changed: projects.save(ident, state)

    def execute(task):
        if not alive(): raise RuntimeError('Processing cancelled')
        kind, path, body = task
        if kind == 'read':
            from .project_compile import extract
            return extract(projects, ident, path, body)
        if kind == 'batch':
            info, chunk, sections, url = body
            key = digest([RULES, info['hash'], job['model'], chunk]); cache = cache_root/(key+'.json')
            output = json.loads(cache.read_text()) if cache.exists() else projects.semantic_call(
                ident, job, path, '/projects/semantic', {'passages':[{'index':i,'text':r['text']} for i,r in enumerate(chunk)]})
            units = validate_groups(output, chunk)
            nodes = [{**unit,'id':'passage:'+digest([key,i]),'kind':'passage','file':path,'content_hash':info['hash'],
                      'parent_id':sections.get(chunk[0].get('parent_id'),'file:'+info['hash']), 'url':url,
                      'published_at':None,'available_at':now()} for i,unit in enumerate(units)]
            edges = [{**e,'model':job['model']} for e in validate_edges(output.get('relations',[]), nodes, indexed=True)]
            edges += [{'id':'contains:'+n['id'],'source':n['parent_id'],'target':n['id'],'type':'contains','origin':'structure'} for n in nodes]
            return output, [(cache, output)], nodes, edges
        pairs, nodes = body
        payload = [p for p,_ in pairs]
        output = projects.semantic_call(ident, job, None, '/projects/relations', {'pairs':payload})
        allowed = {frozenset((p['source']['id'],p['target']['id'])) for p in payload}
        edges = [{**e,'model':job['model']} for e in validate_edges(output.get('relations'), nodes, allowed=allowed)]
        caches = []
        for pair, cache in pairs:
            ids = {pair['source']['id'],pair['target']['id']}
            caches.append((cache, {'relations':[e for e in output['relations'] if {e['source'],e['target']}==ids]}))
        return output, caches, [], edges

    def plan_relations(*, front=True):
        nonlocal relation_done, relation_total
        if not job['settings']['cross_document'] or not alive(): return
        complete = projects.state(ident)['semantic_job']['documents']
        nodes = [n for n in graph.read()['nodes'] if n['kind']=='passage' and n.get('text') and complete.get(n['file'],{}).get('status')=='completed']
        lookup = {n['id']:n for n in nodes}
        pairs, truncated = candidates(nodes, job['settings']['candidate_limit'], 3000 if job['settings']['candidate_limit']>6 else 1000)
        pending, cached = [], []
        for a,b in pairs:
            payload = {side:{k:n[k] for k in ('id','title','kind','file','published_at')}|{'text':n['text'][:6000]}
                       for side,n in (('source',lookup[a]),('target',lookup[b]))}
            key = digest([RULES,'pair',job['model'],payload])
            if key in relation_keys: continue
            cache = cache_root/(key+'.json'); relation_keys.add(key); relation_total += 1
            if cache.exists():
                cached.extend({**e,'model':job['model']} for e in validate_edges(json.loads(cache.read_text())['relations'], nodes, allowed={frozenset((a,b))}))
                relation_done += 1
            else: pending.append((payload,cache))
        graph.add(edges=cached)
        # A newly available relation batch gets a turn, then rotates with file work.
        # It never creates a nested pool or occupies an extra model slot.
        enqueue(None, (('relations',None,(pending[i:i+6],nodes)) for i in range(0,len(pending),6)), front=front)
        projects.semantic_progress(ident, job, relation_done=relation_done, relation_total=relation_total, candidates_truncated=truncated)
        if cached: projects.publish_documents(ident, job, graph)

    def publish_file(path):
        projects.semantic_progress(ident, job, path, status='completed', call_id=None, error=None)
        for other, info in job['files'].items():
            if other != path and canonical[info['hash']] == path:
                state = projects.state(ident)['semantic_job']['documents'][path]
                projects.semantic_progress(ident, job, other, **{k:state.get(k) for k in ('status','done','total','omitted_relations')})
        projects.publish_documents(ident, job, graph)
        try: plan_relations()
        except Exception as error:
            relation_errors.append(str(error)); projects.semantic_progress(ident, job, relation_error=str(error)[:600])

    for path, info in sorted(job['files'].items()):
        if info['hash'] in canonical:
            projects.semantic_progress(ident, job, path, duplicate_of=canonical[info['hash']]); continue
        canonical[info['hash']] = path
    for path, info in sorted(job['files'].items()):
        if canonical[info['hash']] != path: continue
        cached = [n for n in prior['nodes'] if n.get('file')==path and n.get('content_hash')==info['hash']] if reusable and previous.get('files',{}).get(path,{}).get('hash')==info['hash'] else []
        if cached:
            ids = {n['id'] for n in cached}
            graph.add(cached, [e for e in prior['edges'] if e['source'] in ids and e['target'] in ids])
            projects.semantic_progress(ident, job, path, status='completed', done=1, total=1)
        else: enqueue(path, [('read',path,info)])
    if any(d['status']=='completed' for d in projects.state(ident)['semantic_job']['documents'].values()) or not job['files']:
        projects.publish_documents(ident, job, graph)
    try: plan_relations(front=False)
    except Exception as error: relation_errors.append(str(error))
    # Give pending documents the first dispatch; restored relations join the same queue.
    with ThreadPoolExecutor(max_workers=job['workers'], thread_name_prefix='project-work') as pool:
        try:
            while (ready or running) and alive():
                while ready and len(running)<job['workers'] and alive():
                    owner, queue = ready.popitem(last=False); task = queue.popleft()
                    if queue: ready[owner] = queue
                    if task[0]=='read': projects.semantic_progress(ident, job, task[1], status='reading')
                    running[pool.submit(execute, task)] = task
                report()
                finished, _ = wait(running, timeout=.1, return_when=FIRST_COMPLETED)
                for future in finished:
                    kind, path, body = running.pop(future)
                    with projects.lock:
                        if not alive(): break
                        try:
                            result = future.result()
                            if kind == 'read':
                                info = body; chunks = list(batches(result))
                                if not chunks: raise ValueError('No readable passages')
                                root = 'file:'+info['hash']; url = '/api/projects/original?'+urlencode({'project':ident,'hash':info['hash'],'name':path})
                                sections = {r['id']:root+':section:'+r['id'] for r in result if r.get('kind')=='section'}
                                section_nodes = [{'id':sections[r['id']],'kind':'section','title':r['title'],'file':path,'content_hash':info['hash'],'url':url,'parent_id':sections.get(r.get('parent_id'),root),'origins':[{'locator':r.get('locator',{})}],'published_at':None} for r in result if r['id'] in sections]
                                graph.add([{'id':root,'kind':'document','title':Path(path).name,'file':path,'content_hash':info['hash'],'url':url,'published_at':None},*section_nodes],
                                          [{'id':'contains:'+n['id'],'source':n['parent_id'],'target':n['id'],'type':'contains','origin':'structure'} for n in section_nodes])
                                documents[path] = {'done':0, 'total':len(chunks), 'omitted':0, 'failed':False}
                                projects.semantic_progress(ident, job, path, status='processing', total=len(chunks))
                                enqueue(path, (('batch',path,(info,chunk,sections,url)) for chunk in chunks), front=True)
                            else:
                                output, caches, nodes, edges = result
                                for cache, value in caches: atomic(cache, encode(value).encode())
                                graph.add(nodes,edges)
                                omitted = max(0,min(100,int(output.get('omitted_relations',0))))
                                if kind == 'batch':
                                    doc = documents[path]; doc['done'] += 1; doc['omitted'] += omitted
                                    projects.semantic_progress(ident, job, path, done=doc['done'], omitted_relations=doc['omitted'])
                                    if doc['done']==doc['total'] and not doc['failed']: publish_file(path)
                                else:
                                    relation_done += len(body[0]); relation_omitted += omitted
                                    projects.semantic_progress(ident, job, relation_done=relation_done, omitted_relations=relation_omitted)
                                    projects.publish_documents(ident, job, graph)
                            counts['done'] += 1
                        except Exception as error:
                            counts['failed'] += 1
                            if kind == 'relations':
                                relation_errors.append(str(error)); projects.semantic_progress(ident, job, relation_error=str(error)[:600])
                            else:
                                errors.append(str(error))
                                if path in documents: documents[path]['failed'] = True
                                counts['skipped'] += len(ready.pop(path, ()))
                                projects.semantic_progress(ident, job, path, status='failed', error=str(error), call_id=None)
        finally:
            for future in running: future.cancel()
    report()
    if not alive(): return
    with projects.lock:
        current = projects.state(ident)['semantic_job']
        for path, info in job['files'].items():
            original = canonical[info['hash']]
            if original != path:
                projects.semantic_progress(ident, job, path, **{k:v for k,v in current['documents'][original].items() if k in ('status','done','total','error','omitted_relations')})
        if errors and not any(d['status']=='completed' for d in current['documents'].values()): raise ValueError('; '.join(errors)[:2000])
        projects.publish_documents(ident, job, graph)
        state = projects.state(ident)
        omitted = relation_omitted + sum(d.get('omitted_relations',0) for d in state['semantic_job']['documents'].values())
        state['semantic_published'].update(published_at=now(), omitted_relations=omitted)
        state['semantic_job'].update(status='partial' if errors or relation_errors else 'completed',stage='completed',
            error='; '.join(errors)[:2000] if errors else None, relation_error='; '.join(relation_errors)[:600] if relation_errors else None, finished_at=now())
        projects.save(ident,state)
