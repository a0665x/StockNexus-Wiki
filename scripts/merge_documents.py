"""Portable, immutable document revisions and content-addressed attachments."""
import hashlib
import json
import os
from pathlib import Path
import shutil
import sqlite3
import tempfile

from news_atlas import documents


def validate_schema(db):
    reference = sqlite3.connect(':memory:')
    try:
        reference.executescript(documents.SCHEMA)
        def definitions(conn):
            return {name: ' '.join(sql.split()) for name, sql in conn.execute(
                "SELECT name,sql FROM sqlite_master WHERE type IN ('table','view','trigger') AND name NOT LIKE 'sqlite_%'")}
        actual, expected = definitions(db), definitions(reference)
        if not {'versions', 'current_nodes'} <= actual.keys() or any(expected.get(k) != v for k,v in actual.items()):
            raise ValueError('Unsupported document database schema')
    finally:
        reference.close()


def merge_documents(src, dst, stats, stamp):
    validate_schema(src)
    validate_schema(dst)
    # Older collections may predate import timestamps and explicit stock bindings.
    for sql in documents.SCHEMA.split(';'):
        if sql.strip():
            dst.execute(sql)
    names = {r[0] for r in src.execute("SELECT name FROM sqlite_master WHERE type='table'")}
    stats['skipped_stock_bindings'] = src.execute('SELECT count(*) FROM wiki_bindings').fetchone()[0] if 'wiki_bindings' in names else 0
    for source, ident, revision, body in src.execute('SELECT * FROM versions ORDER BY source,id,revision'):
        documents.records_schema.slug(source)
        record = json.loads(body)
        documents.records_schema.validate(record, source)
        if record['id'] != ident or type(revision) != int or revision < 1:
            raise ValueError('Invalid document revision')
        key = (source, ident, revision)
        old = dst.execute('SELECT body FROM versions WHERE source=? AND id=? AND revision=?', key).fetchone()
        if old:
            if json.loads(old[0]) != record:
                raise ValueError(f'Divergent document revision: {source}/{ident}@{revision}')
            stats['duplicates'] += 1
            continue
        dst.execute('INSERT INTO versions VALUES (?,?,?,?)', (*key,body))
        dst.execute('INSERT INTO import_times VALUES (?,?,?,?)', (*key,stamp))
        stats['inserted'] += 1
    for source, in dst.execute('SELECT DISTINCT source FROM versions'):
        rows = dst.execute('SELECT id,revision,body FROM current_nodes WHERE source=?',(source,)).fetchall()
        documents.validate_graph(dst,source,{k:json.loads(v) for k,_,v in rows},{k:n for k,n,_ in rows})


def safe_path(path):
    if path.is_symlink() or path.resolve() != path:
        raise ValueError(f'Symlinks are not supported: {path}')
    return path


def attachments(db, source, target, staging):
    """Stage only normalized archives backed by actual revisions and referenced PDFs."""
    bodies = set()
    files = {}
    for owner, body in db.execute('SELECT source,body FROM versions'):
        row = json.loads(body)
        bodies.add((owner,documents.encode(row)))
        sha = row.get('original_sha256')
        if sha:
            files[Path('originals')/(sha+'.pdf')] = sha
    for owner, in db.execute('SELECT DISTINCT source FROM versions'):
        for path in safe_path(source/'imports'/owner).glob('*.jsonl'):
            if len(path.stem) != 64:
                continue
            data = safe_path(path).read_bytes()
            if any((owner,documents.encode(json.loads(line))) not in bodies for line in data.splitlines()):
                raise ValueError('Document archive does not match its collection')
            files[path.relative_to(source)] = path.stem
    pending = []
    for rel, sha in files.items():
        data = safe_path(source/rel).read_bytes()
        if hashlib.sha256(data).hexdigest() != sha:
            raise ValueError('Corrupt document attachment: '+str(rel))
        dest = safe_path(target/rel)
        if dest.exists():
            if dest.read_bytes() != data:
                raise ValueError('Conflicting document attachment: '+str(rel))
            continue
        stage = staging/rel
        stage.parent.mkdir(parents=True,exist_ok=True)
        stage.write_bytes(data)
        pending.append((stage,dest))
    return pending


def publish_file(source, dest):
    safe_path(dest).parent.mkdir(parents=True,exist_ok=True)
    with tempfile.TemporaryDirectory(dir=dest.parent) as temp:
        copy = Path(temp)/'ready'
        shutil.copyfile(source,copy)
        os.chmod(copy,0o600)
        os.link(copy,dest)
