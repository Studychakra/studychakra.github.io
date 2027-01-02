#!/usr/bin/env python3
"""Makes the RRB JE CBT 1 tests of the website: 6 full mocks and 5 sets for each section.

    python3 tools/rrb-je/build.py             writes the tests, the catalog entries and the sitemap
    python3 tools/rrb-je/build.py --check     only checks
    ... --real <folder>                       also compares with real papers kept outside this public repository

Maths and reasoning questions come from the writers in maths1-3.py and reasoning.py, the others from the .txt files.
The seeds are fixed, so the same source always gives the same tests. After it: node tools/rrb-je/check.mjs
"""
import json
import math
import random
import re
import sys
import time
from collections import Counter, defaultdict
from itertools import permutations
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path.insert(0, str(HERE))
import kit  # noqa: E402
import maths1, maths2, maths3, reasoning  # noqa: E402,F401

MOCKS, SETS = 6, 5
M, R, G, S = 'Mathematics', 'Reasoning', 'General awareness', 'General science'

# How many questions of a chapter each of the six shifts had. The mocks follow shift 1 to 6, the sets shift 1 to 5.
PATTERN = {
    M: {
        'Number system, HCF and LCM': (2, 0, 2, 0, 1, 1), 'Simplification and powers': (1, 4, 1, 3, 2, 1),
        'Percentage': (2, 3, 2, 2, 2, 2), 'Profit, loss and discount': (3, 3, 3, 3, 3, 3),
        'Simple and compound interest': (3, 2, 3, 3, 3, 3), 'Ratio, partnership and mixture': (2, 2, 3, 2, 2, 2),
        'Average and ages': (3, 2, 1, 2, 3, 3), 'Time and work, pipes': (1, 1, 1, 1, 1, 1),
        'Speed, time and distance': (2, 2, 2, 2, 2, 2), 'Algebra': (2, 1, 2, 2, 1, 2), 'Geometry': (1, 2, 2, 3, 2, 3),
        'Mensuration': (5, 4, 4, 3, 4, 3), 'Trigonometry': (2, 2, 2, 2, 2, 2), 'Statistics': (1, 2, 2, 2, 2, 2)},
    R: {
        'Analogy and classification': (5, 5, 5, 5, 5, 5), 'Number and letter series': (3, 3, 3, 3, 3, 3),
        'Coding and decoding': (2, 2, 2, 2, 2, 2), 'Letter, word and digit arrangement': (4, 3, 4, 3, 4, 4),
        'Letter, number and symbol sequence': (2, 2, 2, 2, 2, 2), 'Mathematical operations': (1, 2, 1, 2, 1, 1),
        'Blood relations': (2, 2, 2, 2, 2, 2), 'Direction and distance': (1, 1, 1, 1, 1, 1),
        'Ranking and order': (2, 3, 2, 2, 1, 2), 'Seating arrangement and puzzles': (2, 1, 2, 2, 3, 2),
        'Data sufficiency': (1, 1, 1, 1, 1, 1)},
    G: {
        'History and freedom movement': (2, 2, 2, 2, 2, 2), 'Art, culture and literature': (1, 1, 1, 1, 1, 1),
        'Geography of India': (3, 3, 3, 3, 3, 3), 'Constitution, polity and panchayati raj': (2, 3, 2, 2, 2, 2),
        'Economy and government schemes': (2, 2, 2, 2, 2, 2), 'Environment and sustainable development': (1, 0, 1, 1, 1, 1),
        'Current affairs': (4, 4, 4, 4, 4, 4)},
    S: {
        'Motion and force': (3, 3, 1, 2, 1, 4), 'Work, energy and power': (2, 2, 1, 2, 3, 2), 'Sound': (0, 0, 2, 1, 0, 2),
        'Light and the human eye': (5, 3, 3, 2, 3, 1), 'Electricity and magnetism': (0, 2, 2, 3, 3, 1),
        'Atoms, molecules and bonding': (4, 5, 5, 5, 4, 5), 'Mixtures and solutions': (1, 0, 1, 0, 1, 0),
        'Chemical reactions, acids, bases and salts': (2, 1, 1, 3, 5, 2), 'Metals and non-metals': (2, 2, 3, 1, 0, 3),
        'Carbon and its compounds': (1, 2, 1, 1, 0, 0), 'Cell and tissues': (3, 1, 2, 2, 3, 2),
        'Life processes, control and coordination': (2, 3, 3, 3, 2, 2), 'Reproduction': (1, 3, 3, 1, 2, 3),
        'Classification, heredity and evolution': (4, 0, 0, 3, 1, 1), 'Environment, air and water': (0, 3, 2, 1, 2, 2)}}
