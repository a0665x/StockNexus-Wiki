"""Read-only evidence/temporal projection. Citation fidelity is not factual truth.

Keep stored revisions immutable. A changed premise flags its transitive dependents
for review; this module never invents a corrected conclusion or runs a model.
"""
import datetime as dt
import json
from collections import defaultdict, deque


def instant(value):
    if isinstance(value, dt.datetime):
        return value
    return dt.datetime.fromisoformat(value.replace('Z', '+00:00'))


def record_membership(db, revisions, known_at=None):
    """Append an actual knowledge-time event in the caller's publication transaction."""
    from .store import encode, now
    from .research import put
    revisions=sorted(set(revisions))
    prior=db.execute("SELECT value FROM metadata WHERE key='project_active_revisions'").fetchone()
    if not prior or json.loads(prior[0])!=revisions or not db.execute("SELECT 1 FROM research_objects WHERE kind='project_membership'").fetchone():
        put(db,'project_membership',{'known_at':known_at or now(),'revisions':revisions},'')
    db.execute('INSERT OR REPLACE INTO metadata VALUES (?,?)',('project_active_revisions',encode(revisions)))


def membership(db, *, as_of=None, live=True):
    active=db.execute("SELECT value FROM metadata WHERE key='project_active_revisions'").fetchone()
    if not active:return None,'unrestricted'
    if live:return set(json.loads(active[0])),'current'
    events=[]
    for row in db.execute("SELECT payload FROM research_objects WHERE kind='project_membership' AND owner='' ORDER BY created_at,id"):
        event=json.loads(row[0])
        if instant(event['known_at'])<=instant(as_of):events.append(event)
    if not events:return None,'unknown_historical_membership'
    latest=max(events,key=lambda e:instant(e['known_at']))
    return set(latest['revisions']),'as_known'


def inactive_nodes(db, active, *, version=None):
    """Hide removed Project evidence and its dependents without deleting history."""
    if active is None:return set()
    nodes={r['id']:json.loads(r['payload']) for r in db.execute(
        'SELECT id,payload FROM nodes WHERE (? IS NULL OR created_version<=?)',(version,version))}
    removed={key for key,n in nodes.items() if
             (n['kind']=='ArticleRevision' and key not in active) or
             any(c['article_revision_id'] not in active for c in n.get('citations',[]))}
    dependents=defaultdict(set)
    for row in db.execute('SELECT * FROM edges WHERE (? IS NULL OR created_version<=?)',(version,version)):
        a,b=row['source'],row['target']
        if a not in nodes or b not in nodes:continue
        kind=json.loads(row['payload'])['relation_type']
        if kind=='DEPENDS_ON':dependents[b].add(a)
        elif kind=='SUPPORTS' and nodes[b]['kind']=='Thesis':dependents[a].add(b)
    queue=deque(removed)
    while queue:
        for ident in dependents[queue.popleft()]-removed:
            removed.add(ident);queue.append(ident)
    return removed


