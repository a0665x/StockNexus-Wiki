"""Pinned passages from the document inputs explicitly selected in LLM Wiki."""
import contextlib
import itertools
from functools import lru_cache
import json
import sqlite3
from pathlib import Path
from urllib.parse import urlencode

from ..documents import DB_NAME, folder, has_bindings, records_schema, active_nodes
from .store import digest, encode

PART_SIZE = 4000

# The original of an imported claim can be an older, explicitly cited revision.
# Only selected sources contribute originals. Never use a claim as primary text.
ORIGINALS = """
WITH bound AS (SELECT source,bound_at FROM wiki_bindings WHERE instrument=?),
selected(source,id,revision) AS (
    SELECT c.source,c.id,c.revision FROM current_nodes c JOIN bound USING(source)
    UNION
    SELECT coalesce(json_extract(l.value,'$.source'),c.source),json_extract(l.value,'$.id'),
           json_extract(l.value,'$.revision')
    FROM current_nodes c JOIN bound USING(source), json_each(c.body,'$.links') l
    WHERE json_extract(c.body,'$.kind')='claim' AND json_extract(l.value,'$.type')='cites'
)
SELECT v.source,v.id,v.revision,v.body,t.imported_at,b.bound_at
FROM selected JOIN versions v USING(source,id,revision) JOIN bound b USING(source)
LEFT JOIN import_times t USING(source,id,revision)
WHERE json_extract(v.body,'$.kind') IN ('section','document','passage','note')
  AND coalesce(json_extract(v.body,'$.evidence'),1) != 0
  AND length(trim(json_extract(v.body,'$.text')))>0
ORDER BY v.source,v.id,v.revision
"""


def snapshot(root, instrument):
    from .workspaces import inputs
    definition = inputs(root, instrument)
    # Historic bindings remain stored for provenance, but never authorize new
    # stock maintenance. Document inclusion now belongs to the Wiki input scope.
    if not definition:
        return [], []
    rows, sources = [], []
    for path in sorted((Path(root)/'graph').glob('*/'+DB_NAME)):
        collection = path.parent.name
        if definition and collection != definition['collection']:
            continue
        if not records_schema.SLUG.fullmatch(collection) or path.parent.is_symlink() or path.is_symlink():
            continue
        path = folder(root,collection)/DB_NAME
        signatures=[]
        for candidate in (path,Path(str(path)+'-wal')):
            try:
                st=candidate.stat()
                signatures.append((st.st_ino,st.st_mtime_ns,st.st_size))
            except FileNotFoundError:
                signatures.append(None)
        parts,bindings=_source_snapshot(path,collection,instrument,tuple(signatures),bool(definition))
        rows.extend(parts)
        sources.extend(bindings)
    return rows,sources