SIZE = {M: 30, R: 25, G: 15, S: 30}
SET_SIZE = {M: 30, R: 25, G: 30, S: 30}       # a set of general awareness is as long as two papers

# How often a kind of question is used in the 11 tests of its section. Chapters without numbers use their kinds evenly.
USES = {
    'three_parts': 11, 'partners': 3, 'partners_change': 2, 'charity': 2, 'strengths': 2, 'drawn_off': 1, 'coins': 1, 'earn_spend': 1, 'add_water': 1,
    'number_list': 3, 'weighted': 3, 'boys_girls': 5, 'ages_ratio': 4, 'ages_sum': 2, 'man_replaced': 3, 'wrong_entry': 2, 'overlap': 1, 'innings': 1, 'teacher_joins': 1,
    'fill_empty': 6, 'one_leaves': 2, 'three_workers': 1, 'men_days': 2,
    'journey_legs': 4, 'half_and_half': 2, 'platform': 2, 'equal_thirds': 2, 'parts_of_way': 1, 'boat_times': 2, 'boat_difference': 2, 'ring_track': 1, 'race_start': 1, 'return_current': 1, 'same_distance': 2, 'late_early': 1, 'crossing_trains': 1,
    'square_plus': 3, 'expand_cube': 1, 'chairs_tables': 2, 'three_equations': 3, 'three_unknown_value': 2, 'surd_value': 1, 'sum_and_product': 1, 'reciprocal_cube': 1, 'fraction_story': 1, 'many_solutions': 1, 'remainder_poly': 1, 'root_relation': 1,
    'tangent_quad': 2, 'equal_sided_circles': 2, 'circle_from_area': 1, 'parallel_chords': 1, 'cut_by_line': 2, 'touching_circles': 2, 'parallelogram': 1, 'similar_triangles': 2, 'four_angles': 2, 'point_between': 2, 'chord_distance': 1, 'polygon_angle': 1, 'four_on_circle': 1, 'bisectors_meet': 1, 'circles_of_right_triangle': 1, 'square_in_square': 1,
    'tent': 3, 'hexagon': 3, 'by_diagonal': 2, 'box_edges': 2, 'path_round': 2, 'rhombus': 2, 'diagonal_of_square': 1, 'three_faces': 2, 'sector': 2, 'open_box': 2, 'cylinder': 2, 'rectangle_ratio': 1, 'sphere_to_two': 1, 'same_perimeter': 1, 'cube_cut': 2, 'melted_spheres': 2,
    'hollow_ball': 1, 'turning_wheel': 1, 'road_roller': 1, 'wire_bent': 1, 'trapezium': 1, 'four_walls': 1, 'pipe_to_tank': 1, 'well_and_platform': 1, 'longest_rod': 1, 'volume_change': 1, 'half_ball': 1, 'three_sides': 1, 'nine_diagonals': 1,
    'sin_and_cos_line': 2, 'sec_and_tan': 2, 'always_one': 1, 'cosec_and_cot': 2, 'squares_expand': 1, 'double_angle': 1, 'fourth_powers': 1, 'shadow': 2, 'towers': 2, 'value_from_ratio': 2, 'standard_values': 2, 'sum_of_sin_cos': 1, 'complementary': 1, 'sum_of_squares': 1, 'same_as': 1,
    'three_averages': 4, 'frequency_from_mean': 4, 'frequency_from_mode': 1, 'standard_deviation': 3, 'variance': 2, 'mean_deviation': 1, 'class_median': 2, 'class_mode': 1, 'two_groups': 1, 'change_all': 1}

REDRAW = {}                                   # (writer, use) -> number of the seed from which to start
FIXED_ORDER = {'two_statements'}              # the four answers of data sufficiency keep their usual order
NOTE = ('written by this website after studying the pattern of all six CBT 1 shifts of October 2026. They are not questions of a '
        'real paper, and no one can promise that they will come in an exam.')


