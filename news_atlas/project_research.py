"""Project research owns its history; L1 publications are frozen inputs, not storage."""
from contextlib import closing
import json
import sqlite3
import os
import uuid

from .wiki.research import Research, bundle as build_bundle, parse_lens, classification_index, instant, now
from .wiki.store import WikiStore, digest, encode


def news_catalog(projects):
    result=[]
    for store in projects.wiki.stores():
        if store.instrument.startswith(('PROJECT:','RESEARCH:')): continue
        with store.connection() as db:
            versions=[dict(r) for r in db.execute('SELECT version,created_at FROM versions ORDER BY version DESC LIMIT 10')]
        if versions: result.append({'instrument':store.instrument,'versions':versions})
    return result


def pin_news(projects, ident, selections):
    if not isinstance(selections,list) or len(selections)>20:
        raise ValueError('Select up to 20 completed news L1 versions')
    saved={(p['instrument'],p['version']):p for p in projects.state(ident).get('news_l1',[])}
    available={s.instrument:s for s in projects.wiki.stores() if not s.instrument.startswith(('RESEARCH:','PROJECT:'))}
    pins=[];seen=set()
    for value in selections:
        if not isinstance(value,dict) or not isinstance(value.get('instrument'),str) or type(value.get('version')) is not int:
            raise ValueError('Select a news L1 instrument and version')
        stock,version=value['instrument'],value['version'];key=(stock,version)
        if key in seen: continue
        seen.add(key)
        if key in saved:
            path=projects.folder(ident)/'artifacts'/'news-l1'/saved[key]['key']/'wiki.sqlite3'
            if not path.is_file():raise ValueError('Saved news L1 is unavailable; restore the Project backup')
            pins.append(saved[key]);continue
        if stock not in available or version<1: raise ValueError('News L1 version is unavailable')
        source=available[stock];fingerprint=digest([stock,version])[:32]
        directory=projects.folder(ident)/'artifacts'/'news-l1'/fingerprint
        directory.mkdir(parents=True,exist_ok=True)
        path=directory/'wiki.sqlite3'
        with source.connection() as db:
            db.execute('BEGIN')
            row=db.execute('SELECT created_at FROM versions WHERE version=?',(version,)).fetchone()
            if not row or not db.execute("SELECT 1 FROM nodes WHERE kind IN ('Claim','Event','Thesis') AND created_version<=?",(version,)).fetchone():
                raise ValueError('Complete news L1 viewpoints before selecting this version')
            created=row['created_at']
            if not path.exists():
                temporary=directory/(uuid.uuid4().hex+'.sqlite3')
                try:
                    # Commit and close the WAL before publishing the main file under a new name.
                    with closing(sqlite3.connect(temporary)) as target, target:
                        db.backup(target)
                        target.execute('DELETE FROM nodes WHERE created_version>?',(version,))
                        target.execute('DELETE FROM edges WHERE created_version>?',(version,))
                        target.execute('DELETE FROM versions WHERE version>?',(version,))
                        for table in ('jobs','research_jobs','research_lenses'):
                            target.execute('DELETE FROM '+table)
                        target.execute("DELETE FROM research_objects WHERE kind IN ('run','snapshot','lens_revision','model_receipt')")
                        target.execute("""DELETE FROM research_objects WHERE kind IN ('classification','taxonomy')
                                        AND json_extract(payload,'$.available_at')>?""",(created,))
                        revisions=sorted({c['article_revision_id'] for n in target.execute('SELECT payload FROM nodes') for c in json.loads(n[0]).get('citations',[])})
                        from .wiki.grounding import record_membership
                        record_membership(target,revisions,created)
                        target.execute('DELETE FROM articles WHERE id NOT IN (SELECT value FROM json_each(?))',(encode(revisions),))
                    os.replace(temporary,path)
                finally:
                    temporary.unlink(missing_ok=True)
        pins.append({'instrument':stock,'version':version,'key':fingerprint,'created_at':created})
    return pins


def history_store(projects, ident):
    store = WikiStore(projects.root, 'PROJECT:'+ident, folder=projects.folder(ident)/'artifacts'/'research')
    with store.connection() as target:
        target.execute('BEGIN IMMEDIATE')
        if not target.execute("SELECT 1 FROM metadata WHERE key='project_history_imported'").fetchone():
            # Repair access to historical generations, including pre-fix empty retries.
            for path in sorted((projects.folder(ident)/'artifacts'/'states').glob('*/wiki.sqlite3')):
                with closing(sqlite3.connect(path.resolve().as_uri()+'?mode=ro', uri=True)) as source:
                    for table in ('research_objects','research_lenses','research_jobs'):
                        columns = [r[1] for r in source.execute('PRAGMA table_info('+table+')')]
                        if not columns: continue
                        rows = source.execute('SELECT * FROM '+table+(" WHERE COALESCE(json_extract(payload,'$.operation'),'')!='classify_l1'" if table=='research_jobs' else '')).fetchall()
                        target.executemany('INSERT OR IGNORE INTO '+table+' VALUES ('+','.join('?' for _ in columns)+')', rows)
            target.execute("INSERT INTO metadata VALUES ('project_history_imported','true')")
    return store


