#!/usr/bin/env python3
"""Makes the current affairs tests by topic, and the Odisha GK questions that are added every week.

    python3 tools/current-affairs/build.py            writes the tests, the catalog entries and the sitemap
    python3 tools/current-affairs/build.py --check    only checks

How to add a week: README.md in this folder. One '## topic' of a .txt file belongs to one test. The format of the files is
explained in tools/rrb-je/build.py (read_text). After a build: node tools/rrb-je/check.mjs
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

LEAST, PART = 3, 30                           # a growing test appears when it has so many questions, and a new part starts after so many
WEEKLY = sorted(f'weekly/{f.name}' for f in (HERE / 'weekly').glob('*.txt'))      # the name is the day up to which the news was read

# What the topic names in the .txt files mean: name -> (end of the id, what the test is about)
INDIA = {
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
# The same for a period that is still running: it does not promise what will happen
RUNNING = {
    'Sports and Khelo India': 'tournaments, winners and records', 'Defence': 'exercises, ships, missiles and the days of the forces', 'Appointments': 'new heads of Indian and world bodies',
    'Important days': 'days of the year with their themes and the history behind them', 'Space, science and technology': 'rockets, satellites, chips and health', 'New from the IITs': 'inventions and research, with the science behind them',
    'Summits and agreements': 'meetings of countries, their hosts and results', 'Awards, books and culture': 'awards, new books and heritage', 'Economy, schemes and laws': 'the budget, repo rate, schemes and new laws',
    'Reports, environment and places': 'ranks of India, wetlands, wildlife and cities',
}
NEWS = {
    'Odisha news: government': ('government', 'decisions of the Cabinet, the civil services exam, panchayats, rivers shared with other states and visits of the President'),
    'Odisha news: schemes and economy': ('economy', 'new schemes, prices for farmers, power projects, railways and industry'),
    'Odisha news: science, environment and security': ('science', 'cyclones, Chilika, birds, turtles, health and the police'),
    'Odisha news: sports': ('sports', 'hockey, para sports, badminton, athletics and the events held in Odisha'),
    'Odisha news: art, culture and heritage': ('culture', 'Bali Yatra, Konark Festival, Dhanu Yatra and GI tags'),
    'Odisha news: awards, posts and people': ('people', 'new officers, state and national awards, writers and well-known people'),
}
GK = {
    'Odisha GK: history': ('history', 'Kalinga, the Gajapati kings, the freedom struggle and the making of the state'),
    'Odisha GK: land, rivers and climate': ('land', 'hills, rivers, dams, lakes, the coast and the weather'),
    'Odisha GK: forests and wildlife': ('wildlife', 'national parks, sanctuaries, wetlands and animals'),
    'Odisha GK: minerals, industry and farming': ('industry', 'coal, steel, aluminium, power stations, crops and GI tags'),
    'Odisha GK: government, districts and transport': ('government', 'the Assembly, leaders, districts, towns, roads, railways and ports'),
    'Odisha GK: tribes, festivals and famous people': ('people', 'tribes, fairs, festivals, poets, scientists and freedom fighters'),
    'Odisha GK: language, art and temples': ('culture', 'writers, newspapers, dances, crafts and temples'),
}
MECH, ODISHA = ('mechanical', 'current-affairs', 1 / 3, '1/3', 'Useful for RRB JE and other exams.'), ('odisha', 'odisha-ca', .25, '0.25', 'Useful for OPSC, OSSC, OSSSC and police exams.')
# One line makes one row of tests. 'files': a closed set, never changed again. 'weeks': every weekly file from the first to the last day; its questions
# go to the end of the tests, so the older questions keep their numbers and the saved answers of the students stay right.
# So never change the order of the questions in an older file, and never take one out: correct its text instead.
SETS = [
    dict(id='ca-2026-h2', topics=INDIA, at=MECH, title='Current affairs July to December 2026: {}', files=['2026-jul-dec-1.txt', '2026-jul-dec-2.txt', '2026-jul-dec-3.txt'], checked='2 January 2027'),
    dict(id='ca-2027-h1', topics=INDIA, about=RUNNING, at=MECH, title='Current affairs January to June 2027: {}', weeks=('2027-01-03', '2027-07-04')),
    dict(id='odisha-news-2027-h1', topics=NEWS, at=ODISHA, title='Odisha current affairs 2026–27: {}', weeks=('2027-01-01', '2027-07-04')),
    dict(id='odisha-gk-weekly', topics=GK, at=ODISHA, title='Odisha GK, new questions: {}', weeks=('2027-01-01', '9999')),
]

# ---------- the folder "Current affairs and Odisha GK" in the Odisha section ----------
world = lambda t: f'India and the world: {t[0].lower()}{t[1:]}'
MIXED = world('Mixed sets')
CHAPTERS = [*NEWS, *GK, *map(world, INDIA), MIXED]
GROUPS = {'mechanical': (dict(id='current-affairs', name='Current affairs', topics=list(INDIA)), 'rrb-je-cbt1'), 'odisha': (dict(id='odisha-ca', name='Current affairs and Odisha GK', topics=CHAPTERS), None)}   # the group, and after which one it stands
# Older tests keep their own place and are shown in this folder too
ids = lambda name, *n: [f'{name}-{i}' for i in n]
SHOWN = {
    'Odisha news: government': ids('odisha-ca-2026', 1),
    'Odisha news: schemes and economy': ids('odisha-ca-2026', 2, 3, 4),
    'Odisha news: science, environment and security': ids('odisha-ca-2026', 5),
    'Odisha news: sports': ids('odisha-ca-2026', 6),
    'Odisha news: art, culture and heritage': ids('odisha-ca-2026', 7),
    'Odisha news: awards, posts and people': ids('odisha-ca-2026', 8, 9, 10, 11),
    'Odisha GK: history': ids('odisha-static-gk', 1, 2) + ['sample-odisha-history-1'],
    'Odisha GK: land, rivers and climate': ids('odisha-static-gk', 3) + ids('odisha-geography', 1, 2, 3, 4) + ['sample-odisha-geography-1'],
    'Odisha GK: forests and wildlife': ids('odisha-geography', 5),
    'Odisha GK: minerals, industry and farming': ids('odisha-static-gk', 5) + ids('odisha-geography', 6, 7),
    'Odisha GK: government, districts and transport': ids('odisha-static-gk', 4) + ids('odisha-geography', 8),
    'Odisha GK: tribes, festivals and famous people': ids('odisha-static-gk', 7) + ids('odisha-geography', 9),
    'Odisha GK: language, art and temples': ids('odisha-static-gk', 6),
    world('Important days'): ['ca-2026-important-days'], world('Appointments'): ['ca-2026-appointments'], world('Awards, books and culture'): ['ca-2026-books-authors'],
    MIXED: ids('current-affairs-2026', 1, 2) + ids('chsl-national-ca', 1, 2, 3),
}
assert set(SHOWN) <= set(CHAPTERS), set(SHOWN) - set(CHAPTERS)


def say_day(f):
    return time.strftime('%d %B %Y', time.strptime(Path(f).stem, '%Y-%m-%d')).lstrip('0')


def files_of(s):
    return s.get('files') or [f for f in WEEKLY if s['weeks'][0] <= Path(f).stem <= s['weeks'][1]]


def collect():
    """test id -> (set, topic, number of the part, questions as the website stores them)"""
    out, used = {}, {}
    for s in SETS:
        by, files = {}, files_of(s)
        for f in files:
            for q in rrb.read_text(f):
                used.setdefault((f, q['c']), 0)
                if q['c'] in s['topics']:
                    used[f, q['c']] += 1
                    by.setdefault((q['c'], f), []).append(q)
        for topic, (end, _) in s['topics'].items():
            name, l = f"{s['id']}-{end}", []
            # a closed set is mixed as a whole, a growing one file by file
            for more, part in [('', [q for f in files for q in by.get((topic, f), [])])] if 'files' in s else [(f' {f}', by.get((topic, f), [])) for f in files]:
                rng = random.Random(f'order {name}{more}')
                rng.shuffle(part)
                l.extend(dict(q=q['q'], o=o, a=a, x=q['x'], t=topic, k=q['k']) for q, (o, a) in zip(part, rrb.place(part, rng)))
            for n, i in enumerate(range(0, len(l), PART) if 'weeks' in s else [0], 1):
                some = l[i:i + PART] if 'weeks' in s else l
                if 'weeks' in s and len(some) < LEAST:
                    print(f"{name}{f'-{n}' if n > 1 else ''}: only {len(some)} questions, not on the website yet")
                else:
                    out[name if n < 2 else f'{name}-{n}'] = s, topic, n, some
    lost = [k for k, n in used.items() if not n]
    assert not lost, f'topics that no set knows: {lost}'
    return out


def entry(name, s, topic, n, l):
    section, group, neg, neg_text, use = s['at']
    own = topic.split(': ')[-1]
    last = '' if 'files' in s else say_day(files_of(s)[-1])
    about = s.get('about', {}).get(topic) or s['topics'][topic][1]
    t = dict(lang='English', marks=1, daily=s['at'] is ODISHA, sample=False, origin='original',
             originNote=f"written by this website. The facts were checked in {'books and ' if topic in GK else ''}news reports up to {s.get('checked') or last}. Posts, ranks and records change, so look at the latest news before your exam.",
             section=section, group=group, neg=neg, negText=neg_text, id=name, title=s['title'].format(own) + (f', part {n}' if n > 1 else ''), topic=topic, type='chapter', secs=30, count=len(l),
             desc=f'{len(l)} questions: {about}. Each answer also explains the background. ' + (use if 'files' in s else f"{'' if topic in GK else f'Events up to {last}. '}New questions come every week."),
             file=f'content/tests/{name}.json')
    if topic in INDIA:
        t.update(also=['odisha/odisha-ca'], topicIn={'odisha-ca': world(topic)})
    return t


def save(tests):
    cat_file, changed, today = rrb.ROOT / 'content/catalog.json', 0, time.strftime('%Y-%m-%d')
    cat = json.loads(cat_file.read_text('utf-8'))
    before = rrb.pack(cat)
    for name, (_, _, _, l) in tests.items():
        f = rrb.ROOT / f'content/tests/{name}.json'
        text = rrb.pack({'questions': [dict(id=f'q{i}', q=q['q'], o=q['o'], a=q['a'], x=q['x'], t=q['t']) for i, q in enumerate(l, 1)]})
        if not f.exists() or f.read_text('utf-8') != text:
            f.write_text(text, 'utf-8')
            changed += 1
    for sec in cat['sections']:
        if sec['id'] in GROUPS:
            group, after = GROUPS[sec['id']]
            others = [g for g in sec['groups'] if g['id'] != group['id']]
            at = next((i for i, g in enumerate(others) if g['id'] == after), -1) + 1
            sec['groups'] = others[:at] + [group] + others[at:]
    old = {t['id']: t for t in cat['tests']}
    for chapter, names in SHOWN.items():
        for name in names:
            t = old[name]
            t['also'] = [a for a in t.get('also', []) if a != 'odisha-ca'] + ['odisha-ca']
            t['topicIn'] = {**t.get('topicIn', {}), 'odisha-ca': chapter}
    top = max(t.get('seq', 0) for t in cat['tests'] + cat['materials'] if t['id'] not in tests and t.get('seq', 0) < 1e9)
    for i, (name, (s, topic, n, l)) in enumerate(tests.items()):
        was, t = old.get(name, {}), entry(name, s, topic, n, l)
        # a test with new questions counts as new, so that it comes to the top of the newest lists
        t.update(added=was['added'] if was and was['count'] == len(l) else today, seq=was.get('seq', top + len(tests) - i))
        if was:
            was.clear()
            was.update(t)
        else:
            cat['tests'].append(t)
    if changed or rrb.pack(cat) != before:
        cat['version'] = rrb.base36(int(time.time() * 1000))
        cat['updated'] = today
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
    lists = {n: l for n, (*_, l) in tests.items()}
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