# ---------- the questions ----------
def read_text(name):
    """The questions of a .txt file: '## chapter', 'Q. ', '* right', '- wrong', '> explanation'."""
    out, chapter, q = [], '', None
    for n, line in enumerate((HERE / name).read_text('utf-8').split('\n'), 1):
        if line.startswith('## '):
            chapter = line[3:].strip()
        elif line.startswith('Q. '):
            q = dict(k=f'{name}:{n}', c=chapter, q=line[3:].strip(), r=[], w=[], x=[])
            out.append(q)
        elif line[:2] in ('* ', '- ', '> '):
            q[{'*': 'r', '-': 'w', '>': 'x'}[line[0]]].append(line[2:].strip())
        elif line.strip():
            assert q and not q['r'], f'{name}:{n}: a line in the wrong place'
            q['q'] += '\n' + line.strip()
    for q in out:
        assert len(q['r']) == 1 and len(q['w']) == 3 and q['x'], f"{q['k']}: needs one right option, three wrong ones and an explanation"
        q['r'], q['x'] = q['r'][0], '\n'.join(q['x'])
    return out


def tests():
    """The 11 tests of every section: (kind, number, section) -> places per chapter."""
    out = {}
    for sec, chapters in PATTERN.items():
        for i in range(MOCKS):
            out['mock', i + 1, sec] = {c: n[i] for c, n in chapters.items()}
        for i in range(SETS):
            two = SET_SIZE[sec] // SIZE[sec]
            out['set', i + 1, sec] = {c: n[i] * two for c, n in chapters.items()}
    out['set', 2, G] |= {'Constitution, polity and panchayati raj': 5, 'Environment and sustainable development': 1}   # shift 2 had no question on the environment
    for k, places in out.items():
        assert sum(places.values()) == (SIZE if k[0] == 'mock' else SET_SIZE)[k[2]], (k, sum(places.values()))
    return out


def share(chapter, places, rng):
    """Which kinds of questions of a chapter go into which test. places: one number per test."""
    names, total = [n for n, (c, _) in kit.BANK.items() if c == chapter], sum(places)
    if any(n in USES for n in names):
        pool = [n for n in names for _ in range(USES[n])]
        assert len(pool) == total, f'{chapter}: the uses add up to {len(pool)}, needed {total}'
    else:
        rng.shuffle(names)
        pool = [names[i % len(names)] for i in range(total)]
    rng.shuffle(pool)
    home = [t for t, n in enumerate(places) for _ in range(n)]

    def cost(a):                              # a kind should not come twice in one test, nor in neighbours too often
        by = defaultdict(list)
        for t, n in zip(home, a):
            by[t].append(n)
        c = sum(100 * (v - 1) for l in by.values() for v in Counter(l).values() if v > 1)
        return c + sum(len(set(by[t]) & set(by[t + 1])) for t in range(len(places) - 1))
    best = cost(pool)
    for _ in range(3000):
        if not best:
            break
        i, j = rng.randrange(total), rng.randrange(total)
        if pool[i] == pool[j] or home[i] == home[j]:
            continue
        pool[i], pool[j] = pool[j], pool[i]
        new = cost(pool)
        if new <= best:
            best = new
        else:
            pool[i], pool[j] = pool[j], pool[i]
    out = [[] for _ in places]
    for t, n in zip(home, pool):
        out[t].append(n)
    return out


def deal(chapter, questions, places):
    """Written questions: neighbours in the file are alike, so they go round all tests one after the other."""
    total = sum(places)
    assert len(questions) >= total, f'{chapter}: {len(questions)} questions, needed {total}'
    out, left, t = [[] for _ in places], list(places), 0
    for q in questions[:total]:
        while not left[t]:
            t = (t + 1) % len(places)
        out[t].append(q)
        left[t] -= 1
        t = (t + 1) % len(places)
    return out


def draw(name, v, seen):
    """A question that was not there before. REDRAW moves on to other numbers where the first ones read badly."""
    for s in range(REDRAW.get((name, v), 0), 99):
        q = kit.make(name, random.Random(f'{name} {v} {s}'), v)
        mark = ' '.join(words(q['q'] + ' ' + q['r']))
        if mark not in seen:
            seen.add(mark)
            return q
    raise SystemExit(f'{name}: nothing new found')


