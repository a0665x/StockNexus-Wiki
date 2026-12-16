"""Snapshot complete Projects without carrying a machine's folder authority."""
import contextlib
import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import sqlite3
import tempfile

from news_atlas import project_files
from news_atlas.project_semantics import Graph
from news_atlas.wiki.store import WikiStore, digest, instrument
from scripts.merge_documents import safe_path
from scripts.merge_sqlite import (WIKI, connect, encoded, ident, metadata, schema,
                                tables, validate_wiki)

REGISTRY = ('CREATE TABLE IF NOT EXISTS projects (id TEXT PRIMARY KEY,name TEXT NOT NULL,'
            'directory TEXT NOT NULL,source TEXT UNIQUE,mode TEXT NOT NULL)')
REQUESTS = ('CREATE TABLE IF NOT EXISTS create_requests (id TEXT PRIMARY KEY,'
            'project TEXT NOT NULL,signature TEXT NOT NULL)')


def check(db, required, optional=(), version=0):
    actual = tables(db)
    if db.execute('PRAGMA user_version').fetchone()[0] > version:
        raise ValueError('Newer database format in Project')
    if not set(required) <= actual <= set(required) | set(optional):
        raise ValueError('Unsupported Project tables: '+str(sorted(actual)))
    if db.execute('PRAGMA quick_check').fetchone()[0] != 'ok':
        raise ValueError('Corrupt Project database')


def registry(db):
    check(db, {'projects'}, {'create_requests'})
    result = {}
    directories = set()
    for row in db.execute('SELECT * FROM projects'):
        key, directory = row['id'], row['directory']
        if (not re.fullmatch('[0-9A-F]{20}',key) or not 1 <= len(row['name'].strip()) <= 100
                or not re.fullmatch(r'[\w-]+--'+key[:8].lower(),directory)
                or directory in directories or key in result):
            raise ValueError('Invalid Project registry entry')
        result[key] = dict(row)
        directories.add(directory)
    return result


def discover(source):
    single = (source/'project.sqlite3').is_file()
    root = source.parent if single else source if (source/'projects.sqlite3').is_file() else source/'projects'
    path = safe_path(root/'projects.sqlite3')
    if not path.exists():
        if single or any(root.glob('*/project.sqlite3')):
            raise ValueError('Missing projects.sqlite3 registry; select an intact Project tree')
        return root, {}
    with contextlib.closing(connect(path,True)) as db:
        rows = registry(db)
    if single:
        rows = {k:v for k,v in rows.items() if v['directory']==source.name}
        if not rows:
            raise ValueError('Unregistered Project folder')
    return root, rows


def read_state(db):
    check(db,{'state'})
    row = db.execute("SELECT value FROM state WHERE key='state'").fetchone()
    state = json.loads(row[0]) if row else {}
    if not isinstance(state.get('files'),dict):
        raise ValueError('Invalid Project state')
    for key in ('job','semantic_job'):
        if (state.get(key) or {}).get('status') in ('running','queued'):
            raise ValueError('Project is busy; finish or cancel work first')
    # Only carry application data. Machine credentials, observations and request ids stay local.
    keep = ('files','published','semantic_published','news','news_sources','source_gaps',
            'news_l1','colors','excluded_files','job','semantic_job')
    clean = {k:state[k] for k in keep if state.get(k) is not None}
    if clean.get('semantic_job',{}).get('status')!='completed':
        # A failed draft is not a published graph and is intentionally not copied.
        clean.pop('semantic_job',None)
    clean.update(folder_grant=None, observations={}, waiting=[], skipped=[], scan_status='upload',
                 scanned_at=None, scan_error=None, imported_project=True)
    for key,default in [('job',None),('published',None),('news',[]),('news_sources',[]),('source_gaps',[])]:
        clean.setdefault(key,default)
    return clean


