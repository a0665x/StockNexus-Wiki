"""Stock-local projection over immutable LLM suggestions and explicit reviews.

Stable names are allocated in publication order. A later alias can reuse one
concept, but never joins two existing IDs. No background writes on reads.
"""
import json
import unicodedata
from .store import digest
from .research import instant

REVIEW = 'concept-review-v1'


def key(name):
    return ''.join(unicodedata.normalize('NFKC', name).casefold().split())


def stock_scope(db):
    row = db.execute("SELECT value FROM metadata WHERE key='instrument'").fetchone()
    return json.loads(row[0]) if row else ''


def with_hints(db, tax):
    """Bound work even on large archives. Hints are names, never evidence or IDs."""
    if stock_scope(db).startswith(('PROJECT:', 'RESEARCH:')):
        return tax
    hints = {}
    for row in db.execute("""SELECT payload FROM research_objects WHERE kind='candidate_term'
                          AND owner='' ORDER BY created_at DESC LIMIT 96"""):
        c = json.loads(row[0])
        if not c.get('opinion_revision') or not c.get('label'):
            continue
        name = c['label']
        if len(name) <= 64:
            hints.setdefault((c['facet'], key(name)), dict(facet=c['facet'], label=name))
        if len(hints) == 24:
            break
    return {**tax, 'concept_hints': list(hints.values())} if hints else tax


def projection(db, tax, known, cutoff=None):
    """Return the graph vocabulary, augmented assignments and assessed revisions."""
    stock = stock_scope(db)
    if not stock or stock.startswith(('PROJECT:', 'RESEARCH:')):
        return tax, known, {}
    by_name, terms, assessed = {}, {}, {}
    # Reserve canonical names as they were at classification time. An alias added
    # today cannot silently shadow an already published dynamic ID.
    reserved = {}
    for row in db.execute("SELECT payload FROM research_objects WHERE kind='taxonomy' AND owner=''"):
        original = json.loads(row[0])
        reserved[original['revision_id']] = {(t['facet'], key(name)) for t in original['terms']
                                              for name in [t['label'], *t['aliases']]}
    records = {}
    for opinion, record in known.items():
        if not record.get('candidate_terms'):
            continue
        for c in record['candidate_terms']:
            facet, name = c['facet'], c['label'].strip()
            if not name:
                continue
            names = [name, *c.get('aliases', [])]
            english = c.get('label_en', '').strip()
            if english:
                names.append(english)
            keys = [(facet, key(n)) for n in names if key(n)]
            blocked = reserved.get(record['taxonomy_revision'], set())
            if not keys or (keys[0] in blocked and keys[0] not in by_name):
                continue
            matches = {by_name[k] for k in keys if by_name.get(k)}
            ident = by_name.get(keys[0])
            if not ident and len(matches) == 1:
                ident = next(iter(matches))
            if not ident:
                ident = 'concept.' + digest([stock, *keys[0]])[:24]
                terms[ident] = dict(id=ident, facet=facet, label=name, definition=c['definition'],
                                    aliases=[], status='active', dynamic=True)
                assessed[ident] = set()
            term = terms[ident]
            for alias in names:
                k = (facet, key(alias))
                if not k[1] or (k in blocked and k not in by_name) or by_name.setdefault(k, ident) != ident:
                    continue
                if alias != term['label'] and alias not in term['aliases']:
                    term['aliases'].append(alias)
                if alias == english:
                    term.setdefault('translations', {'en': {'label': english}})
            if opinion in assessed[ident]:
                continue
            assessed[ident].add(opinion)
            records.setdefault(opinion, []).append(dict(
                opinion_revision=opinion, taxonomy_revision=record['taxonomy_revision'],
                term_id=ident, claim_ids=[opinion+':claim'], rationale=c['definition'],
                confidence_band='unspecified', classifier_version='llm-concept-v1'))
    if not terms:
        return tax, known, {}
    for row in db.execute("""SELECT payload FROM research_objects WHERE kind='classification'
            AND owner='' AND json_extract(payload,'$.classifier_version')=? ORDER BY created_at,id""", (REVIEW,)):
        review = json.loads(row[0])
        ident, opinion = review['concept_id'], review['opinion_revision']
        if any(a.get('term_id') != ident or a.get('opinion_revision') != opinion
               for a in review['assignments']):
            continue
        if ident not in terms or opinion in assessed[ident]:
            continue
        if cutoff and instant(review['available_at']) > cutoff:
            continue
        assessed[ident].add(opinion)
        if review['assignments']:
            records.setdefault(opinion, []).extend(review['assignments'])
    extended = dict(known)
    for opinion, extra in records.items():
        old = known.get(opinion, {})
        extended[opinion] = {**old, 'status':'classified', 'assignments':[*old.get('assignments', []), *extra]}
    return {**tax, 'terms':[*tax['terms'], *terms.values()]}, extended, assessed