def collect():
    """(kind, number, section) -> list of questions, not yet in their final order."""
    want, out, used, seen = tests(), defaultdict(list), Counter(), set()
    written = defaultdict(list)
    for f in ('science1.txt', 'science2.txt', 'science3.txt', 'awareness1.txt', 'awareness2.txt', 'awareness3.txt'):
        for q in read_text(f):
            written[q['c']].append(q)
    for sec, chapters in PATTERN.items():
        keys = [k for k in want if k[2] == sec]
        for c in chapters:
            places = [want[k][c] for k in keys]
            if sec in (M, R):
                for k, names in zip(keys, share(c, places, random.Random(f'share {c}'))):
                    for n in names:
                        out[k].append(draw(n, used[n], seen))
                        used[n] += 1
            else:
                for k, l in zip(keys, deal(c, written[c], places)):
                    out[k] += l
    return out


# ---------- order of questions and options ----------
def mixed(questions, rng):
    """An order in which two questions of one chapter do not stand next to each other."""
    l = questions[:]
    for _ in range(4000):
        rng.shuffle(l)
        if all(a['c'] != b['c'] for a, b in zip(l, l[1:])):
            return l
    raise SystemExit('no good order found')


def last(o):
    """Options such as 'Both ...' and 'Neither ...' come after the plain ones."""
    return 2 if re.match(r'(Neither|None|No one) ', o) else 1 if re.match(r'(Both|All of) ', o) else 0


def orders(q):
    """All allowed orders of the four options."""
    o = [q['r']] + q['w']
    if q['k'] in FIXED_ORDER:
        usual = [reasoning.BOTH, reasoning.ONE1, reasoning.ONE2, reasoning.NONE]
        assert sorted(o) == sorted(usual), q['k']
        return [usual]
    return [[o[i] for i in p] for p in permutations(range(4)) if all(last(o[p[i]]) <= last(o[p[i + 1]]) for i in range(3))]


def place(questions, rng):
    """Puts the options in order, so that A, B, C and D are right equally often and never four times running."""
    n, can = len(questions), [defaultdict(list) for _ in questions]
    for c, q in zip(can, questions):
        for o in orders(q):
            c[o.index(q['r'])].append(o)
    for _ in range(4000):
        count, at = Counter(), [None] * n
        for i in sorted(range(n), key=lambda i: (len(can[i]), rng.random())):
            at[i] = min(can[i], key=lambda a: (count[a], rng.random()))
            count[at[i]] += 1
        if max(count[a] for a in range(4)) - min(count[a] for a in range(4)) <= 1 and not any(len(set(at[i:i + 4])) == 1 for i in range(n - 3)):
            return [(rng.choice(can[i][a]), a) for i, a in enumerate(at)]
    raise SystemExit('no balanced answers found')


def write_up(key, questions):
    kind, no, sec = key
    rng = random.Random(f'order {key}')
    l = mixed(questions, rng)
    return [dict(q=q['q'], o=o, a=a, x=q['x'], t=f"{sec}: {q['c']}", k=q['k']) for q, (o, a) in zip(l, place(l, rng))]


# ---------- checks ----------
def words(s):
    s = re.sub(r'\$\$?|\\[a-zA-Z]+|[{}*|]', ' ', s.lower())
    return re.findall(r'[a-z0-9₀-₉⁰-⁹.]+', s)


def similar(sets, old):
    """All pairs (i, j, share) with i < j and j not before old, of which more than 70% of the words are the same. Such a pair must have
    one of its rarest words in common, so only the few sets with this word are compared, and not all with all."""
    number = Counter(w for s in sets for w in s)
    index = {}
    for j, a in enumerate(sets):
        rare = sorted(a, key=lambda w: (number[w], w))[:len(a) - math.ceil(.7 * len(a)) + 1]
        if j >= old:
            for i in sorted({i for w in rare for i in index.get(w, ())}):
                part = len(a & sets[i]) / len(a | sets[i])
                if part > .7:
                    yield i, j, part
        for w in rare:
            index.setdefault(w, []).append(j)