def copy_database(src, dest, owner, fingerprint, pin=None, files=None):
    """Recreate trusted DDL locally. Never install foreign triggers or indexes."""
    if owner:
        WikiStore(dest.parent,owner,folder=dest.parent)
    else:
        Graph(dest.parent)
    with contextlib.closing(connect(safe_path(src),True)) as db, contextlib.closing(connect(dest)) as out:
        db.execute('BEGIN')
        if owner:
            required = {'metadata','nodes','edges','articles','versions','extractions'}
            check(db,required,WIKI-required,1)
            if metadata(db,'instrument') != owner:
                raise ValueError('Project Wiki instrument mismatch')
            if pin:
                row = db.execute('SELECT version,created_at FROM versions ORDER BY version DESC LIMIT 1').fetchone()
                if not row or tuple(row) != (pin['version'],pin['created_at']):
                    raise ValueError('Invalid pinned news version')
            validate_wiki(db,pinned=bool(pin))
        else:
            check(db,{'nodes','edges','events'})
        for table in sorted(tables(db)):
            name = ident(table)
            if schema(db,table) != schema(out,table):
                raise ValueError('Unsupported Project schema: '+table)
            if table in ('jobs','research_jobs') and db.execute(
                    f"SELECT 1 FROM {name} WHERE status IN ('queued','running')").fetchone():
                raise ValueError('Project Wiki has running/queued work')
            out.execute('DELETE FROM '+name)
            fingerprint.update(table.encode())
            keys = [ident(c['name']) for c in sorted(schema(db,table),key=lambda c:c['pk']) if c['pk']]
            order = ','.join(keys) or 'rowid'
            for row in db.execute('SELECT * FROM '+name+' ORDER BY '+order):
                values = tuple(row)
                if table=='metadata' and row['key']=='config':
                    cfg = json.loads(row['value'])
                    cfg.update(enabled=False,catch_up=False)
                    values = ('config',encoded(cfg))
                fingerprint.update(encoded(values).encode()+b'\n')
                out.execute('INSERT INTO '+name+' VALUES ('+','.join('?' for _ in values)+')',values)
        if not owner:
            ids = set()
            for key,body in out.execute('SELECT id,payload FROM nodes'):
                node = json.loads(body)
                project_files.relative(node['file'])
                if node['id']!=key or not re.fullmatch('[0-9a-f]{64}',node['content_hash']) or (
                        node['file'] in files and node['content_hash']!=files[node['file']]['hash']):
                    raise ValueError('Invalid document graph node or file reference')
                ids.add(key)
            for key,body in out.execute('SELECT id,payload FROM edges'):
                edge = json.loads(body)
                if key!=edge['id'] or not {edge['source'],edge['target']} <= ids:
                    raise ValueError('Dangling Project edge')
        out.commit()


def generation(value):
    if not re.fullmatch('[0-9a-f]{32}',value):
        raise ValueError('Invalid Project generation')
    return value


def snapshot(folder, record, stage, stack, local=False):
    path = safe_path(folder/'project.sqlite3')
    if not path.is_file():
        raise ValueError('Missing Project state: '+str(path))
    db = stack.enter_context(contextlib.closing(connect(path,not local)))
    db.execute('BEGIN IMMEDIATE' if local else 'BEGIN')
    state = read_state(db)
    fingerprint = hashlib.sha256(encoded(state).encode())
    art = folder/'artifacts'
    copy = stage/'artifacts'
    copy.mkdir(parents=True)
    published = state['published'] or {}
    graph = state.get('semantic_published') or {}
    originals = set()
    for manifest in (state,graph,published):
        for rel,item in manifest.get('files',{}).items():
            if project_files.relative(rel)!=rel:
                raise ValueError('Invalid Project filename')
            sha = item.get('hash')
            if not sha and item.get('error') and not item.get('supported'):
                continue
            if not re.fullmatch('[a-f0-9]{64}',sha or ''):
                raise ValueError('Invalid Project file hash')
            dest = copy/'originals'/sha
            if sha not in originals:
                blob = safe_path(art/'originals'/sha)
                if blob.stat().st_size>project_files.LIMIT or hashlib.sha256(blob.read_bytes()).hexdigest()!=sha:
                    raise ValueError('Corrupt Project original: '+rel)
                dest.parent.mkdir(exist_ok=True)
                shutil.copyfile(blob,dest)
                originals.add(sha)
            if dest.stat().st_size != item['size']:
                raise ValueError('Invalid Project file size')
            if manifest is state:
                mirror = stage/'files'/rel
                mirror.parent.mkdir(parents=True,exist_ok=True)
                shutil.copyfile(dest,mirror)
    owner = 'PROJECT:'+record['id']
    def database(rel,owner=None,**kwargs):
        if local and owner and safe_path(art/rel).is_file():
            # Prevent a taxonomy edit or L2 job from racing the registry switch.
            lock = stack.enter_context(contextlib.closing(connect(safe_path(art/rel))))
            lock.execute('BEGIN IMMEDIATE')
        fingerprint.update(str(rel).encode())
        copy_database(art/rel,copy/rel,owner,fingerprint,**kwargs)
    heads = {}
    if published.get('semantic_generation'):
        heads[published['semantic_generation']] = published['files']
    if graph:
        heads[graph['generation']] = graph['files']
    for key,files in heads.items():
        rel = Path('semantic')/generation(key)/'graph.sqlite3'
        database(rel,files=files)
        # A partial L1 can reference a full graph containing more files than L1 used.
        with contextlib.closing(connect(copy/rel,True)) as db:
            for sha, in db.execute("SELECT DISTINCT json_extract(payload,'$.content_hash') FROM nodes"):
                if sha not in originals:
                    blob = safe_path(art/'originals'/sha)
                    if blob.stat().st_size>project_files.LIMIT or hashlib.sha256(blob.read_bytes()).hexdigest()!=sha:
                        raise ValueError('Corrupt original referenced by Project graph')
                    (copy/'originals').mkdir(exist_ok=True)
                    shutil.copyfile(blob,copy/'originals'/sha)
                    originals.add(sha)
    research = Path('research/wiki.sqlite3')
    if safe_path(art/research).exists():
        database(research,owner)
    generations = {generation(published['generation'])} if published else set()
    # Pre-history-store Projects can still have L2 results inside previous states.
    if not (copy/research).exists() or not history_imported(copy/research):
        for old in safe_path(art/'states').glob('*/wiki.sqlite3'):
            if old.parent.name!='empty':
                generations.add(generation(old.parent.name))
    for key in sorted(generations):
        rel = Path('states')/key
        database(rel/'wiki.sqlite3',owner)
        doc = safe_path(art/rel/'document-graph.json')
        if doc.exists():
            raw = doc.read_bytes()
            json.loads(raw)
            fingerprint.update(raw)
            (copy/rel/doc.name).write_bytes(raw)
    for pin in state.get('news_l1',[]):
        stock,version = instrument(pin['instrument']),pin['version']
        key = digest([stock,version])[:32]
        if stock.startswith(('PROJECT:','RESEARCH:')) or type(version)!=int or version<1 or key!=pin['key']:
            raise ValueError('Invalid Project news pin')
        database(Path('news-l1')/key/'wiki.sqlite3',stock,pin=pin)
    for kind in ('parsed','semantic-cache'):
        for cached in safe_path(art/kind).glob('*.json'):
            if not re.fullmatch('[0-9a-f]{64}',cached.stem) or kind=='parsed' and cached.stem not in originals:
                continue
            data = safe_path(cached).read_bytes()
            json.loads(data)
            (copy/kind).mkdir(exist_ok=True)
            (copy/kind/cached.name).write_bytes(data)
    with contextlib.closing(sqlite3.connect(stage/'project.sqlite3')) as out, out:
        out.execute('CREATE TABLE state(key TEXT PRIMARY KEY,value TEXT NOT NULL)')
        out.execute("INSERT INTO state VALUES ('state',?)",(encoded(state),))
    return fingerprint.hexdigest(),state


