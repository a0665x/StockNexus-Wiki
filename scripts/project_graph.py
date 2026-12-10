#!/usr/bin/env python3
"""Project Graphify entry point: include authored dist sources and check both tiers."""
from __future__ import annotations

import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'graphify-out'


def changed_sources(root, files, manifest):
    """Compare bytes, never timestamps; AST freshness cannot certify document semantics."""
    pending = {'code': [], 'semantic': [], 'removed': []}
    present = set()
    for kind, paths in files.items():
        for filename in paths:
            path = Path(filename)
            relative = path.relative_to(root).as_posix()
            present.add(relative)
            tier = 'code' if kind == 'code' else 'semantic'
            field = 'ast_hash' if tier == 'code' else 'semantic_hash'
            recorded = manifest.get(relative, {})
            digest = hashlib.md5(path.read_bytes()).hexdigest()
            if not isinstance(recorded, dict) or recorded.get(field) != digest:
                pending[tier].append(relative)
    pending['removed'] = sorted(set(manifest) - present)
    return pending


def scan():
    import graphify.detect as detection
    # graphifyy 0.9.110 hard-excludes dist before reading .graphifyignore.
    # This repository keeps authored frontend source there; vendor stays excluded.
    detection._SKIP_DIRS.discard('dist')
    return detection.detect(ROOT, google_workspace=False)


def display_hashes(root):
    """CSS is not parsed by Graphify; track its bytes as a layout review dependency."""
    return {p.relative_to(root).as_posix(): hashlib.sha256(p.read_bytes()).hexdigest()
            for directory in ('dist', 'docs/guide', 'scripts/graph_view') for p in (root / directory).glob('*.css')}


def status():
    manifest_path = OUT / 'manifest.json'
    manifest = json.loads(manifest_path.read_text()) if manifest_path.exists() else {}
    detection = scan()
    pending = changed_sources(ROOT, detection['files'], manifest)
    info_path = OUT / 'build-info.json'
    info = json.loads(info_path.read_text()) if info_path.exists() else {}
    old = info.get('display_source_sha256', {})
    current = display_hashes(ROOT)
    pending['display_review'] = sorted(k for k in set(old) | set(current) if old.get(k) != current.get(k))
    fresh = (OUT / 'graph.json').exists() and not any(pending.values())
    state_path = OUT / 'maintenance.json'
    state = json.loads(state_path.read_text()) if state_path.exists() else {}
    recorded_views = state.get('views', {})
    changed_views = []
    for name in ('graph.html', 'spec-graph.html'):
        path = OUT / name
        if not path.exists() or hashlib.sha256(path.read_bytes()).hexdigest() != recorded_views.get('files', {}).get(name):
            changed_views.append(name)
    graph_path = OUT / 'graph.json'
    graph_match = graph_path.exists() and hashlib.sha256(graph_path.read_bytes()).hexdigest() == recorded_views.get('graph_sha256')
    return {'status': 'fresh' if fresh else 'stale', 'files': detection['total_files'],
            'pending': pending, 'graph': 'graphify-out/graph.json',
            'views': {'status': 'fresh' if graph_match and not changed_views else 'stale',
                      'graph_match': graph_match, 'changed': changed_views}}


def ensure_interpreter():
    try:
        import graphify  # noqa: F401
    except ImportError:
        executable = shutil.which('graphify')
        if executable:
            shebang = Path(executable).read_text().splitlines()[0]
            candidate = shebang.removeprefix('#!').strip()
            if re.fullmatch(r'/[\w/\-.@]+', candidate) and Path(candidate).is_file():
                os.execv(candidate, [candidate, str(Path(__file__).resolve()), *sys.argv[1:]])
        raise SystemExit('Graphify is unavailable. Use the existing tool environment, or install graphifyy separately from the app.')