@lru_cache(maxsize=8)
def _source_snapshot(path,collection,instrument,signature,explicit=False):
    # Both SQLite files participate in the cache key, including for an empty binding.
    rows=[]
    with contextlib.closing(sqlite3.connect(path.as_uri()+'?mode=ro',uri=True)) as db:
        if not explicit and not has_bindings(db):
            return (),()
        if explicit:
            # Explicit collection selection includes every source regardless of stock tags.
            sources=[dict(collection=collection,source=source,records=count) for source,count in
                     db.execute('SELECT source,count(*) FROM current_nodes GROUP BY source')]
            query=ORIGINALS.replace('SELECT source,bound_at FROM wiki_bindings WHERE instrument=?',
                "SELECT DISTINCT source,'' AS bound_at FROM current_nodes")
            args=()
        else:
            sources=[dict(collection=collection,source=source,records=count) for source,count in db.execute(
                'SELECT b.source,count(DISTINCT v.id) FROM wiki_bindings b JOIN versions v USING(source) '
                'WHERE b.instrument=? GROUP BY b.source',(instrument,))]
            query,args=ORIGINALS,(instrument,)
        if not sources:
            return (),()
        current = [dict(json.loads(body),source=source,revision=revision) for source,revision,body in
                   db.execute('SELECT source,revision,body FROM current_nodes')]
        active = active_nodes(current)
        allowed = {(n['source'],n['id'],n['revision']) for n in active}
        allowed.update((link.get('source',n['source']),link['id'],link['revision'])
                       for n in active if n['kind']=='claim' for link in n.get('links',[])
                       if link['type']=='cites' and 'revision' in link)
        index = {(n['source'],n['id']):n for n in current}
        for source,ident,rev,body,imported,bound in db.execute(query,args):
            record = json.loads(body)
            if (source,ident,rev) not in allowed:
                continue
            if not explicit and 'instruments' in record and instrument not in record['instruments']:
                continue
            ancestor = record
            visited = set()
            while ancestor.get('kind')!='document' and ancestor.get('parent_id') and ancestor['id'] not in visited:
                visited.add(ancestor['id'])
                ancestor = index.get((source,ancestor['parent_id']),{})
            document_id = ancestor.get('id',ident)
            published = record.get('published_at') or ancestor.get('published_at')
            url = '/documents?'+urlencode(dict(collection=collection,source=source,id=ident,revision=rev))
            stable = digest([collection,source,ident])
            text = record['text']
            for offset in range(0,len(text),PART_SIZE):
                segment = text[offset:offset+PART_SIZE]
                if not segment.strip():
                    continue
                identity_parts = [collection,source,ident,rev,offset,segment,record['title']]
                if 'members' in ancestor:
                    identity_parts.extend([published,ancestor.get('author'),ancestor.get('reporting_period')])
                fingerprint = digest(identity_parts)
                doc = dict(collection=collection,source=source,id=ident,revision=rev,offset=offset,
                           kind=record['kind'],locator=record.get('locator',{}),imported_at=imported,
                           available_at=max(imported or bound,bound),document_id=document_id,
                           author=ancestor.get('author'),reporting_period=ancestor.get('reporting_period'))
                rows.append(dict(id=stable,provider='document',title=record['title'],summary=segment,
                                 document=doc,url=url,content_hash=fingerprint,revision_id='article-'+fingerprint,
                                 published_at=published+'T00:00:00Z' if published else None))
    return rows,sources


def workload(store, rows, sources, *, details=True):
    """Count logical passages once, regardless of model-sized input chunks."""
    receipts = {}
    if store and rows:
        with store.connection() as db:
            receipts = {r[0]:(r[1],json.loads(r[2])) for r in db.execute(
                'SELECT revision,version,result FROM document_reviews WHERE revision IN (SELECT value FROM json_each(?))',
                (encode([r['revision_id'] for r in rows]),))}
    items = []
    total = done = undated = 0
    for _,parts in itertools.groupby(rows,key=lambda a:a['url']):
        parts = list(parts)
        first = parts[0]
        undated+=not first.get('published_at')
        reviewed = [receipts[a['revision_id']] for a in parts if a['revision_id'] in receipts]
        total+=1
        complete=len(reviewed)==len(parts)
        done+=complete
        if not details:
            continue
        outcomes = sorted({outcome for _,result in reviewed for outcome in result['outcomes']})
        items.append(dict(collection=first['document']['collection'],title=first['title'],url=first['url'],revision=first['document']['revision'],
                            source=first['document']['source'],done=complete,
                            outcomes=outcomes,opinions=sorted({n for _,result in reviewed for n in result['opinions']}),
                            versions=sorted({v for v,_ in reviewed})))
    independent = {(r['document']['collection'],r['document']['source'],r['document'].get('document_id',r['id'])) for r in rows}
    result=dict(total=total,done=done,pending=total-done,undated=undated,sources=sources,documents=len(independent))
    if details:
        result['passages']=items
    return result


def groups(rows):
    # Keep revisions and chunks of the same passage in reading order on one lane.
    ordered=sorted(rows,key=lambda a:(a['id'],a['document']['revision'],a['document']['offset']))
    sections=[list(parts) for _,parts in itertools.groupby(ordered,key=lambda a:a['id'])]
    for index,parts in enumerate(sections,1):
        for part,row in enumerate(parts,1):
            yield [row],dict(group=index,groups=len(sections),part=part,parts=len(parts),targets=1,
                             context_articles=1,root_id='doc-'+row['id'],kind='document'),[row]