class ProjectResearch(Research):
    def __init__(self, projects, ident):
        self.projects, self.ident = projects, ident
        super().__init__(history_store(projects, ident))

    def prepare(self, body, clock=None):
        lens, bundle, _ = Research(self.projects.wiki_store(self.ident)).prepare(body, clock)
        state = self.projects.state(self.ident)
        published = state.get('published') or {}
        bundle['manifest']['project_l1'] = {
            'generation':published.get('generation'),
            'files':sorted(published.get('files',{})),
            'partial':bool(published.get('partial')),
        }
        pins=state.get('news_l1',[])
        candidates=list(bundle['opinions']); relations=list(bundle['relations'])
        for pin in pins:
            folder=self.projects.folder(self.ident)/'artifacts'/'news-l1'/pin['key']
            if not (folder/'wiki.sqlite3').is_file():raise ValueError('Saved news L1 is unavailable; restore the Project backup')
            store=WikiStore(self.projects.root,pin['instrument'],folder=folder)
            with store.connection() as db:
                cutoff=instant(body['as_of']) if body.get('as_of') else clock or instant(now())
                index=classification_index(db,min(cutoff,instant(pin['created_at'])))
                news_lens=parse_lens({'scope_mode':'project',**body},'PROJECT:'+self.ident,index[0],clock)
                source=build_bundle(db,news_lens,index)
            prefix=pin['instrument']+'@'+str(pin['version'])+':'
            for item in source['opinions']:
                item=dict(item,source_instrument=pin['instrument'],source_version=pin['version'],node_id=item['revision_id'])
                for field in ('opinion_id','revision_id','claim_id'):item[field]=prefix+item[field]
                item['evidence']=[dict(e,source_instrument=pin['instrument'],source_version=pin['version']) for e in item['evidence']]
                candidates.append(item)
            for edge in source['relations']:
                relations.append({**edge,'source':{**edge['source'],'stable_id':prefix+edge['source']['stable_id']},
                    'target':{**edge['target'],'stable_id':prefix+edge['target']['stable_id']}})
        selected=[];size=0
        for item in sorted(candidates,key=lambda o:(-o['score'],o['revision_id'])):
            cost=len(encode(item))
            if len(selected)>=24 or size+cost>65000:continue
            selected.append(item);size+=cost
        ids={o['revision_id'] for o in selected}
        bundle['opinions']=selected
        bundle['relations']=[e for e in relations if e['source']['stable_id'] in ids and e['target']['stable_id'] in ids]
        bundle['manifest'].update(news_l1=pins,candidate_count=len(candidates),selected_count=len(selected),truncated=bundle['manifest']['truncated'] or len(candidates)>len(selected))
        bundle['manifest']['source_revisions']=sorted({e['revision_id'] for o in selected for e in o['evidence']})
        bundle['manifest']['opinion_revisions']=sorted(ids)
        bundle['manifest']['period_count']=sum(o.get('evidence_role')=='period' for o in selected)
        bundle['manifest']['background_count']=sum(o.get('evidence_role')=='background' for o in selected)
        bundle['assignments']=[a for a in bundle['assignments'] if a['opinion_revision'] in ids]
        bundle['manifest'].pop('snapshot_id',None)
        bundle['manifest']['snapshot_id']='snapshot-'+digest(bundle)
        bundle['input_hash']=digest([bundle['input_hash'],bundle['manifest']['project_l1'],pins,selected])
        return lens, bundle, 'snapshot-'+digest(bundle)


def read(projects, ident, kind, value=None):
    result=ProjectResearch(projects, ident).read(kind, value)
    if kind=='run':
        source=result['bundle']['manifest'].get('project_l1',{})
        result['stale']=source.get('generation')!=(projects.state(ident).get('published') or {}).get('generation')
    if kind=='runs':
        studies={}
        for run in result['runs']:
            key=digest(run['lens']['query'].strip())[:24]
            if key not in studies:studies[key]={'id':key,'latest':run,'history':[]}
            studies[key]['history'].append(run)
        result['studies']=list(studies.values())
    return result