def check(all_tests, real):
    bad = []
    seen = {}
    for name, l in all_tests.items():
        for i, q in enumerate(l, 1):
            at = f"{name} {i} ({q['k']})"
            if len(q['o']) != 4 or len({' '.join(x.lower().split()) for x in q['o']}) != 4:
                bad.append(f'{at}: options not different: {q["o"]}')
            if not q['x'].strip() or not q['q'].strip():
                bad.append(f'{at}: empty text')
            k = ' '.join(words(q['q'] + ' ' + q['o'][q['a']]))
            if k in seen:
                bad.append(f'{at}: same question as {seen[k]}')
            seen[k] = at
    # written questions against the other tests of the website and against the real papers
    mine = [(at, set(words(q['q'])), q) for name, l in all_tests.items() for at, q in ((f'{name}: {q["q"][:90]}', q) for q in l) if '.txt' in q['k']]
    others = []
    for f in sorted((ROOT / 'content/tests').glob('*.json')):
        if not f.stem.startswith('rrb-je-cbt1-') or f.stem == 'rrb-je-cbt1-1':
            others += [(f.stem, q['q'], q['o'][q['a']]) for q in json.loads(f.read_text('utf-8'))['questions'] if 'a' in q]
    others += real
    close = []
    texts = [(w, set(words(t)), t, r) for w, t, r in others]
    sets = [b for _, b, _, _ in texts] + [a for _, a, _ in mine]
    for i, j, part in similar(sets, len(texts)):
        at, _, q = mine[j - len(texts)]
        if i < len(texts):
            w, _, t, r = texts[i]
        else:
            w, _, q2 = mine[i - len(texts)]
            t, r = q2['q'], q2['o'][q2['a']]
        close.append((round(part, 2), w, t, r, at, q['o'][q['a']]))
    return bad, close


def report(all_tests):
    print(f"{'test':34s} n   answers        longest option is right")
    for name, l in all_tests.items():
        a = Counter(q['a'] for q in l)
        long = sum(len(q['o'][q['a']]) > max(len(o) for j, o in enumerate(q['o']) if j != q['a']) for q in l)
        print(f"{name:34s}{len(l):3d}  {'/'.join(str(a[i]) for i in range(4)):13s}  {long / len(l):.0%}")


# ---------- files ----------
ID = {M: 'maths', R: 'reasoning', G: 'awareness', S: 'science'}


def entries():
    """Catalog entries in the order in which they should appear as the newest tests (the first one on top)."""
    base = dict(lang='English', marks=1, daily=False, sample=False, origin='original', originNote=NOTE, section='mechanical', group='rrb-je-cbt1',
                neg=1 / 3, negText='1/3')
    out = []
    for i in range(1, MOCKS + 1):
        out.append({**base, 'id': f'rrb-je-cbt1-expected-{i}', 'title': f'RRB JE CBT 1: expected mock {i}', 'topic': 'Full mocks', 'type': 'full', 'secs': 60, 'mins': 90, 'count': 100,
                    'desc': '100 new questions on the exact pattern of the October 2026 shifts: Mathematics 30, Reasoning 25, General awareness 15, General science 30.'})
    about = {
        M: ('Mathematics', 60, 'mixed questions from arithmetic, algebra, geometry, mensuration, trigonometry and statistics, in the same shares as in CBT 1.'),
        R: ('Reasoning', 60, 'questions: analogy, series, coding, sequences, blood relations, ranking, seating and data sufficiency, in the same shares as in CBT 1.'),
        G: ('General awareness', 30, 'questions: history, culture, geography, polity, economy, environment and current affairs up to December 2026.'),
        S: ('General science', 45, 'questions from physics, chemistry and biology, in the same shares as in CBT 1.')}
    for sec, (name, secs, text) in about.items():
        for i in range(1, SETS + 1):
            out.append({**base, 'id': f'rrb-je-cbt1-{ID[sec]}-{i}', 'title': f'RRB JE CBT 1 {name}: expected set {i}', 'topic': name, 'type': 'chapter', 'secs': secs, 'count': SET_SIZE[sec],
                        'desc': f'{SET_SIZE[sec]} {text}'})
    return out


