"""SQLite guards shared by the stock and Project importers."""
import json
import re
import sqlite3

WIKI = {'document_reviews','wiki_segments','metadata','articles','versions','nodes','edges','extractions','jobs','review_coverage','reviews','calls','rejected_proposals'}
from news_atlas.wiki.research import TABLES as RESEARCH_TABLES
WIKI |= RESEARCH_TABLES
AUX = {'merge_conflicts','merge_versions','merge_records'}

def encoded(x):
    return json.dumps(x, ensure_ascii=False, sort_keys=True, separators=(',', ':'))

def ident(x):
    if not re.fullmatch(r'[A-Za-z_][A-Za-z0-9_]*', x):
        raise ValueError('Unsupported SQL identifier')
    return '"'+x+'"'

def connect(path, readonly=False):
    db=sqlite3.connect(path.resolve().as_uri()+'?mode=ro' if readonly else str(path),uri=readonly,timeout=2)
    db.row_factory=sqlite3.Row
    db.execute('PRAGMA trusted_schema=OFF')
    return db

def tables(db):
    from news_atlas.wiki.view_sync import view_revision_triggers
    known=view_revision_triggers()
    normalize=lambda sql:' '.join((sql or '').split())
    for kind,name,sql in db.execute("SELECT type,name,sql FROM sqlite_master WHERE type IN ('trigger','view')"):
        if kind!='trigger' or name not in known or normalize(sql)!=normalize(known[name]):
            raise ValueError('Database contains unsupported triggers/views')
    # The clock is local cache bookkeeping, never imported knowledge or a conflict.
    if db.execute("SELECT 1 FROM sqlite_master WHERE type='table' AND upper(sql) LIKE 'CREATE VIRTUAL TABLE%'").fetchone():
        raise ValueError('Unsupported virtual table')
    return {r[0] for r in db.execute("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'")} - {'graph_view_revision'}

def schema(db,table):
    return [dict(r) for r in db.execute('PRAGMA table_info('+ident(table)+')')]

def metadata(db,key,default=None):
    row=db.execute('SELECT value FROM metadata WHERE key=?',(key,)).fetchone()
    return json.loads(row[0]) if row else default


def validate_wiki(dst,pinned=False):
    if dst.execute('SELECT 1 FROM edges e LEFT JOIN nodes a ON a.id=e.source LEFT JOIN nodes b ON b.id=e.target WHERE a.id IS NULL OR b.id IS NULL').fetchone():raise ValueError('Wiki has dangling edges')
    if not pinned and dst.execute('SELECT 1 FROM extractions e LEFT JOIN articles a ON a.id=e.revision WHERE a.id IS NULL').fetchone():raise ValueError('Wiki has missing article revisions')
    for table,column in [('nodes','created_version'),('edges','created_version'),('extractions','version')]:
        if pinned and table=='extractions':continue
        if dst.execute('SELECT 1 FROM '+table+' x LEFT JOIN versions v ON v.version=x.'+column+' WHERE v.version IS NULL').fetchone():raise ValueError('Missing Wiki version')
    for r in dst.execute('SELECT id,payload FROM nodes'):
        node=json.loads(r['payload'])
        if node.get('id')!=r['id']:raise ValueError('Wiki node ID mismatch')
        for cite in node.get('citations',[]):
            source=dst.execute('SELECT payload FROM articles WHERE id=?',(cite['article_revision_id'],)).fetchone()
            if not source:raise ValueError('Missing citation revision')
            article=json.loads(source[0]);field=cite.get('field');start=cite.get('start');end=cite.get('end')
            if field not in ('title','summary') or type(start)!=int or type(end)!=int or not 0<=start<end<=len(article.get(field,'')) or article[field][start:end]!=cite.get('quote') or article.get('content_hash')!=cite.get('content_hash'):
                raise ValueError('Invalid citation span/content hash; source snapshot retained')
