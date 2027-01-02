#!/usr/bin/env python3
"""Zijn de bestanden hier gelijk aan die op de site? Per map een korte som, om twee computers naast elkaar te leggen (notities/windows.md).

    python3 tools/windows_vergelijk.py offline-assets.json [https://.../offline-assets.json]
"""
import hashlib
import json
import sys
import urllib.request


def lees(p):
    if p.startswith('https://'):
        with urllib.request.urlopen(urllib.request.Request(p, headers={'User-Agent': 'site-bouwen'}), timeout=60) as r:
            d = json.load(r)
    else:
        with open(p, encoding='utf-8') as f:
            d = json.load(f)
    return dict(zip(d['assets'], d['hashes']))


def sommen(l):
    per = {}
    for p in sorted(l):
        per.setdefault('/'.join(p.split('/')[:2]) if p.startswith(('snij/', 'klein/')) else p.split('/')[0], []).append(p + l[p])
    return {m: (len(v), hashlib.sha1('\n'.join(v).encode()).hexdigest()[:8]) for m, v in per.items()}


lijsten = [lees(p) for p in sys.argv[1:]]
for l in lijsten:
    print(len(l), ' '.join('%s:%d:%s' % (m, *s) for m, s in sommen(l).items()))
if len(lijsten) == 2:
    a, b = lijsten
    anders = [p for p in a if b.get(p) != a[p]]
    print('anders of weg op de site: %d van %d' % (len(anders), len(a)), anders[:8])
