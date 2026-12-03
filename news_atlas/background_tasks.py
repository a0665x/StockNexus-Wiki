"""Read-only task summaries across Wiki stores and document drafts."""
import json


def snapshot(server):
    tasks=[]
    wiki=getattr(server,'wiki',None)
    if wiki:
        from .wiki.workspaces import label
        for store in wiki.stores():
            definition=wiki.research_inputs(store.instrument)
            name=label(definition) if definition else store.instrument
            with store.connection() as db:
                for table,kind in (('jobs','wiki'),('research_jobs','research')):
                    for row in db.execute(f"SELECT id,status,payload FROM {table} WHERE status IN ('queued','running')"):
                        payload=json.loads(row['payload'])
                        tasks.append(dict(id=kind+':'+row['id'],kind=kind,status=row['status'],label=name,
                                          instrument=store.instrument,detail=payload.get('current_title','')))
    jobs=getattr(server,'document_jobs',None)
    if jobs:
        for job in jobs.list():
            if job['status'] in ('queued','running','interrupted','failed'):
                tasks.append(dict(id='documents:'+job['id'],kind='documents',status=job['status'],
                                  label=job['collection']+' / '+job['source']+(' · '+job['label'] if job.get('label') else ''),done=job['done'],total=job['total']))
    return {'tasks':tasks}


def handle(handler):
    from .wiki.http import writable
    if not writable(handler):
        handler.json_response(403,{'error':'Use an allowed same-origin host'})
        return
    handler.json_response(200,snapshot(handler.server))