def load(db, *, version=None, as_of=None, current_membership=None):
    cutoff = instant(as_of) if as_of else None
    def known(value):
        return cutoff is None or bool(value and instant(value) <= cutoff)

    articles, latest, documents = {}, {}, {}
    for row in db.execute('SELECT * FROM articles ORDER BY captured_at,id'):
        if not known(row['captured_at']):
            continue
        article = json.loads(row['payload'])
        articles[row['id']] = {**article, 'available_at': row['captured_at']}
        if article.get('document'):
            key=article['id']
            documents[key]=max(documents.get(key,0),article['document']['revision'])
        else:
            latest[row['source_id']] = row['id']
    current = set(latest.values())
    current.update(key for key,a in articles.items() if a.get('document') and
                   a['document']['revision']==documents[a['id']])
    statuses = {}
    if db.execute("SELECT 1 FROM sqlite_master WHERE name='research_objects'").fetchone():
        for row in db.execute("SELECT payload FROM research_objects WHERE kind='source_status' AND owner='' ORDER BY created_at,id"):
            event = json.loads(row[0])
            if known(event['known_at']):
                statuses[event['revision_id']] = event['status']
    current = {key for key in current if statuses.get(key, 'active') == 'active'}
    # A current Project may have removed documents. Historical snapshots keep
    # their original membership; today's active set must not rewrite the past.
    active,membership_status=membership(db,as_of=cutoff,live=cutoff is None if current_membership is None else current_membership)
    if active is not None:current.intersection_update(active)

    nodes = {}
    for row in db.execute("SELECT n.*,v.created_at FROM nodes n LEFT JOIN versions v ON v.version=n.created_version WHERE n.kind!='ArticleRevision'"):
        n = json.loads(row['payload'])
        available = n.get('available_at') or row['created_at']
        if (version is None or row['created_version'] <= version) and known(available):
            nodes[row['id']] = {**n, 'available_at': available}
    chains = {}
    for ident, node in nodes.items():
        cites = node.get('citations', [])
        verified, outdated, dates = 0, [], set()
        for cite in cites:
            article = articles.get(cite.get('article_revision_id'))
            if not article:
                continue
            try:
                matches = article.get(cite['field'], '')[cite['start']:cite['end']] == cite['quote'] and bool(cite['quote'])
            except (KeyError, TypeError):
                matches = False
            verified += int(matches)
            if article.get('published_at'):
                dates.add(article['published_at'])
            if cite['article_revision_id'] not in current:
                outdated.append(cite['article_revision_id'])
        assessment, meta = node.get('assessment', {}), node.get('opinion_metadata', {})
        chains[ident] = {
            'status': 'needs_review' if outdated or membership_status=='unknown_historical_membership' else 'current',
            'membership_status':membership_status,
            'citation_status': 'verified' if cites and verified == len(cites) else 'unresolved',
            'verified_quotes': verified, 'total_quotes': len(cites),
            'support': assessment.get('evidence', 'unassessed'),
            'support_reason': assessment.get('support_reason'),
            'missing_evidence': assessment.get('missing_evidence', []),
            'claim_type': meta.get('claim_type', 'inference' if node['kind'] == 'Thesis' else 'reported_claim'),
            'conditions': meta.get('conditions', []),
            'applicable_period': meta.get('horizon') or 'unknown',
            'published_at': sorted(dates), 'available_at': node.get('available_at'),
            'outdated_sources': sorted(set(outdated)), 'superseded_by': [],
            'conflicts': [], 'dependencies': [], 'review_causes': [],
        }

    dependents = defaultdict(set)
    for row in db.execute('SELECT * FROM edges ORDER BY id'):
        a, b = row['source'], row['target']
        if a not in chains or b not in chains or (version is not None and row['created_version'] > version):
            continue
        e = json.loads(row['payload'])
        if not known(e.get('available_at')):
            continue
        kind = e['relation_type']
        if kind == 'UPDATES':
            chains[b]['superseded_by'].append(a)
        elif kind == 'CONTRADICTS':
            chains[a]['conflicts'].append(b); chains[b]['conflicts'].append(a)
        elif kind == 'DEPENDS_ON' or (kind == 'SUPPORTS' and nodes[b]['kind'] == 'Thesis'):
            dependent, premise = (a, b) if kind == 'DEPENDS_ON' else (b, a)
            dependents[premise].add(dependent)
            chains[dependent]['dependencies'].append(premise)
    for c in chains.values():
        if c['superseded_by']:
            c['status'] = 'superseded'
        elif c['conflicts'] and c['status'] == 'current':
            c['status'] = 'disputed'
    queue = deque(key for key, c in chains.items() if c['status'] != 'current')
    visited = set(queue)
    while queue:
        changed = queue.popleft()
        for ident in sorted(dependents[changed]):
            c = chains[ident]
            c['review_causes'].append(changed)
            if c['status'] == 'current':
                c['status'] = 'needs_review'
            if ident not in visited:
                visited.add(ident); queue.append(ident)
    for c in chains.values():
        c['debate_use'] = (
            'historical_only' if c['status'] in ('superseded', 'needs_review') or c['review_causes'] else
            'unresolved' if c['citation_status'] != 'verified' else
            'source_only' if c['support'] in ('insufficient', 'unassessed') else
            'contested_argument' if c['status'] == 'disputed' else
            'conditional_argument' if c['claim_type'] in ('inference', 'hypothesis') else 'attributed_report')
    return chains
