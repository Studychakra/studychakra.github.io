#!/usr/bin/env python3
"""Makes the topic-wise current affairs tests in the Mechanical Engineering section.

    python3 tools/current-affairs/build.py            writes the tests, the catalog entries and the sitemap
    python3 tools/current-affairs/build.py --check    only checks

One '## topic' of a .txt file becomes one test. The format of the files is explained in tools/rrb-je/build.py (read_text).
For a new half-year add new .txt files and a new line in PERIODS. After it: node tools/rrb-je/check.mjs
"""
import json
import random
import sys
import time
from collections import Counter
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / 'rrb-je'))
import build as rrb  # noqa: E402
rrb.HERE = HERE

GROUP = dict(id='current-affairs', name='Current affairs')
PERIODS = [dict(id='ca-2026-h2', name='July to December 2026', files=['2026-jul-dec-1.txt', '2026-jul-dec-2.txt', '2026-jul-dec-3.txt'], checked='2 January 2027')]
TOPICS = {                                    # name in the .txt file -> end of the id, what the test is about
    'Sports and Khelo India': ('sports', 'Khelo India Youth Games, Asian Games, Commonwealth Games, hockey, chess, cricket and awards'),
    'Defence': ('defence', 'joint exercises with partner countries, new ships, missiles and the days of the forces'),
    'Appointments': ('appointments', 'new heads of Indian and world bodies, with the work and the seat of each body'),
    'Important days': ('days', 'days from July to December with their themes of 2026 and the history behind them'),
    'Space, science and technology': ('science', 'ISRO and private rockets, the hydrogen train, chips, vaccines and the science Nobel Prizes'),
    'New from the IITs': ('iit', 'inventions and research of IIT Kharagpur, Madras, Kanpur, Bombay and Guwahati, with the science behind them'),
    'Summits and agreements': ('summits', 'BRICS, SCO, G20, COP31, APEC, ASEAN, the Commonwealth and the India–EU trade agreement'),
    'Awards, books and culture': ('awards', 'Nobel, Booker, Magsaysay and film awards, new books and Sarnath'),
    'Economy, schemes and laws': ('economy', 'repo rate, new schemes of the Cabinet and the laws passed by Parliament'),
    'Reports, environment and places': ('reports', 'ranks of India in world reports, wetlands, cheetahs, clean cities and green power'),
}


def collect():
    """test id -> (period, topic, questions as the website stores them)"""
    out = {}
    for p in PERIODS:
        by = {}
        for f in p['files']:
            for q in rrb.read_text(f):
                by.setdefault(q['c'], []).append(q)
        assert set(by) == set(TOPICS), set(by) ^ set(TOPICS)
        for topic, (end, _) in TOPICS.items():
            name, l = f"{p['id']}-{end}", by[topic][:]
            rng = random.Random(f'order {name}')
            rng.shuffle(l)
            out[name] = p, topic, [dict(q=q['q'], o=o, a=a, x=q['x'], t=topic, k=q['k']) for q, (o, a) in zip(l, rrb.place(l, rng))]
    return out


def save(tests):
    cat_file, changed = rrb.ROOT / 'content/catalog.json', 0
    cat = json.loads(cat_file.read_text('utf-8'))
    before = rrb.pack(cat)
    for name, (_, _, l) in tests.items():
        f = rrb.ROOT / f'content/tests/{name}.json'
        text = rrb.pack({'questions': [dict(id=f'q{i}', q=q['q'], o=q['o'], a=q['a'], x=q['x'], t=q['t']) for i, q in enumerate(l, 1)]})
        if not f.exists() or f.read_text('utf-8') != text:
            f.write_text(text, 'utf-8')
            changed += 1
    sec = next(s for s in cat['sections'] if s['id'] == 'mechanical')
    others = [g for g in sec['groups'] if g['id'] != GROUP['id']]
    at = next(i for i, g in enumerate(others) if g['id'] == 'rrb-je-cbt1') + 1
    sec['groups'] = others[:at] + [{**GROUP, 'topics': list(TOPICS)}] + others[at:]
    old = {t['id']: t for t in cat['tests']}
    top = max(t.get('seq', 0) for t in cat['tests'] + cat['materials'] if t['id'] not in tests and t.get('seq', 0) < 1e9)
    for i, (name, (p, topic, l)) in enumerate(tests.items()):
        was = old.get(name, {})
        t = dict(lang='English', marks=1, daily=False, sample=False, origin='original',
                 originNote=f"written by this website. The facts were checked in news reports up to {p['checked']}. Posts, ranks and records change, so look at the latest news before your exam.",
                 section='mechanical', group=GROUP['id'], neg=1 / 3, negText='1/3', id=name, title=f"Current affairs {p['name']}: {topic}", topic=topic, type='chapter', secs=30, count=len(l),
                 desc=f"{len(l)} questions: {TOPICS[topic][1]}. Each answer also explains the background. Useful for RRB JE and other exams.",
                 file=f'content/tests/{name}.json', added=was.get('added', time.strftime('%Y-%m-%d')), seq=was.get('seq', top + len(tests) - i))
        if was:
            was.clear()
            was.update(t)
        else:
            cat['tests'].append(t)
    if changed or rrb.pack(cat) != before:
        cat['version'] = rrb.base36(int(time.time() * 1000))
        cat['updated'] = time.strftime('%Y-%m-%d')
        cat_file.write_text(rrb.pack(cat), 'utf-8')
    site = rrb.ROOT / 'sitemap.xml'
    lines = site.read_text('utf-8').split('\n')
    here = [i for i, l in enumerate(lines) if '/test.html?id=' in l]
    add = [l for l in (f'<url><loc>https://studychakra.github.io/test.html?id={n}</loc></url>' for n in tests) if l not in lines]
    if add:
        lines[here[-1] + 1:here[-1] + 1] = add
        site.write_text('\n'.join(lines), 'utf-8')
    print(f'{changed} test files written, {len(add)} lines added to the sitemap, catalog version {cat["version"]}')


if __name__ == '__main__':
    tests = collect()
    lists = {n: l for n, (_, _, l) in tests.items()}
    own = set(lists)
    # the check of the RRB JE tests, without comparing these tests with their own files
    glob = Path.glob
    Path.glob = lambda self, pat: (f for f in glob(self, pat) if f.stem not in own)
    bad, close = rrb.check(lists, [])
    Path.glob = glob
    rrb.report(lists)
    words = [len(q['q'].split()) for l in lists.values() for q in l]
    print(f'{sum(words) / len(words):.1f} words in a question')
    for c in sorted(close, key=lambda c: -c[0]):
        print('CLOSE', *c, sep=' | ')
    for b in bad:
        print('BAD', b)
    print(f'{len(lists)} tests, {len(words)} questions: {len(bad)} problems, {len(close)} close pairs, answers {dict(Counter(q["a"] for l in lists.values() for q in l))}')
    if bad:
        raise SystemExit(1)
    if '--check' not in sys.argv:
        save(tests)
