"""Versioned local document collections. Optional stock bindings authorize L1 to read one source."""
import contextlib
import datetime as dt
from importlib import import_module
import hashlib
import io
import json
import os
from pathlib import Path
import sqlite3
import tempfile
import urllib.parse

# The standalone agent bundle owns the same record contract served by the API.
records_schema = import_module('skills.stocknexus-document-import.scripts.document_records')

DB_NAME = 'documents.sqlite3'
SCHEMA = """CREATE TABLE IF NOT EXISTS versions (
    source TEXT NOT NULL, id TEXT NOT NULL, revision INTEGER NOT NULL, body TEXT NOT NULL,
    PRIMARY KEY(source,id,revision));
CREATE TABLE IF NOT EXISTS wiki_bindings (
    source TEXT NOT NULL, instrument TEXT NOT NULL, bound_at TEXT NOT NULL, PRIMARY KEY(source,instrument));
CREATE TABLE IF NOT EXISTS import_times (
    source TEXT NOT NULL, id TEXT NOT NULL, revision INTEGER NOT NULL, imported_at TEXT NOT NULL,
    PRIMARY KEY(source,id,revision));
CREATE VIEW IF NOT EXISTS current_nodes AS
    SELECT v.* FROM versions v WHERE revision=(
        SELECT max(n.revision) FROM versions n WHERE n.source=v.source AND n.id=v.id);
"""


def folder(root, collection):
    graph = Path(root).resolve() / 'graph'
    path = graph / records_schema.slug(collection)
    if graph.is_symlink() or path.is_symlink() or (path / DB_NAME).is_symlink():
        raise ValueError('Unexpected symlink inside the graph directory')
    return path


def encode(value):
    return json.dumps(value, ensure_ascii=False, sort_keys=True, separators=(',', ':'), allow_nan=False)


def validate_graph(db, source, records, revisions):
    parents = {ident:json.loads(body).get('parent_id') for ident,body in
               db.execute('SELECT id,body FROM current_nodes WHERE source=?',(source,))}
    parents.update({ident:r.get('parent_id') for ident,r in records.items()})
    done = set()
    for ident in records:
        current = ident
        trail = set()
        while current is not None and current not in done:
            if current in trail or current not in parents:
                raise ValueError(f'{ident}: cyclic or missing parent {current}')
            trail.add(current)
            current = parents[current]
        done.update(trail)
        if 'members' in records[ident]:
            for member in records[ident]['members']:
                if member not in records or member == ident:
                    raise ValueError('A document replacement must include every member in its batch')
                ancestor = member
                visited = set()
                while ancestor != ident:
                    if ancestor in visited or ancestor not in parents:
                        raise ValueError('Document member has invalid ancestry')
                    visited.add(ancestor)
                    ancestor = parents[ancestor]
        for link in records[ident].get('links', []):
            owner, target = link.get('source',source), link['id']
            revision = link.get('revision')
            if owner == source and target in revisions and (revision is None or revision == revisions[target]):
                continue
            if not db.execute('SELECT 1 FROM versions WHERE source=? AND id=? AND (? IS NULL OR revision=?) LIMIT 1',
                              (owner,target,revision,revision)).fetchone():
                raise ValueError(f'{ident}: missing link target {owner}/{target} revision {revision}')


def archive(base, source, records):
    directory = base/'imports'/source
    if (base/'imports').is_symlink() or directory.is_symlink():
        raise ValueError('Unexpected symlink in archive directory')
    directory.mkdir(parents=True, exist_ok=True)
    data = ''.join(encode(records[k])+'\n' for k in sorted(records)).encode()
    path = directory/(hashlib.sha256(data).hexdigest()+'.jsonl')
    if not path.exists():
        fd, name = tempfile.mkstemp(dir=directory)
        try:
            with os.fdopen(fd,'wb') as out:
                out.write(data)
            os.replace(name, path)
        finally:
            Path(name).unlink(missing_ok=True)
    return path


def import_records(root, collection, source, input_path, dry_run, instrument=None):
    with Path(input_path).open(encoding='utf-8-sig') as stream:
        return import_stream(root, collection, source, stream, dry_run, instrument)


def validate_stock_binding(instrument):
    from .wiki.store import instrument as validate_instrument
    validate_instrument(instrument)
    if instrument.startswith(('RESEARCH:','PROJECT:')):
        raise ValueError('請使用股票代號綁定來源；文件或混合 Wiki 請從 Wiki 選擇資料組合。')