def base36(n):
    s = ''
    while n:
        n, r = divmod(n, 36)
        s = '0123456789abcdefghijklmnopqrstuvwxyz'[r] + s
    return s


def pack(x):
    return json.dumps(x, ensure_ascii=False, separators=(',', ':'))


def save(all_tests):
    """Writes only what has changed. Safe to run again after a merge."""
    cat_file, changed = ROOT / 'content/catalog.json', 0
    cat = json.loads(cat_file.read_text('utf-8'))
    before = pack(cat)
    for name, l in all_tests.items():
        f = ROOT / f'content/tests/{name}.json'
        text = pack({'questions': [dict(id=f'q{i}', q=q['q'], o=q['o'], a=q['a'], x=q['x'], t=q['t']) for i, q in enumerate(l, 1)]})
        if not f.exists() or f.read_text('utf-8') != text:
            f.write_text(text, 'utf-8')
            changed += 1
    sec = next(s for s in cat['sections'] if s['id'] == 'mechanical')
    group = dict(id='rrb-je-cbt1', name='RRB JE CBT 1', topics=['Full mocks', M, R, G, S])
    sec['groups'] = [group] + [g for g in sec['groups'] if g['id'] != group['id']]
    for t in cat['tests']:                     # older tests for the same exam are shown in this folder too
        if t['id'] in ('rrb-je-cbt1-1', 'rrb-je-general-science-1', 'rrb-je-general-science-2', 'chemistry-class-10-1'):
            t['also'] = sorted({*t.get('also', []), group['id']})
    new = entries()
    old = {t['id']: t for t in cat['tests']}
    top = max([t.get('seq', 0) for t in cat['tests'] + cat['materials'] if t['id'] not in {n['id'] for n in new} and t.get('seq', 0) < 1e9], default=0)
    for i, t in enumerate(new):
        was = old.get(t['id'], {})
        t |= dict(file=f"content/tests/{t['id']}.json", added=was.get('added', time.strftime('%Y-%m-%d')), seq=was.get('seq', top + len(new) - i))
        if was:
            was.clear()
            was.update(t)
        else:
            cat['tests'].append(t)
    if changed or pack(cat) != before:
        cat['version'] = base36(int(time.time() * 1000))
        cat['updated'] = time.strftime('%Y-%m-%d')
        cat_file.write_text(pack(cat), 'utf-8')
    site = ROOT / 'sitemap.xml'
    lines = site.read_text('utf-8').split('\n')
    here = [i for i, l in enumerate(lines) if '/test.html?id=' in l]
    add = [l for l in (f"<url><loc>https://studychakra.github.io/test.html?id={t['id']}</loc></url>" for t in new) if l not in lines]
    if add:
        lines[here[-1] + 1:here[-1] + 1] = add
        site.write_text('\n'.join(lines), 'utf-8')
    print(f'{changed} test files written, {len(add)} lines added to the sitemap, catalog version {cat["version"]}')


def main(args):
    got = collect()
    all_tests = {}
    for i in range(1, MOCKS + 1):
        all_tests[f'rrb-je-cbt1-expected-{i}'] = [q for sec in (M, R, G, S) for q in write_up(('mock', i, sec), got['mock', i, sec])]
    for sec in (M, R, G, S):
        for i in range(1, SETS + 1):
            all_tests[f'rrb-je-cbt1-{ID[sec]}-{i}'] = write_up(('set', i, sec), got['set', i, sec])
    real = []
    if '--real' in args:
        for f in sorted(Path(args[args.index('--real') + 1]).glob('rrb[1-4].json')):
            real += [(q['p'], q['q'], str(q['o'][q['a'][0]])) for q in json.loads(f.read_text('utf-8'))[1:]]
    bad, close = check(all_tests, real)
    report(all_tests)
    for c in sorted(close, key=lambda c: -c[0]):
        print('CLOSE', *c, sep=' | ')
    for b in bad:
        print('BAD', b)
    print(f'{len(all_tests)} tests, {sum(map(len, all_tests.values()))} questions, compared with {len(real)} real ones: {len(bad)} problems, {len(close)} close pairs')
    if bad:
        raise SystemExit(1)
    if '--check' not in args:
        save(all_tests)
    return all_tests


if __name__ == '__main__':
    main(sys.argv[1:])
