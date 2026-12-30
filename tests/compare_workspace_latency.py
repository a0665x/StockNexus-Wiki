"""Compare the two sets of profile directories in spec/references/workspace-latency.md."""
import json
from math import ceil
from pathlib import Path
from statistics import median
import sys


def read(path):
    return json.loads(path.read_text(encoding='utf-8'))


def quality(profile):
    geometry = ('nodes', 'links', 'triangles', 'pixelRatio', 'size')
    return {**{k: profile[k] for k in ('version', 'bars', 'categories')},
            **{k: profile['first'][k] for k in geometry}}


def p95(samples):
    return sorted(samples)[ceil(.95 * len(samples)) - 1]


def measures(profiles, switches):
    warm = [s for p in profiles for s in p['warm']]
    if len(warm) != 18 or len(switches) != 24:
        raise ValueError('Expected 3 runs of 6 returns and 24 four-mode switches')
    for key in ('frame', 'draw'):
        yield 'first.' + key, median(p['first'][key] for p in profiles)
    for key in ('fit', 'chart', 'drag'):
        yield key, median(p[key] for p in profiles)
    for key in ('frame', 'draw'):
        for mode in ('modeWiki', 'modeNetwork'):
            yield mode + '.' + key, median(s[key] for s in warm if s['id'] == mode)
        yield 'warm.' + key + '.p95', p95([s[key] for s in warm])
    for mode in ('modeNetwork', 'modeDocuments', 'modeWiki', 'modeArena'):
        yield 'four.' + mode, median(s['frame'] for s in switches if s['id'] == mode)
    yield 'four.frame', median(s['frame'] for s in switches)
    yield 'four.frame.p95', p95([s['frame'] for s in switches])


def compare(root):
    results = []
    expected = None
    for build in ('before', 'after'):
        profiles = [read(root / f'{build}-{n}' / 'latency.json') for n in range(1, 4)]
        for i, profile in enumerate(profiles, 1):
            current = quality(profile)
            if expected is None:
                expected = current
            if current != expected:
                raise ValueError(f'{build}-{i} cannot be compared: {current} != {expected}')
        switches = read(root / f'{build}-four' / 'samples.json')[5:]
        results.append(dict(measures(profiles, switches)))
    before, after = results
    print('Matched', expected)
    print(f'{"Metric (ms)":24} {"Before":>8} {"After":>8} {"Delta":>8}')
    for key, old in before.items():
        print(f'{key:24} {old:8g} {after[key]:8g} {after[key]-old:+8g}')


if __name__ == '__main__':
    compare(Path(sys.argv[1]))