def history_imported(path):
    with contextlib.closing(connect(path,True)) as db:
        return metadata(db,'project_history_imported',False)


def prepare(source, rows, target, temp, stack, report, policy):
    path = safe_path(target/'projects.sqlite3')
    local, db = {}, None
    if path.exists():
        db = stack.enter_context(contextlib.closing(connect(path)))
        db.execute('BEGIN IMMEDIATE')
        local = registry(db)
    names = {r['name'] for r in local.values()}
    actions = []
    for key,row in rows.items():
        stage = temp/'incoming'/key
        sha,state = snapshot(source/row['directory'],row,stage,stack)
        old = local.get(key)
        action = 'insert'
        name = row['name']
        details = report['projects'][key] = dict(name=name,files=len(state['files']),fingerprint=sha,
            graph=bool(state.get('semantic_published')),l1=bool(state['published']),
            news_pins=len(state.get('news_l1',[])))
        if old:
            previous,before = snapshot(target/old['directory'],old,temp/'local'/key,stack,True)
            details['changes'] = project_files.differences(state['files'],before['files'])
            details['local_fingerprint'] = previous
            action = 'duplicate' if sha==previous else policy
            name = old['name']
        elif name in names:
            name = name[:77]+' ('+key+')'
        names.add(name)
        details.update(action=action,target_name=name)
        if action in ('insert','use-source'):
            directory = row['directory']
            if safe_path(target/directory).exists():
                directory = 'import_'+sha[:16]+'--'+key[:8].lower()
            if safe_path(target/directory).exists() or any(item[2]==directory for item in actions):
                raise ValueError('Project destination already exists: '+directory)
            details['directory'] = directory
            actions.append((key,name,directory,stage,old))
    return db,actions


def publish(target,db,actions,backup,report,save_report):
    if not actions:
        return
    target.mkdir(parents=True,exist_ok=True)
    with contextlib.ExitStack() as stack:
        if db is None:
            # Exclusive create if a concurrent app initialized a registry after preflight.
            (target/'projects.sqlite3').touch(exist_ok=False,mode=0o600)
            db = stack.enter_context(contextlib.closing(connect(target/'projects.sqlite3')))
            db.execute('BEGIN IMMEDIATE')
            db.execute(REGISTRY)
            db.execute(REQUESTS)
        else:
            before = backup/'before/projects'
            before.mkdir(parents=True,exist_ok=True)
            with contextlib.closing(connect(target/'projects.sqlite3',True)) as original, contextlib.closing(connect(before/'projects.sqlite3')) as out:
                original.backup(out)
        report['pending_database']='projects/projects.sqlite3'
        save_report()
        for key,name,directory,stage,old in actions:
            with tempfile.TemporaryDirectory(dir=target,prefix='.merge-project-') as tmp:
                ready = Path(tmp)/'ready'
                shutil.copytree(stage,ready)
                ready.chmod(0o700)
                if (target/directory).exists():
                    raise ValueError('Concurrent Project creation')
                os.rename(ready,target/directory)
            if old:
                report['projects'][key]['previous_directory']=old['directory']
                save_report()
                db.execute("UPDATE projects SET directory=?,source=NULL,mode='upload' WHERE id=?",(directory,key))
            else:
                db.execute("INSERT INTO projects VALUES (?,?,?,NULL,'upload')",(key,name,directory))
        db.commit()
        report['pending_database']=None
        report['committed'].append('projects/projects.sqlite3')
        save_report()
        for _,_,_,_,old in actions:
            if old:
                os.rename(target/old['directory'],before/old['directory'])
