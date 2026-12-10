"""Provider metadata for display only; never a relation or Wiki evidence input."""
import hashlib
import json
import re
import unicodedata

MAX_TAGS=192

def key(label,domain=''):
    value=[domain,unicodedata.normalize('NFKC',label).casefold()]
    return 'tag-'+hashlib.sha256(json.dumps(value,ensure_ascii=False).encode()).hexdigest()[:24]

def parse(values,provider,field):
    if not isinstance(values,list):return []
    tags=[]
    for value in values[:64]:
        label,domain=value if isinstance(value,tuple) and len(value)==2 else (value,'')
        if not isinstance(label,str) or not isinstance(domain,str):continue
        label=re.sub(r'\s+',' ',label).strip();domain=domain.strip()
        if not label or len(label)>256 or len(domain)>512:continue
        tag={'id':key(label,domain),'label':label,'provider':provider,'field':field}
        if domain:tag['domain']=domain
        tags.append(tag)
    return merge(tags)

def merge(*groups):
    out={}
    for tags in groups:
        for tag in tags:
            identity=(tag['id'],tag['provider'],tag['field'],tag.get('domain',''))
            if identity not in out:out[identity]=dict(tag)
    return list(out.values())[:MAX_TAGS]

def validate(tags):
    if not isinstance(tags,list) or len(tags)>MAX_TAGS:raise ValueError('Invalid source tags')
    for t in tags:
        if not isinstance(t,dict) or set(t)-{'id','label','provider','field','domain'}:raise ValueError('Invalid source tag')
        if t.get('provider') not in ('google','yahoo','massive') or t.get('field')!=('keywords' if t.get('provider')=='massive' else 'category'):raise ValueError('Invalid source tag provenance')
        parsed=parse([(t.get('label'),t.get('domain',''))],t['provider'],t['field'])
        if not parsed or parsed[0]!=t:raise ValueError('Invalid source tag identity')
    return merge(tags)

def without_tags(rows):
    return [{k:v for k,v in row.items() if k!='source_tags'} for row in rows]

def overlay(graph,rows):
    """Attach current metadata after a cached calculation; never mutate the cache."""
    all_tags={};own={}
    for row in rows:
        if 'source_tags' not in row:continue
        ident=row['id'];provider=row['source']['provider']
        all_tags[ident]=merge(all_tags.get(ident,[]),row['source_tags'])
        own[(provider,ident)]=merge(own.get((provider,ident),[]),row['source_tags'])
    def attach(row,tags,ident):
        out={k:v for k,v in row.items() if k!='source_tags'}
        if ident in tags:out['source_tags']=tags[ident]
        return out
    return {**graph,'articles':[attach(r,all_tags,r['id']) for r in graph.get('articles',[])],
            'source_graphs':{p:{**g,'articles':[attach(r,own,(p,r['id'])) for r in g['articles']]} for p,g in graph.get('source_graphs',{}).items()}}
