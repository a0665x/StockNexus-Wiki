"""Project-owned categories begin with model-produced document topics."""
import json
import uuid
from .wiki.research import Research, taxonomy, put
from .wiki.store import digest, now, encode


def seed(store, nodes):
    with store.connection() as db:
        initialized=db.execute("SELECT 1 FROM metadata WHERE key='project_taxonomy'").fetchone()
        previous=taxonomy(db)
        terms=previous['terms'] if initialized else []
        known={s.casefold() for t in terms for s in [t['label'],*t['aliases']]}
        additions=[]
        for topic in sorted({t.strip() for n in nodes for t in n.get('topics',[]) if t.strip()}):
            if topic.casefold() in known or len(terms)+len(additions)>=200:continue
            key='topic.p_'+''.join(chr(97+int(c,16)) for c in digest(topic.casefold())[:16])
            additions.append(dict(id=key,facet='topic',label=topic,aliases=[topic],definition=topic,
                include=[topic],exclude=[],related_terms=[],status='active'))
            known.add(topic.casefold())
        if not initialized or additions:
            tax=dict(revision_id=uuid.uuid4().hex,available_at=now(),terms=terms+additions)
            put(db,'taxonomy',tax,'',tax['revision_id'])
            db.execute("INSERT OR REPLACE INTO metadata VALUES ('project_taxonomy','true')")


def edit(projects, ident, body):
    with projects.lock:
        state=projects.state(ident)
        if (state.get('job') or {}).get('status') in ('queued','running'):
            raise ValueError('Wait for L1 processing before editing its categories')
        store=projects.wiki_store(ident)
        with store.connection() as db:
            old=taxonomy(db)
        if body.get('expected_revision')!=old['revision_id']:raise ValueError('Category changed; reload it first')
        terms=json.loads(encode(old['terms']));mapping={t['id']:t for t in terms}
        source=mapping.get(body.get('term'))
        if not source:raise ValueError('Select an existing Project category')
        target=mapping.get(body.get('merge_into')) if body.get('merge_into') else None
        if body.get('merge_into') and (not target or target==source or target['status']!='active'):
            raise ValueError('Select another active category')
        if target:
            target['aliases']=sorted(set(target['aliases']+[source['label'],*source['aliases']]))
            target['include']=sorted(set(target['include']+source['include']))
            source['status']='deprecated';source['related_terms']=[target['id']]
        else:
            label=body.get('label','')
            if not isinstance(label,str):raise ValueError('Enter a category name')
            label=label.strip()
            if not 1<=len(label)<=120:raise ValueError('Enter a category name (1–120 characters)')
            source['aliases']=sorted(set([*source['aliases'],source['label'],label]));source['label']=label
        result=Research(store).update_taxonomy({'expected_revision':old['revision_id'],'terms':terms})
        # Retain reviewed memberships across an explicit rename/merge, with the
        # original decision and user's mapping visible in the classification.
        from .wiki.classifier import assignments
        with store.connection() as db:
            current=taxonomy(db)
            for record in assignments(db,old['revision_id']).values():
                copied=json.loads(encode(record));copied['taxonomy_revision']=current['revision_id']
                copied['available_at']=now();copied['classifier_version']='user-category-edit'
                for item in copied['assignments']:
                    item['taxonomy_revision']=current['revision_id']
                    item['classifier_version']='user-category-edit'
                    if target and item['term_id']==source['id']:item['term_id']=target['id']
                put(db,'classification',copied,'','classification-'+digest([copied['opinion_revision'],current['revision_id'],'manual']))
        return result
