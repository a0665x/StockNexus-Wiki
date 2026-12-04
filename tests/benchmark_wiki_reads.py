"""Compare saved-knowledge reads on ONE SQLite backup. Never mutate the source.

Optional --baseline-ref compares against Git source; no model or network calls.
Only counts/timing/hashes are reported, never evidence text or credentials.
"""
import argparse
import json
from pathlib import Path
import sqlite3
import subprocess
import tempfile
import time
import types
from unittest.mock import patch

from news_atlas.wiki import classifier, view_sync
from news_atlas.wiki.store import WikiStore, digest, encode


def historical_module(path, ref):
    source=subprocess.check_output(['git','show',ref+':'+path],text=True)
    module=types.ModuleType('news_atlas.wiki._benchmark_baseline')
    module.__package__='news_atlas.wiki'
    exec(compile(source,path,'exec'),module.__dict__)
    return module


def measure(store, views_type, enrich):
    views=views_type()
    with patch.object(classifier,'enrich',enrich):
        started=time.perf_counter();first=views.read(store,{})
        cold_ms=round((time.perf_counter()-started)*1000,2)
        # Mirror a running worker's heartbeat without publishing any knowledge.
        with store.connection() as db:
            db.execute("UPDATE jobs SET updated_at=updated_at||' ' WHERE id=(SELECT id FROM jobs LIMIT 1)")
        started=time.perf_counter();repeat=views.read(store,{'since':[first['token']]})
        repeat_ms=round((time.perf_counter()-started)*1000,2)
    return {'cold_ms':cold_ms,'heartbeat_revisit_ms':repeat_ms,'revisit_kind':repeat['kind'],
            'nodes':len(first['graph']['nodes']),'graph_bytes':len(encode(first['graph']).encode()),
            'content_hash':digest(first['graph'])}


def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('source',type=Path);parser.add_argument('--instrument',required=True)
    parser.add_argument('--baseline-ref');parser.add_argument('--output',type=Path)
    args=parser.parse_args();result={'instrument':args.instrument,'boundary':'read-only source; all writes on a temporary SQLite backup'}
    with tempfile.TemporaryDirectory(prefix='wiki-read-benchmark-') as folder:
        copy=Path(folder)/'wiki.sqlite3'
        source=sqlite3.connect(args.source.resolve().as_uri()+'?mode=ro',uri=True)
        dest=sqlite3.connect(copy)
        try:source.backup(dest)
        finally:source.close();dest.close()
        store=WikiStore(folder,args.instrument,folder=folder)
        if args.baseline_ref:
            old_views=historical_module('news_atlas/wiki/view_sync.py',args.baseline_ref)
            old_classifier=historical_module('news_atlas/wiki/classifier.py',args.baseline_ref)
            result['baseline_ref']=args.baseline_ref
            result['before']=measure(store,old_views.GraphViews,old_classifier.enrich)
        result['after']=measure(store,view_sync.GraphViews,classifier.enrich)
        if 'before' in result:
            result['identical_knowledge']=result['before']['content_hash']==result['after']['content_hash']
            assert result['identical_knowledge'],result
    text=json.dumps(result,indent=2)+'\n';print(text)
    if args.output:args.output.write_text(text)


if __name__=='__main__':main()
