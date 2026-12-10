#!/usr/bin/env python3
"""Project Graphify entry point: include authored dist sources and check both tiers."""
from __future__ import annotations

import hashlib
import json
import os
from pathlib import Path
import re
import shutil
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
            for directory in ('dist', 'docs/guide') for p in (root / directory).glob('*.css')}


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
    return {'status': 'fresh' if fresh else 'stale', 'files': detection['total_files'],
            'pending': pending, 'graph': 'graphify-out/graph.json'}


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
    if command not in ('query', 'path', 'explain', 'update', 'export', 'benchmark'):
        raise SystemExit('Usage: project_graph.py status|scan|query|path|explain|update|export|benchmark')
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
    if command == 'update':
        args = ['update', str(ROOT)]
        # A cloned checkout must not inherit another machine's scan root.
        (OUT / '.graphify_root').write_text(str(ROOT))
    sys.argv = ['graphify', *args]
    from graphify.__main__ import main as graphify_main
    graphify_main()
    if command == 'update':
        print('AST update only: check status; changed document semantics still require host-agent extraction.')


if __name__ == '__main__':
    main()