def import_stream(root, collection, source, stream, dry_run, instrument=None):
    if instrument is not None:
        validate_stock_binding(instrument)
    records_schema.slug(source)
    base = folder(root, collection)
    records, duplicates = records_schema.read_records(stream, source)
    path = base/DB_NAME
    if dry_run:
        conn = sqlite3.connect(path.as_uri()+'?mode=ro', uri=True) if path.exists() else sqlite3.connect(':memory:')
    else:
        base.mkdir(parents=True, exist_ok=True)
        conn = sqlite3.connect(path, timeout=30)
    with contextlib.closing(conn) as db, db:
        if not dry_run or not path.exists():
            db.executescript(SCHEMA)
        db.execute('BEGIN' if dry_run else 'BEGIN IMMEDIATE')
        known = {ident:(revision,body) for ident,revision,body in
                 db.execute('SELECT id,revision,body FROM current_nodes WHERE source=?',(source,))}
        report = dict(collection=collection, source=source, dry_run=dry_run, added=0, updated=0,
                      unchanged=0, duplicate_lines=duplicates, undated=sum(not r.get('published_at') for r in records.values()))
        writes, revisions = [], {}
        for ident, row in records.items():
            previous, body = known.get(ident, (0,None))
            if body and row['kind']=='passage' and 'original_sha256' in row:
                old = json.loads(body)
                if ({k:v for k,v in old.items() if k!='original_sha256'} ==
                        {k:v for k,v in row.items() if k!='original_sha256'} and old.get('original_sha256')):
                    row['original_sha256'] = old['original_sha256']
            content = encode(row)
            changed = content != body
            report['unchanged' if not changed else 'updated' if previous else 'added'] += 1
            revisions[ident] = previous + int(changed)
            if changed:
                writes.append((source,ident,revisions[ident],content))
        validate_graph(db,source,records,revisions)
        if not dry_run:
            db.executemany('INSERT INTO versions VALUES (?,?,?,?)', writes)
            stamp = dt.datetime.now(dt.timezone.utc).isoformat()
            db.executemany('INSERT INTO import_times VALUES (?,?,?,?)', ((*row[:3],stamp) for row in writes))
            if instrument:
                db.execute('INSERT OR IGNORE INTO wiki_bindings VALUES (?,?,?)',(source,instrument,stamp))
            # Model-generated company tags describe evidence; they never authorize
            # an existing stock's background maintenance to consume a new source.
            report['archive'] = str(archive(base,source,records))
    if instrument:
        report['instrument'] = instrument
    return report


def bind_source(root, collection, source, instrument):
    validate_stock_binding(instrument)
    records_schema.slug(source)
    path = folder(root, collection)/DB_NAME
    if not path.is_file():
        raise ValueError('Unknown collection')
    with contextlib.closing(sqlite3.connect(path, timeout=30)) as db, db:
        db.executescript(SCHEMA)
        db.execute('BEGIN IMMEDIATE')
        if not db.execute('SELECT 1 FROM versions WHERE source=? LIMIT 1',(source,)).fetchone():
            raise ValueError('Unknown document source')
        db.execute('INSERT OR IGNORE INTO wiki_bindings VALUES (?,?,?)',
                   (source,instrument,dt.datetime.now(dt.timezone.utc).isoformat()))
    return {'collection':collection,'source':source,'instrument':instrument}


def has_bindings(db):
    return db.execute("SELECT 1 FROM sqlite_master WHERE name='wiki_bindings'").fetchone() is not None


def active_nodes(nodes):
    """A generated document manifest replaces its visible tree, preserving history."""
    index = {(n['source'],n['id']):n for n in nodes}
    result = []
    for node in nodes:
        parent = node
        visited = set()
        while parent.get('kind')!='document' and parent.get('parent_id') and parent['id'] not in visited:
            visited.add(parent['id'])
            parent = index.get((node['source'],parent['parent_id']),{})
        if 'members' not in parent or node['id'] == parent['id'] or node['id'] in parent['members']:
            result.append(node)
    return result


