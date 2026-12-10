"""Derived spec view and atomic, bounded handoff records for the shared graph."""
from __future__ import annotations

from collections import defaultdict
from contextlib import contextmanager
from datetime import datetime, timezone
import fcntl
import hashlib
import json
import os
from pathlib import Path, PurePosixPath
import subprocess
import tempfile


def read_json(path, default=None):
    return json.loads(path.read_text()) if path.exists() else default


def atomic_write(path, text):
    path.parent.mkdir(parents=True, exist_ok=True)
    fd, name = tempfile.mkstemp(dir=path.parent, prefix='.' + path.name)
    try:
        with os.fdopen(fd, 'w') as stream:
            stream.write(text)
            stream.flush()
            os.fsync(stream.fileno())
        os.replace(name, path)
    finally:
        Path(name).unlink(missing_ok=True)


def write_json(path, value):
    atomic_write(path, json.dumps(value, ensure_ascii=False, indent=2) + '\n')


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest() if path.exists() else None


@contextmanager
def maintenance_lock(out):
    out.mkdir(parents=True, exist_ok=True)
    with (out / '.maintenance.lock').open('a') as lock:
        try:
            fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except BlockingIOError:
            raise RuntimeError('Another graph maintenance command is running.') from None
        yield


def git_context(root):
    def git(*args):
        result = subprocess.run(['git', '-C', str(root), *args], capture_output=True, text=True)
        return result.stdout.strip() if result.returncode == 0 else None
    return {'branch': git('branch', '--show-current'), 'head': git('rev-parse', 'HEAD')}


def checkpoint(root, out, observation, action, phase='complete', notes=None, error=None):
    """Persist observations, never certify source hashes or invent task outcomes."""
    path = out / 'maintenance.json'
    old = read_json(path, {})
    previous = old.get('latest', {})
    state = {'schema_version': 1, 'provider': 'graphify',
             'entrypoint': 'python scripts/project_graph.py',
             'routes': {'direction': 'spec/PROJECT_MAP.md', 'current': 'spec/CURRENT_STATE.md',
                        'history': 'spec/CHANGELOG.md', 'contract': 'spec/references/project-graph.md',
                        'graph': 'graphify-out/graph.json', 'view': 'graphify-out/spec-graph.html'},
             'notes': old.get('notes', {}), 'history': old.get('history', []),
             'views': old.get('views', {})}
    if notes:
        state['notes'] = {**state['notes'], **notes}
    entry = {'at': datetime.now(timezone.utc).isoformat(), 'action': action, 'phase': phase,
             'git': git_context(root), 'observation': observation,
             'graph_sha256': digest(out / 'graph.json')}
    if notes:
        entry['notes'] = notes
    if error:
        entry['error'] = str(error)[:1000]
    if previous.get('phase') == 'running':
        entry['previous_incomplete'] = {'action': previous['action'], 'at': previous['at']}
    state['latest'] = entry
    state['history'] = (state['history'] + [entry])[-20:]
    write_json(path, state)
    return state


def safe_source(value):
    """Only repository-relative source links, never file/remote/script URLs."""
    value = str(value or '').replace('\\', '/')
    path = PurePosixPath(value)
    if not value or path.is_absolute() or '..' in path.parts or ':' in value:
        return ''
    return path.as_posix()


def category(node):
    source = safe_source(node.get('source_file'))
    if not source:
        return None
    if source.startswith('tests/') or PurePosixPath(source).name.startswith('test_'):
        return 'test'
    if node.get('file_type') == 'code':
        return 'code'
    # A reading aid, not a claim that every concept is an approved requirement.
    if node.get('file_type') in ('concept', 'rationale'):
        return 'requirement'
    return 'spec'


def projection(graph):
    """Group original nodes by lane/file; every displayed edge retains original IDs."""
    groups, members, node_group = {}, {}, {}
    for node in graph['nodes']:
        lane = category(node)
        if lane is None:
            continue
        source = safe_source(node['source_file'])
        key = lane + ':' + source
        groups.setdefault(key, {'id': key, 'lane': lane, 'source': source, 'members': []})
        member = {k: node.get(k) for k in ('id', 'label', 'source_location', 'file_type')}
        groups[key]['members'].append(member)
        members[node['id']] = member
        node_group[node['id']] = key
    edges, skipped = [], 0
    for index, edge in enumerate(graph.get('links', graph.get('edges', []))):
        a, b = node_group.get(edge['source']), node_group.get(edge['target'])
        if not a or not b:
            skipped += 1
            continue
        evidence = {k: edge.get(k) for k in ('source', 'target', 'relation', 'confidence',
                                           'confidence_score', 'source_file', 'source_location')}
        edges.append({'id': index, 'a': a, 'b': b, **evidence})
    return {'groups': list(groups.values()), 'edges': edges, 'skipped_edges': skipped,
            'original_nodes': len(graph['nodes']), 'original_edges': len(graph.get('links', graph.get('edges', [])))}


def render_spec(out, state, target=None):
    graph_path = out / 'graph.json'
    payload = {**projection(read_json(graph_path)), 'maintenance': state,
               'graph_sha256': digest(graph_path)}
    assets = Path(__file__).parent / 'graph_view'
    html = (assets / 'template.html').read_text()
    # JSON must not close its inert script element; labels are rendered with textContent.
    data = json.dumps(payload, ensure_ascii=False).replace('<', '\\u003c').replace('>', '\\u003e').replace('&', '\\u0026')
    html = html.replace('/*VIEW_CSS*/', (assets / 'view.css').read_text())
    html = html.replace('/*VIEW_JS*/', (assets / 'view.js').read_text())
    html = html.replace('/*GRAPH_DATA*/', data)
    atomic_write(target or out / 'spec-graph.html', html)


def export_views(root, out, observation, action='views', notes=None):
    """Both views derive from the same graph; freshness is recorded, not assumed."""
    from graphify.build import build_from_json
    from graphify.export import to_html
    graph = read_json(out / 'graph.json')
    if graph is None:
        raise ValueError('Build graph.json before exporting views.')
    state = checkpoint(root, out, observation, action, 'running', notes)
    try:
        G = build_from_json({'nodes': graph['nodes'], 'edges': graph.get('links', graph.get('edges', []))}, root=str(root))
        communities = defaultdict(list)
        labels = {}
        for node in graph['nodes']:
            cid = int(node.get('community', 0))
            communities[cid].append(node['id'])
            labels[cid] = node.get('community_name', str(cid))
        temporary = out / '.graph-view.html'
        if not to_html(G, dict(communities), str(temporary), community_labels=labels, node_limit=5000):
            raise RuntimeError('Graph HTML export declined; previous views retained.')
        phase = 'complete' if observation['status'] == 'fresh' else 'pending'
        state['latest']['phase'] = phase
        state['latest'].pop('previous_incomplete', None)
        state['views'] = {'graph_sha256': digest(out / 'graph.json'),
                          'source_status': observation['status'], 'at': state['latest']['at']}
        state['latest']['observation'] = {**observation, 'views': {'status': 'fresh', 'graph_match': True, 'changed': []}}
        spec_temporary = out / '.spec-view.html'
        render_spec(out, state, spec_temporary)
        os.replace(temporary, out / 'graph.html')
        os.replace(spec_temporary, out / 'spec-graph.html')
        state['views']['files'] = {name: digest(out / name) for name in ('graph.html', 'spec-graph.html')}
        state['history'] = (state['history'][:-1] + [state['latest']])[-20:]
        write_json(out / 'maintenance.json', state)
        return state
    except Exception as exc:
        checkpoint(root, out, observation, action, 'failed', notes, exc)
        raise