def main():
    ensure_interpreter()
    os.chdir(ROOT)
    os.environ['PYTHONHASHSEED'] = '0'
    command = sys.argv[1] if len(sys.argv) > 1 else 'status'
    if command == 'scan':
        print(json.dumps(scan(), ensure_ascii=False))
        return
    if command == 'status':
        result = status()
        print(json.dumps(result, ensure_ascii=False, indent=2))
        raise SystemExit(0 if result['status'] == 'fresh' else 2)
    if command in ('resume', 'checkpoint', 'views', 'finalize', 'update') or sys.argv[1:3] == ['export', 'html']:
        maintain(command)
        return
    if command not in ('query', 'path', 'explain', 'export', 'benchmark'):
        raise SystemExit('Usage: project_graph.py status|resume|checkpoint|scan|query|path|explain|update|views|finalize|export|benchmark')
    if command in ('query', 'path', 'explain'):
        result = status()
        if result['status'] != 'fresh':
            print(json.dumps(result, ensure_ascii=False, indent=2))
            raise SystemExit('Refresh changed code and document semantics before using graph evidence.')
    else:
        scan()  # apply the dist exception before Graphify rescans
    args = sys.argv[1:]
    if command == 'query' and '--budget' not in args:
        args += ['--budget', '1200']
    sys.argv = ['graphify', *args]
    from graphify.__main__ import main as graphify_main
    graphify_main()


def maintain(command):
    """One maintenance boundary: persist work state, update AST, and derive both views."""
    import argparse
    try:
        from .spec_graph import checkpoint, export_views, maintenance_lock, read_json, write_json
    except ImportError:
        from spec_graph import checkpoint, export_views, maintenance_lock, read_json, write_json
    parser = argparse.ArgumentParser()
    for field in ('summary', 'next', 'validation'):
        parser.add_argument('--' + field)
    parser.add_argument('--read-only', action='store_true')
    parser.add_argument('--review-display', action='store_true')
    args = parser.parse_args(sys.argv[3:] if command == 'export' else sys.argv[2:])
    notes = {k: getattr(args, k) for k in ('summary', 'next', 'validation') if getattr(args, k) is not None}
    if args.read_only:
        if command != 'resume':
            parser.error('--read-only is only supported by resume')
        saved = read_json(OUT / 'maintenance.json', {})
        print(json.dumps({'current': status(), 'saved': saved.get('latest'), 'notes': saved.get('notes')}, ensure_ascii=False, indent=2))
        return
    with maintenance_lock(OUT):
        if args.review_display:
            if command != 'finalize' or not args.validation:
                parser.error('Use finalize --review-display --validation with the actual layout check result')
            info = read_json(OUT / 'build-info.json', {})
            info['display_source_sha256'] = display_hashes(ROOT)
            info['display_review'] = args.validation
            write_json(OUT / 'build-info.json', info)
        observed = status()
        if command in ('resume', 'checkpoint'):
            saved = read_json(OUT / 'maintenance.json', {})
            state = checkpoint(ROOT, OUT, observed, command,
                               'complete' if observed['status'] == 'fresh' else 'pending', notes)
            print(json.dumps({'current': observed, 'previous': saved.get('latest'),
                              'notes': state['notes'], 'routes': state['routes']}, ensure_ascii=False, indent=2))
            return
        if command == 'update':
            checkpoint(ROOT, OUT, observed, command, 'running', notes)
            # Child lifetime isolates Graphify's sys.exit/re-exec from the save boundary.
            code = "import sys; import graphify.detect as d; d._SKIP_DIRS.discard('dist'); from graphify.__main__ import main; sys.argv=['graphify','update',sys.argv[1]]; main()"
            (OUT / '.graphify_root').write_text(str(ROOT))
            result = subprocess.run([sys.executable, '-c', code, str(ROOT)], cwd=ROOT)
            observed = status()
            if result.returncode:
                checkpoint(ROOT, OUT, observed, command, 'failed', notes, 'AST update exit ' + str(result.returncode))
                raise SystemExit(result.returncode)
        if command == 'finalize' and observed['status'] != 'fresh':
            checkpoint(ROOT, OUT, observed, command, 'pending', notes)
            raise SystemExit('Cannot finalize: refresh pending code / document semantics / display review first.')
        state = export_views(ROOT, OUT, observed, command, notes)
        print(json.dumps({'status': state['latest']['observation'], 'views': state['views'], 'saved': 'graphify-out/maintenance.json'}, ensure_ascii=False, indent=2))


if __name__ == '__main__':
    main()