def query(root, collection=None, source=None, ident=None, revision=None):
    if collection is None:
        entries = []
        for path in sorted((Path(root)/'graph').glob('*/'+DB_NAME)):
            if not records_schema.SLUG.fullmatch(path.parent.name) or path.is_symlink() or path.parent.is_symlink():
                continue
            with contextlib.closing(sqlite3.connect(path.resolve().as_uri()+'?mode=ro', uri=True)) as db:
                from collections import Counter
                current = [dict(json.loads(body),source=owner) for owner,body in db.execute('SELECT source,body FROM current_nodes')]
                sources = dict(Counter(n['source'] for n in active_nodes(current)))
                bindings = {}
                if has_bindings(db):
                    for source,stock in db.execute('SELECT source,instrument FROM wiki_bindings ORDER BY source,instrument'):
                        bindings.setdefault(source,[]).append(stock)
            if sources:
                entries.append({'id':path.parent.name,'sources':sources,**({'bindings':bindings} if bindings else {})})
        return {'collections':entries}
    path = folder(root, collection)/DB_NAME
    if not path.is_file():
        raise KeyError('Unknown collection')
    with contextlib.closing(sqlite3.connect(path.as_uri()+'?mode=ro', uri=True)) as db:
        if ident is not None:
            row = db.execute('SELECT body FROM versions WHERE source=? AND id=? AND revision=?',
                             (records_schema.slug(source),records_schema.node_id(ident),int(revision))).fetchone()
            if not row:
                raise KeyError('Unknown revision')
            return {'record':json.loads(row[0]),'revision':int(revision),'source':source}
        clause, args = (' WHERE source=?',(records_schema.slug(source),)) if source is not None else ('',())
        rows = db.execute('SELECT source,id,revision,body FROM current_nodes'+clause+' ORDER BY source,id', args)
        return {'collection':collection,'nodes':active_nodes([dict(json.loads(body),source=owner,revision=rev) for owner,_,rev,body in rows])}


def handle(handler):
    from .wiki.http import writable
    if not writable(handler):
        handler.json_response(403, {'error':'Use an allowed same-origin host'}); return
    params = urllib.parse.parse_qs(urllib.parse.urlsplit(handler.path).query,keep_blank_values=True)
    try:
        if set(params)-{'collection','source','id','revision'} or any(len(v)!=1 for v in params.values()):
            raise ValueError('Invalid parameters')
        if ('source' in params and 'collection' not in params) or (('id' in params or 'revision' in params)
                and not {'source','collection','id','revision'} <= params.keys()):
            raise ValueError('A revision lookup requires collection, source, id and revision')
        result = query(handler.store.path.parent, **{('ident' if k=='id' else k):v[0] for k,v in params.items()})
        handler.json_response(200,result)
    except (TypeError,ValueError) as exc:
        handler.json_response(400,{'error':str(exc)})
    except KeyError as exc:
        handler.json_response(404,{'error':str(exc)})
    except sqlite3.Error:
        handler.json_response(503,{'error':'Document collection is unavailable'})

def handle_import(handler):
    from .wiki.http import writable
    if not writable(handler):
        handler.json_response(403, {'error': 'Use an allowed same-origin host'})
        return
    if handler.headers.get_content_type() != 'application/x-ndjson':
        handler.json_response(415, {'error': 'Expected a UTF-8 JSONL file (application/x-ndjson)'})
        return
    try:
        params = urllib.parse.parse_qs(urllib.parse.urlsplit(handler.path).query, keep_blank_values=True)
        if (set(params)-{'instrument'} != {'collection', 'source', 'mode'} or any(len(v) != 1 for v in params.values())
                or params['mode'][0] not in ('preview', 'apply')):
            raise ValueError('Provide collection, source and mode (preview or apply)')
        length = int(handler.headers.get('Content-Length', '0'))
        if length > 32 * 1024 * 1024:
            handler.json_response(413, {'error': 'Web uploads support up to 32 MiB. Use the CLI for larger exports.'})
            return
        if length <= 0:
            raise ValueError('Select a non-empty JSONL file')
        data = handler.rfile.read(length)
        if len(data) != length:
            raise ValueError('Incomplete upload')
        with io.TextIOWrapper(io.BytesIO(data), encoding='utf-8-sig') as stream:
            report = import_stream(handler.store.path.parent, params['collection'][0], params['source'][0],
                                   stream, params['mode'][0] == 'preview', params.get('instrument',[None])[0])
        report.pop('archive', None)
        handler.json_response(200, report)
    except ValueError as exc:
        handler.json_response(400, {'error': str(exc)})
    except (OSError, sqlite3.Error):
        handler.json_response(503, {'error': 'Document storage is unavailable'})

def handle_bind(handler):
    from .wiki.http import writable
    if not writable(handler):
        handler.json_response(403, {'error':'Use an allowed same-origin host'})
        return
    try:
        params = urllib.parse.parse_qs(urllib.parse.urlsplit(handler.path).query, keep_blank_values=True)
        if set(params) != {'collection','source','instrument'} or any(len(v)!=1 for v in params.values()):
            raise ValueError('Provide collection, source and instrument')
        result = bind_source(handler.store.path.parent, **{k:v[0] for k,v in params.items()})
        handler.json_response(200,result)
    except ValueError as exc:
        handler.json_response(400,{'error':str(exc)})
    except (OSError,sqlite3.Error):
        handler.json_response(503,{'error':'Document storage is unavailable'})
