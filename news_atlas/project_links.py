"""Bounded, order-independent candidates; similarity never publishes an edge."""
from collections import defaultdict, Counter
import math
import re
import unicodedata

STOP=set('this that with from have were which their they will would there been about into more than also document section report'.split())


def terms(text):
    text=unicodedata.normalize('NFKC',text).casefold()
    result=set(re.findall(r'[a-z][a-z0-9_-]{1,}',text))-STOP
    for run in re.findall(r'[\u3400-\u9fff]+',text):
        result.update(run[i:i+2] for i in range(len(run)-1))
    return result


def candidates(nodes, cross_limit=6, budget=1000):
    lookup={n['id']:n for n in nodes};index=defaultdict(set);features={}
    for node in nodes:
        values=Counter({t:1 for t in terms(node['text'])})
        for t in terms(' '.join([node['title'],*node.get('topics',[]),*node.get('aliases',[])])):values[t]+=3
        features[node['id']]=values
        for term in values:index[term].add(node['id'])
    rankings=[]
    for ident,node in sorted(lookup.items()):
        scores=Counter();matches=Counter()
        for term,weight in features[ident].items():
            hits=index[term]
            for other in hits:
                if other==ident:continue
                scores[other]+=min(weight,features[other][term])*(1+math.log((1+len(nodes))/(1+len(hits))))
                matches[other]+=1
        ordered=[other for other in sorted(scores,key=lambda other:(-scores[other],other)) if matches[other]>=2]
        inside=[other for other in ordered if lookup[other].get('file')==node.get('file')][:2]
        by_file=defaultdict(list)
        for other in ordered:
            if lookup[other].get('file')!=node.get('file'):by_file[lookup[other].get('file')].append(other)
        # Interleave documents before taking a second candidate from one file.
        outside=[]
        while by_file and len(outside)<cross_limit:
            for file in sorted(by_file,key=lambda file:(-scores[by_file[file][0]],str(file))):
                outside.append(by_file[file].pop(0))
                if not by_file[file]:del by_file[file]
                if len(outside)>=cross_limit:break
        rankings.append([tuple(sorted((ident,other))) for other in outside+inside])
    pairs=[];seen=set();maximum=max((len(r) for r in rankings),default=0)
    for offset in range(maximum):
        for row in rankings:
            if offset>=len(row) or row[offset] in seen:continue
            seen.add(row[offset]);pairs.append(row[offset])
    return pairs[:budget],len(pairs)>budget
