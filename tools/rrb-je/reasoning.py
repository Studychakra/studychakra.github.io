"""Reasoning: the question types of the six RRB JE CBT 1 shifts of October 2026.
Puzzles are solved by trying every order, so that only one option can be right."""
from itertools import permutations
from kit import *

ANA = 'Analogy and classification'
SER = 'Number and letter series'
COD = 'Coding and decoding'
ARR = 'Letter, word and digit arrangement'
SEQ = 'Letter, number and symbol sequence'
OPR = 'Mathematical operations'
BLO = 'Blood relations'
DIR = 'Direction and distance'
RNK = 'Ranking and order'
SIT = 'Seating arrangement and puzzles'
SUF = 'Data sufficiency'

AZ = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
VOW = 'AEIOU'
WORDS = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten']
NOTE = '(NOTE: Use the whole numbers only. Do not break a number into its digits. For example, you may add to 13, subtract from it or multiply it, but you may not work with 1 and 3 separately.)'
ODD = '(NOTE: The odd one out is not based on the number of consonants or vowels or on their position in the letter-cluster.)'
at = lambda c: AZ.index(c)
ch = lambda n: AZ[n % 26]
sg = lambda n: f'+{n}' if n > 0 else f'−{-n}' if n < 0 else '+0'


def move(s, steps):
    return ''.join(ch(at(c) + d) for c, d in zip(s, steps))


def letters(r, n, low=0, high=25, same=False):
    while True:
        s = ''.join(AZ[r.randint(low, high)] for _ in range(n))
        if (same or len(set(s)) == n) and not any(x in s for x in ('SEX', 'ASS', 'FUK', 'GOD')):
            return s


def near_letters(r, s, n=3, places=None, far=(1, 2)):
    """Clusters that differ from s in one or two letters."""
    out = []
    while len(out) < n:
        t = list(s)
        for i in r.sample(places or range(len(s)), r.choice([1, 1, 2])):
            t[i] = ch(at(t[i]) + r.choice([-1, 1]) * r.choice(far))
        t = ''.join(t)
        if t != s and t not in out:
            out.append(t)
    return out


def steps_text(a, b, steps):
    return ', '.join(f'{x} {sg(d)} = {y}' for x, y, d in zip(a, b, steps))


def count_options(r, n, low=0, high=6):
    """Number words near n."""
    c = [x for x in range(low, high + 1) if x != n and abs(x - n) <= 3]
    r.shuffle(c)
    return WORDS[n], [WORDS[x] for x in c[:3]]


# ---------------------------------------------------------------- analogy and classification
def small_steps(r, n, uniform):
    if uniform:
        return [r.choice([-5, -4, -3, 3, 4, 5, 6])] * n
    while True:
        s = [r.choice([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5]) for _ in range(n)]
        if 1 < len(set(s)) <= 3:
            return s


@writer(ANA)
def four_letters(r, v):
    st = small_steps(r, 4, v % 2 == 0)
    a, b, c = letters(r, 4), letters(r, 4), letters(r, 4)
    A, B, C = (move(x, st) for x in (a, b, c))
    q = f'{a} is related to {A} in a certain way based on the English alphabetical order. In the same way, {b} is related to {B}. To which of the following is {c} related, following the same logic?'
    return Q(q, C, near_letters(r, C), f'Each letter moves by a fixed number of places: {", ".join(f"{nth(i+1)} letter {sg(d)}" for i, d in enumerate(st))}. So {steps_text(c, C, st)}. The answer is {C}.')


@writer(ANA)
def number_rule(r, v):
    k = [0, 1, 2, 3, 1, 0, 4, 2][v % 8]
    if k == 0:                                      # x * a + b
        a, b = r.randint(4, 13), r.choice([-9, -7, -6, -5, -4, -3, 2, 3, 4, 5, 6, 7, 8, 9])
        x = r.sample(range(11, 42), 3)
        f = lambda z: z * a + b
        how = f'multiply by {a} and then {"add" if b > 0 else "subtract"} {abs(b)}'
        sh = lambda z: f'{z} × {a} {"+" if b > 0 else "−"} {abs(b)} = {num(f(z))}'
        st = [a, 2 * a, 5]
    elif k == 1:                                    # x / a + b
        a, b = r.choice([2, 3, 4, 5, 6, 7, 8, 9]), r.choice([-8, -7, -6, -5, -4, -3, 3, 4, 5, 6, 7, 9])
        x = [a * z for z in r.sample(range(11, 48), 3)]
        f = lambda z: z // a + b
        how = f'divide by {a} and then {"add" if b > 0 else "subtract"} {abs(b)}'
        sh = lambda z: f'{z} ÷ {a} {"+" if b > 0 else "−"} {abs(b)} = {num(f(z))}'
        st = [3, 2, 5]
    elif k == 2:                                    # x * a
        a = r.randint(6, 15)
        x = r.sample(range(13, 38), 3)
        f = lambda z: z * a
        how = f'multiply by {a}'
        sh = lambda z: f'{z} × {a} = {num(f(z))}'
        st = [a, 2 * a, 10]
    elif k == 3:                                    # x / a
        a = r.randint(6, 14)
        x = [a * z for z in r.sample(range(12, 45), 3)]
        f = lambda z: z // a
        how = f'divide by {a}'
        sh = lambda z: f'{z} ÷ {a} = {num(f(z))}'
        st = [2, 3, 5]
    else:                                           # (x + b) * a
        a, b = r.randint(3, 9), r.choice([2, 3, 4, 5, 6, 7])
        x = r.sample(range(8, 30), 3)
        f = lambda z: (z + b) * a
        how = f'add {b} and then multiply by {a}'
        sh = lambda z: f'({z} + {b}) × {a} = {num(f(z))}'
        st = [a, 2 * a, 5]
    y = f(x[2])
    return Q(f'{x[0]} is related to {num(f(x[0]))} following a certain logic. Following the same logic, {x[1]} is related to {num(f(x[1]))}. To which of the following is {x[2]} related, following the same logic?\n{NOTE}', num(y),
             wrong(r, y, [], st), f'The rule is: {how}. {sh(x[0])} and {sh(x[1])}. So {sh(x[2])}.')


@writer(ANA)
def odd_pair(r, v):
    """XY-ZW: three pairs move by the same steps, the fourth one does not."""
    while True:
        gap = r.choice([-9, -7, -6, -5, -4, -3, 3, 4, 5, 6, 7, 9])
        a, b = r.choice([-6, -5, -4, -3, -2, 2, 3, 4, 5, 6]), r.choice([-7, -6, -5, -4, -3, -2, 2, 3, 4, 5, 6, 7])
        bad = b + r.choice([-1, 1])
        firsts = [x for x in range(26) if all(0 <= y < 26 for y in (x, x + gap, x + a, x + gap + b, x + gap + bad))]
        if a == b or bad == 0 or bad == a or len(firsts) < 5:
            continue
        f = r.sample(firsts, 4)
        if max(f) - min(f) > 5:
            break
    one = lambda x, s: f'{ch(x)}{ch(x+gap)}-{ch(x+a)}{ch(x+gap+s)}'
    right = one(f[3], bad)
    return Q(f'Based on the English alphabetical order, three of the following four letter-cluster pairs are alike in a certain way and so form a group. Which pair does NOT belong to that group?\n{ODD}', right, [one(x, b) for x in f[:3]],
             f'In the other three pairs the first letter moves {sg(a)} and the second letter moves {sg(b)}. In {right}, {ch(f[3])} {sg(a)} = {ch(f[3]+a)}, but {ch(f[3]+gap)} moves {sg(bad)} to {ch(f[3]+gap+bad)}. So {right} is the odd one.')


@writer(ANA)
def odd_cluster(r, v):
    while True:
        p = [r.choice([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5]) for _ in range(2)]
        bad = [p[0], p[1] + r.choice([-1, 1])] if r.random() < .5 else [p[0] + r.choice([-1, 1]), p[1]]
        xs = [x for x in range(26) if all(0 <= y < 26 for y in (x, x + p[0], x + p[0] + p[1], x + bad[0], x + bad[0] + bad[1]))]
        if 0 in bad or len(xs) < 6 or p[0] + p[1] == 0:
            continue
        f = r.sample(xs, 4)
        break
    one = lambda x, s: ch(x) + ch(x + s[0]) + ch(x + s[0] + s[1])
    right = one(f[3], bad)
    return Q(f'Based on the English alphabetical order, three of the following four letter-clusters are alike in a certain way and so form a group. Which letter-cluster does NOT belong to that group?\n{ODD}', right, [one(x, p) for x in f[:3]],
             f'In the other three, the steps from letter to letter are {sg(p[0])} and {sg(p[1])}. In {right} they are {sg(bad[0])} and {sg(bad[1])}. So {right} is the odd one.')


@writer(ANA)
def two_gaps(r, v):
    """# : KHO :: MJQ : %"""
    st = [r.choice([-3, -2, -1, 1, 2, 3])] * 3 if v % 2 == 0 else small_steps(r, 3, False)
    a, c = letters(r, 3), letters(r, 3)
    b, d = move(a, st), move(c, st)
    o = lambda x, y: f'# = {x}, % = {y}'
    seen, w = {(a, d)}, []
    while len(w) < 3:
        x, y = a, d
        if r.random() < .5:
            y = near_letters(r, d, 1)[0]
        else:
            x = near_letters(r, a, 1)[0]
        if r.random() < .25:
            y = near_letters(r, d, 1)[0]
        ok = all((at(q) - at(p)) % 26 == (at(t) - at(s)) % 26 for p, q, s, t in zip(x, b, c, y))
        if (x, y) not in seen and not ok:
            seen.add((x, y))
            w.append(o(x, y))
    return Q(f'Which letter-clusters should replace # and % so that the relation between the two letter-clusters on the left of :: is the same as the relation between the two on the right of ::?\n\n# : {b} :: {c} : %', o(a, d), w,
             f'With # = {a} and % = {d}, the steps are the same on both sides: {steps_text(a, b, st)} and {steps_text(c, d, st)}. In each of the other options at least one step is different.')


@writer(ANA)
def same_pattern(r, v):
    n = 3
    st = small_steps(r, n, False)
    w = [letters(r, n) for _ in range(6)]
    p = lambda a, b: f'{a} : {b}'
    bad = []
    for a in w[3:]:
        t = st[:]
        i = r.randrange(n)
        t[i] += r.choice([-1, 1]) * r.choice([1, 1, 2])
        bad.append(p(a, move(a, t)))
    good = move(w[2], st)
    return Q(f'Select the pair that follows the same pattern as the two pairs given below. Both pairs follow the same pattern.\n\n{p(w[0], move(w[0], st))}\n{p(w[1], move(w[1], st))}', p(w[2], good), bad,
             f'The pattern is {", ".join(f"{nth(i+1)} letter {sg(d)}" for i, d in enumerate(st))}. In {p(w[2], good)}: {steps_text(w[2], good, st)}. The other pairs break the pattern in one letter.')


@writer(ANA)
def number_sets(r, v):
    k = v % 3
    while True:
        if k == 0:
            a, b, c = r.randint(2, 6), r.choice([2, 3]), r.randint(8, 30)
            f = lambda x: [x, x * a, x * a * b, x * a * b + c]
            how = [f'× {a}', f'× {b}', f'+ {c}']
            xs = r.sample(range(4, 16), 6)
        elif k == 1:
            a, b, c = sorted(r.sample(range(12, 40), 3), reverse=True)
            f = lambda x: [x, x - a, x - a - b, x - a - b - c]
            how = [f'− {a}', f'− {b}', f'− {c}']
            xs = r.sample(range(a + b + c + 12, a + b + c + 90), 6)
        else:
            a, b, c, d = r.randint(3, 12), r.randint(4, 9), r.randint(2, 5), r.choice([-3, -2, -1, 1, 2, 3, 4])
            if b <= a - 2 or b - a > 5:
                continue
            f = lambda x: [x, x + a, x + a - b, (x + a - b) * c + d]
            how = [f'+ {a}', f'− {b}', f'× {c} {"+" if d > 0 else "−"} {abs(d)}']
            xs = r.sample(range(max(6, b - a + 3), 26), 6)
        break
    s = lambda L: ' – '.join(num(x) for x in L)
    good = f(xs[2])
    bad = []
    for x in xs[3:]:
        L = f(x)
        i = r.randint(1, 3)
        e = r.choice([-10, -5, -4, 4, 5, 10]) if k == 1 else r.choice([-4, -3, -2, 2, 3, 4, 6])
        L = L[:i] + [y + e for y in L[i:]]
        if L[3] <= 0:
            L = f(x)[:3] + [f(x)[3] + 7]
        bad.append(s(L))
    return Q(f'Below are given two sets of numbers. In each set, a certain mathematical operation on the first number gives the second number, an operation on the second number gives the third number, and so on. Which of the given options follows the same set of operations?\n{NOTE}\n\n{s(f(xs[0]))}; {s(f(xs[1]))}', s(good), bad,
             f'The operations are {how[0]}, then {how[1]}, then {how[2]}. In the right option: {num(good[0])} {how[0]} = {num(good[1])}, {num(good[1])} {how[1]} = {num(good[2])}, {num(good[2])} {how[2]} = {num(good[3])}.')


@writer(ANA)
def letters_and_number(r, v):
    st = [r.choice([-4, -3, -2, 2, 3, 4, 5]), r.choice([-3, -2, -1, 1, 2, 3])]
    k = r.choice([11, 13, 17, 19, 21, 23])
    mul = v % 2 == 1
    m_ = r.choice([2, 3])
    a = [(letters(r, 2, same=True), n) for n in r.sample(range(7, 31), 3)]
    f = lambda p: (move(p[0], st), p[1] * m_ if mul else p[1] + k)
    s = lambda p: f'{p[0]} {p[1]}'
    g = f(a[2])
    w = []
    while len(w) < 3:
        t = g
        if r.random() < .6:
            t = (near_letters(r, g[0], 1)[0], g[1])
        if r.random() < .6:
            t = (t[0], g[1] + r.choice([-4, -2, 2, 4, 3]))
        if t != g and s(t) not in w:
            w.append(s(t))
    return Q(f'{s(a[0])} is related to {s(f(a[0]))} in a certain way. In the same way, {s(a[1])} is related to {s(f(a[1]))}. To which of the given options is {s(a[2])} related, following the same logic?', s(g), w,
             f'The first letter moves {sg(st[0])}, the second letter moves {sg(st[1])} and the number is {f"multiplied by {m_}" if mul else f"increased by {k}"}. So {steps_text(a[2][0], g[0], st)}, and {a[2][1]} {f"× {m_}" if mul else f"+ {k}"} = {g[1]}.')


# ---------------------------------------------------------------- series
ASK_S = 'What should come in place of the question mark (?) in the given series?\n\n'


def series(r, L, x, steps=(2, 3, 5)):
    """All terms but the last are shown."""
    s = lambda z: num(z).replace(',', '')
    return Q(ASK_S + ', '.join(s(z) for z in L[:-1]) + ', ?', s(L[-1]), wrong(r, L[-1], [], steps, fmt=s, low=None if min(L) < 0 else 0), x)


@writer(SER)
def two_moves(r, v):
    """4 8 11 22 25 50 or 16 30 25 39 34 48"""
    k = v % 4
    while True:
        if k == 0:
            a, b = 2, r.choice([3, 4, 5, 6, 7, -3])
            f, g, t = (lambda x: x * a), (lambda x: x + b), (f'× {a}', f'{"+" if b > 0 else "−"} {abs(b)}')
            x0, n = r.randint(3, 9), 7
        elif k == 1:
            a, b = r.randint(9, 24), r.randint(3, 8)
            f, g, t = (lambda x: x + a), (lambda x: x - b), (f'+ {a}', f'− {b}')
            x0, n = r.randint(11, 45), 7
        elif k == 2:
            a, b = r.randint(3, 9), r.choice([2, 3, 4, 5])
            f, g, t = (lambda x: x + a), (lambda x: x * 2 - b), (f'+ {a}', f'× 2 − {b}')
            x0, n = r.randint(4, 9), 7
        else:
            a, b = r.choice([3, 2]), r.choice([4, 5, 6, 7, 8])
            f, g, t = (lambda x: x * a), (lambda x: x - b), (f'× {a}', f'− {b}')
            x0, n = r.randint(5, 9), 7
        L = [x0]
        while len(L) < n:
            L.append((f if len(L) % 2 else g)(L[-1]))
        if len(set(L)) == n and min(L) > 0 and max(L) < 1500 and L[-1] > 12:
            break
    return series(r, L, f'Two steps come one after the other: {t[0]} and {t[1]}. ' + ', '.join(f'{num(L[i])} {t[i % 2]} = {num(L[i+1])}' for i in range(n - 1)) + '.')


@writer(SER)
def growing_gap(r, v):
    k = v % 4
    n = 7
    if k == 0:                                      # +11 +22 +33
        d = r.choice([7, 8, 9, 11, 12, 13])
        D = [d * (i + 1) for i in range(n - 2)]
        x0 = r.randint(8, 40)
        why = f'The differences are the multiples of {d}'
    elif k == 1:                                    # -17 -16 -15
        d = r.randint(13, 22)
        D = [-(d - i) for i in range(n - 1)]
        x0 = r.randint(150, 320)
        why = 'The number that is subtracted becomes smaller by 1 each time'
    elif k == 2:                                    # +11 +12 +13
        d, e = r.randint(6, 19), r.choice([1, 2, 3, 4])
        D = [d + e * i for i in range(n - 1)]
        x0 = r.randint(12, 70)
        why = f'The number that is added becomes bigger by {e} each time'
    else:                                           # + squares
        s = r.choice([1, 2, 3])
        D = [(s + i) ** 2 for i in range(n - 1)]
        x0 = r.randint(5, 40)
        why = 'The differences are squares'
    L = [x0]
    for d in D:
        L.append(L[-1] + d)
    return series(r, L, f'{why}: {", ".join(sg(d) for d in D)}. So the missing number is {num(L[-2])} {"+" if D[-1] > 0 else "−"} {abs(D[-1])} = {num(L[-1])}.', (3, 4, 6, 8))


@writer(SER)
def gap_of_gaps(r, v):
    """Differences grow by two numbers in turn: 7 18 39 50 71 82 ..."""
    d, a, b = r.randint(3, 12), r.randint(4, 13), r.randint(12, 23)
    while b - a < 5:
        b = r.randint(12, 23)
    if v % 2:
        a, b = b, a
    D = [d]
    while len(D) < 6:
        D.append(D[-1] + (a if len(D) % 2 else b))
    L = [r.randint(5, 20)]
    for e in D:
        L.append(L[-1] + e)
    return series(r, L, f'The differences are {", ".join(map(str, D))}. They grow by {a} and {b} in turn. So the missing number is {num(L[-2])} + {D[-1]} = {num(L[-1])}.', (4, 5, 7, 9))


@writer(SER)
def even_step(r, v):
    if v % 2 == 0:
        d, x0 = Fr(r.choice([17, 23, 28, 34, 37, 42, 46, 53, 64]), 10), Fr(r.randint(15, 95), 10)
        L = [x0 + d * i for i in range(7)]
        st = (Fr(1, 5), Fr(1, 2), 1)
    else:
        d, x0 = -r.choice([13, 14, 16, 17, 18, 19, 23]), r.randint(170, 260)
        L = [x0 + d * i for i in range(7)]
        st = (2, 3, 5)
    return series(r, L, f'Each number is {num(abs(d))} {"more" if d > 0 else "less"} than the one before it. {num(L[-2])} {"+" if d > 0 else "−"} {num(abs(d))} = {num(L[-1])}.', st)


@writer(SER)
def cluster_series(r, v):
    st = [r.choice([-4, -3, -2, -1, 2, 3, 5, 7])] * 3 if v % 2 == 0 else small_steps(r, 3, False)
    a = letters(r, 3)
    L = [a]
    for _ in range(4):
        L.append(move(L[-1], st))
    return Q(f'What should come in place of the question mark (?) in the given series, based on the English alphabetical order?\n\n{", ".join(L[:-1])}, ?', L[-1], near_letters(r, L[-1]),
             (f'Every letter moves {sg(st[0])} each time. ' if len(set(st)) == 1 else f'The first letter moves {sg(st[0])}, the second {sg(st[1])} and the third {sg(st[2])} each time. ') + f'So {L[3]} becomes {L[4]}.')


@writer(SER)
def cluster_number_series(r, v):
    st = small_steps(r, 3, False)
    a = letters(r, 3)
    k = [2, -2, 3, -2][v % 4]
    x = r.choice([3, 4, 5, 6, 7, 11, 13, 15]) * (-1 if k < 0 and r.random() < .5 else 1)
    L = [(a, x)]
    for _ in range(4):
        L.append((move(L[-1][0], st), L[-1][1] * k))
    i = 4 if v % 2 == 0 else 3
    s = lambda p: f'{p[0]} {num(p[1])}'.replace(',', '')
    g = L[i]
    w = []
    while len(w) < 3:
        t = (near_letters(r, g[0], 1)[0] if r.random() < .75 else g[0], g[1] + (r.choice([-10, 10, 20, 2, -2]) if r.random() < .6 else 0))
        if t != g and s(t) not in w:
            w.append(s(t))
    return Q('Which letter-number cluster will replace the question mark (?) in the given series to make it logically complete?\n\n' + ', '.join('?' if j == i else s(p) for j, p in enumerate(L)), s(g), w,
             f'The first letter moves {sg(st[0])}, the second {sg(st[1])} and the third {sg(st[2])} each time. The number is multiplied by {num(k)} each time. So the missing cluster is {s(g)}.')


# ---------------------------------------------------------------- coding
SYMB = ['@', '#', '%', '&', '+', '=', '~', '!', '£', '€']


@writer(COD)
def code_table(r, v):
    nsym = r.choice([5, 6, 7])
    digits = r.sample('123456789', 14 - nsym if v % 2 else 10 - nsym + 1)
    syms = r.sample(SYMB, nsym if v % 2 else nsym - 1)
    items = digits + syms
    r.shuffle(items)
    codes = r.sample([c for c in AZ if c not in 'IO'], len(items))
    T = dict(zip(items, codes))
    isn, odd, even = (lambda x: x.isdigit()), (lambda x: x.isdigit() and int(x) % 2 == 1), (lambda x: x.isdigit() and int(x) % 2 == 0)
    sym = lambda x: not isn(x)

    def swap(c):
        c[0], c[4] = c[4], c[0]

    def star(*p):
        def f(c):
            for i in p:
                c[i] = '©'
        return f

    def copy(i, j):
        def f(c):
            c[i] = c[j]
        return f
    A = [  # (text, test, effect)
        [('If the first element is an odd number, interchange the codes of the first and last elements.', lambda g: odd(g[0]), swap),
         ('If the first element is a symbol, interchange the codes of the first and last elements.', lambda g: sym(g[0]), swap),
         ('If the last element is a symbol, replace the first code with the last code.', lambda g: sym(g[4]), copy(0, 4)),
         ('If the first element is an even number, replace the last code with the first code.', lambda g: even(g[0]), copy(4, 0))],
        [('If the second and third elements are symbols, code the third element as the code of the second element.', lambda g: sym(g[1]) and sym(g[2]), copy(2, 1)),
         ('If the second and third elements are numbers, code the third element as the code of the second element.', lambda g: isn(g[1]) and isn(g[2]), copy(2, 1)),
         ('If the third element is a symbol, replace the second code with the third code.', lambda g: sym(g[2]), copy(1, 2)),
         ('If the second element is an odd number, code the third element as ©.', lambda g: odd(g[1]), star(2))],
        [('If the fourth element is an even number, code both the fourth and fifth elements as ©.', lambda g: even(g[3]), star(3, 4)),
         ('If the fourth element is a symbol, code both the fourth and fifth elements as ©.', lambda g: sym(g[3]), star(3, 4)),
         ('If the second element is odd and the fourth element is even, code the fourth element as ©.', lambda g: odd(g[1]) and even(g[3]), star(3)),
         ('If the second element is a symbol, code the fifth element as ©.', lambda g: sym(g[1]), star(4))]]
    for _ in range(4000):
        C = [r.choice(x) for x in A]
        r.shuffle(C)
        g = r.sample(items, 5)
        on = [i for i, c in enumerate(C) if c[1](g)]
        if len(on) != 1 or sum(map(sym, g)) not in (1, 2, 3):
            continue
        plain_ = [T[x] for x in g]
        right = plain_[:]
        C[on[0]][2](right)
        opts = [plain_]
        for i, c in enumerate(C):
            if i != on[0]:
                t = plain_[:]
                c[2](t)
                opts.append(t)
        for i in range(5):
            t = right[:]
            t[i] = r.choice([x for x in codes if x != t[i]])
            opts.append(t)
        w = []
        for t in opts[1:3] + r.sample(opts[3:], 5) if r.random() < .5 else opts[:3] + opts[3:]:
            s = ''.join(t)
            if s != ''.join(right) and s not in w:
                w.append(s)
        if ''.join(right) == ''.join(plain_):
            continue
        num_ = ['(i)', '(ii)', '(iii)']
        tab = '|**Number/Symbol**|' + '|'.join(items) + '|\n|**Code**|' + '|'.join(T[x] for x in items) + '|'
        return Q('A group of numbers/symbols is coded with the letter codes given in the table and the conditions that follow. If none of the conditions apply, the codes are used directly as given in the table.\n\n' + tab + '\n\nConditions:\n' +
                 '\n'.join(f'{num_[i]} {c[0]}' for i, c in enumerate(C)) + f'\n\nWhat is the code for the following group?\n{" ".join(g)}', ''.join(right), w[:3],
                 f'The direct codes are {"".join(plain_)}. Only condition {num_[on[0]]} applies to this group. After this condition the code is {"".join(right)}.')
    raise ValueError('no group found')


THEMES = [['green', 'leaf', 'branch', 'flower', 'fruit', 'seed'], ['clean', 'water', 'river', 'deep', 'flows', 'bridge'], ['train', 'leaves', 'early', 'morning', 'station', 'crowd'],
          ['brave', 'soldier', 'guards', 'border', 'night', 'snow'], ['warm', 'bread', 'butter', 'honey', 'plate', 'table'], ['farmer', 'sows', 'wheat', 'field', 'rain', 'winter'],
          ['doctor', 'visits', 'village', 'clinic', 'monday', 'nurse'], ['red', 'kite', 'flies', 'high', 'windy', 'day'], ['copper', 'wire', 'carries', 'current', 'motor', 'switch'],
          ['gold', 'ring', 'silver', 'chain', 'box', 'shop'], ['artist', 'paints', 'large', 'wall', 'bright', 'colours'], ['chess', 'match', 'ends', 'draw', 'players', 'smile']]


@writer(COD)
def word_codes(r, v):
    W = THEMES[v % len(THEMES)][:]
    r.shuffle(W)
    a, b, c, d, e, f = W
    K = []
    while len(K) < 6:
        k = r.choice('bcdfghjklmnpqrstvwxz') + r.choice('abcdefghijklmnopqrstuvwxyz')
        if k not in K and k not in ('an', 'as', 'at', 'be', 'by', 'do', 'go', 'he', 'hi', 'if', 'in', 'is', 'it', 'me', 'my', 'no', 'of', 'on', 'or', 'so', 'to', 'up', 'us', 'we'):
            K.append(k)
    T = dict(zip(W, K))
    S = [[a, b, c], [a, d, e], [b, d, f]]
    say = []
    for s in S:
        x, y = s[:], [T[z] for z in s]
        r.shuffle(x)
        r.shuffle(y)
        say.append(f'“{" ".join(x)}” is coded as “{" ".join(y)}”')
    t = r.choice([a, b, c, d, e, f])
    where = [i for i, s in enumerate(S) if t in s]
    wd = ['first', 'second', 'third']
    if len(where) == 2:
        why = f'“{t}” is the only word common to the {wd[where[0]]} and {wd[where[1]]} sentences, and “{T[t]}” is the only code common to them.'
    else:
        s = S[where[0]]
        others = [x for x in s if x != t]
        why = f'In the {wd[where[0]]} sentence, “{others[0]}” and “{others[1]}” also come in the other two sentences, so their codes are “{T[others[0]]}” and “{T[others[1]]}”. The code that is left, “{T[t]}”, stands for “{t}”.'
    head = f'In a certain code,\n{say[0]},\n{say[1]} and\n{say[2]}.\n(All the codes are two-letter codes only.)\n\n'
    if v % 2 == 0:
        o = r.sample([K_ for w_, K_ in T.items() if w_ != t], 3)
        return Q(head + f'What is the code for “{t}”?', T[t], o, why)
    o = r.sample([w_ for w_ in W if w_ != t], 3)
    return Q(head + f'What does the code “{T[t]}” stand for?', t, o, why)


# ---------------------------------------------------------------- letters, words and digits
W3 = 'ANT BAG BAT BED BIG BOX BUS CAP CAT COT COW CUP DEN DEW DIP DRY EAR EGG ELM FAN FIG FOX FUR GEM GUM HEN HUT ICE INK JAM JAR JET KEY KIT LAB LEG LID LIP LOG MAP MUG NET NIB NUT OAK OIL ORE PAN PEN PIG PIT POT RAM RAT RED RIB ROD RUG SAW SKY SUN TAP TEA TIN TOY TUB URN VAN WAX WEB WIG YAK ZIP'.split()
LONG = 'GENERATION DIRECTIONS BLACKBOARD NOTEBOOKS PASSENGERS RAILWAYS PLATFORMS MECHANICS ENGINEERS WORKSHOPS CARPENTERS ELECTRICITY TRANSPORT MACHINERY INSTRUMENT COMPRESSOR CONDUCTOR TEMPERATURE PRESSURES TURBINES GEARBOXES HYDRAULICS FURNACES LABORATORY CYLINDERS REFRIGERATE LUBRICANTS INSPECTION PRODUCTION SCHEDULES DEPARTURE COMPARTMENT SIGNALLING TELESCOPE MICROSCOPE PHOTOGRAPH NEWSPAPERS LANGUAGES MOUNTAINS WATERFALL SUNFLOWERS BUTTERFLY CROCODILE PARLIAMENT GOVERNMENT COMMITTEE DEMOCRACY SENTENCES ADJECTIVES CALCULATOR'.split()
SHORT = 'PLANET MARKET GARDEN BRIDGE CANDLE FRIEND SILVER BASKET THUNDER JOURNEY MACHINE PICTURE COUNTRY DOLPHIN BLANKET CAPTIVE SHARPEN KITCHEN FLOWER ORANGES TRUMPET HOLIDAY QUALITY WEATHER VIBRANT PLUMBER CUSHION NUMBERS CHAPTER BACKUPS'.split()
SHORT = [w for w in SHORT if len(set(w)) == len(w)]


@writer(ARR)
def between_words(r, v):
    while True:
        W = r.sample(W3, 4)
        i, j = r.sample(range(4), 2)
        p, q = r.randrange(3), r.randrange(3)
        a, b = W[i][p], W[j][q]
        n = abs(at(a) - at(b)) - 1
        if 1 <= n <= 20:
            break
    o3 = ['first', 'second', 'third']
    o4 = o3 + ['fourth']
    right_i = r.random() < .6
    ti = f'{o4[3-i]} word from the right' if right_i else f'{o4[i]} word from the left'
    tj = f'{o4[j]} word from the left' if right_i else f'{o4[3-j]} word from the right'
    lo, hi = sorted((a, b))
    mid = AZ[at(lo) + 1:at(hi)]
    return Q(f'This question is based on the following words.\n\n(Left) {"  ".join(W)} (Right)\n\nHow many letters are there in the English alphabetical order between the {o3[p]} letter of the {ti} and the {o3[q]} letter of the {tj}?', num(n),
             wrong(r, n, [n + 1, n - 1 if n > 1 else None], [1, 2, 3], low=-1),
             f'The {o3[p]} letter of {W[i]} is {a} and the {o3[q]} letter of {W[j]} is {b}. Between {lo} and {hi} there are {n} letter{"s" if n > 1 else ""}' + (f': {", ".join(mid)}.' if n <= 8 else f', from {mid[0]} to {mid[-1]}.'))


@writer(ARR)
def vowel_shift(r, v):
    say = {1: 'the letter immediately following it', -1: 'the letter immediately preceding it', 2: 'the second letter following it', -2: 'the second letter preceding it'}
    kind = [0, 1, 0, 1, 2][v % 5]
    for _ in range(5000):
        w = r.choice(LONG)
        a, b = r.choice([1, -1, 2, -2]), r.choice([1, -1, 2, -2])
        if a == b or not 8 <= len(w) <= 11:
            continue
        pos = [at(c) + (a if c in VOW else b) for c in w]
        if min(pos) < 0 or max(pos) > 25:
            continue
        t = ''.join(AZ[p] for p in pos)
        cnt = {c: t.count(c) for c in t}
        two = [c for c in cnt if cnt[c] == 2]
        more = [c for c in cnt if cnt[c] > 2]
        if kind == 1 and two:
            g = r.choice(two)
            rest = [c for c in cnt if cnt[c] != 2] + [c for c in w if c not in cnt]
            rest = list(dict.fromkeys(rest))
            if len(rest) >= 3:
                return Q(f'Each vowel in the word {w} is changed to {say[a]} in the English alphabetical order, and each consonant is changed to {say[b]} in the English alphabetical order. Which of the following letters will appear exactly twice in the group of letters thus formed?', g, r.sample(rest, 3),
                         f'The new group of letters is {t}. In it {g} comes exactly twice.' + (f' ({", ".join(c for c in two if c != g)} also come{"s" if len(two) == 2 else ""} twice, but {"it is" if len(two) == 2 else "they are"} not among the options.)' if len(two) > 1 else ''))
        if kind == 0 and 1 <= len(two) <= 4:
            g, o = count_options(r, len(two), 0, 5)
            return Q(f'Each vowel in the word {w} is changed to {say[a]} in the English alphabetical order, and each consonant is changed to {say[b]} in the English alphabetical order. How many letters will appear exactly twice in the group of letters thus formed?', g, o,
                     f'The new group of letters is {t}. {"The letters that come" if len(two) > 1 else "The letter that comes"} exactly twice {"are" if len(two) > 1 else "is"} {", ".join(two)}. So the answer is {g.lower()}.' + (f' ({", ".join(more)} come{"s" if len(more) == 1 else ""} more than twice.)' if more else ''))
        if kind == 2 and len(two) + len(more) in (2, 3, 4):
            n = len(two) + len(more)
            g, o = count_options(r, n, 0, 5)
            return Q(f'Each vowel in the word {w} is changed to {say[a]} in the English alphabetical order, and each consonant is changed to {say[b]} in the English alphabetical order. How many letters will appear more than once in the group of letters thus formed?', g, o,
                     f'The new group of letters is {t}. The letters that come more than once are {", ".join(two + more)}. So the answer is {g.lower()}.')
    raise ValueError('no word')


@writer(ARR)
def same_place(r, v):
    if v % 2 == 0:
        for _ in range(3000):
            n = r.choice([7, 8])
            s = ''.join(r.sample('123456789', n))
            t = ''.join(sorted(s))
            k = [a for a, b in zip(s, t) if a == b]
            if len(k) <= 4 and r.random() < [.15, .5, 1, 1, .8][len(k)]:
                break
        g, o = count_options(r, len(k), 0, 4)
        return Q(f'Each of the digits in the number {s} is arranged in ascending order from left to right. The position of how many digits will remain unchanged?', g, o,
                 f'Given: {" ".join(s)}. In ascending order: {" ".join(t)}. ' + (f'Only {", ".join(k)} stay{"s" if len(k) == 1 else ""} at the same place.' if k else 'No digit stays at the same place.'))
    for _ in range(3000):
        w = r.choice(SHORT)
        t = ''.join(sorted(w))
        k = [a for a, b in zip(w, t) if a == b]
        if len(k) <= 4 and r.random() < [.4, .7, 1, 1, 1][len(k)]:
            break
    g, o = count_options(r, len(k), 0, 4)
    return Q(f'Each letter of the word {w} is arranged in the English alphabetical order from left to right. The position of how many letters will remain unchanged?', g, o,
             f'Given: {" ".join(w)}. In alphabetical order: {" ".join(t)}. ' + (f'Only {", ".join(k)} stay{"s" if len(k) == 1 else ""} at the same place.' if k else 'No letter stays at the same place.'))


@writer(ARR)
def digits_changed(r, v):
    for _ in range(5000):
        n = 7
        s = [r.randint(1, 9) for _ in range(n)]
        a, b = r.choice([1, 2, 3, -1]), r.choice([1, 2, 3, -1, -2])
        t = [x + (a if x % 2 else b) for x in s]
        if min(t) >= 0 and max(t) <= 9 and len(set(s)) >= 6 and a != b and (a > 0 or b > 0):
            break
    i, j = r.randint(0, 2), r.randint(0, 2)
    o3 = ['first', 'second', 'third']
    val = t[i] + t[n - 1 - j]
    say = lambda k: f'{abs(k)} is {"added to" if k > 0 else "subtracted from"}'
    return Q(f'If {say(a)} each odd digit and {say(b)} each even digit in the number {"".join(map(str, s))}, what will be the sum of the digits that are {o3[i]} from the left and {o3[j]} from the right in the new number thus formed?', num(val),
             wrong(r, val, [s[i] + s[n - 1 - j] if s[i] + s[n - 1 - j] != val else None], [1, 2, 3]),
             f'The new number is {"".join(map(str, t))}. The digit {o3[i]} from the left is {t[i]} and the digit {o3[j]} from the right is {t[n-1-j]}. Their sum is {t[i]} + {t[n-1-j]} = {val}.')


@writer(ARR)
def sorted_word(r, v):
    o4 = ['first', 'second', 'third', 'fourth']
    if v % 2 == 0:
        while True:
            w = r.choice(SHORT)
            t = ''.join(sorted(w))
            i, j = r.choice([0, 1, 2]), r.choice([0, 1, 2])
            a, b = t[i], t[len(w) - 1 - j]
            n = at(b) - at(a) - 1
            if 1 <= n <= 18 and (i, j) != (0, 0):
                break
        return Q(f'All the letters of the word {w} are arranged in the English alphabetical order. How many letters are there in the English alphabetical order between the letter that is {o4[i]} from the left and the letter that is {o4[j]} from the right in the new letter-cluster thus formed?', num(n),
                 wrong(r, n, [n + 1, n - 1 if n > 1 else None], [1, 2, 3], low=-1),
                 f'The new letter-cluster is {t}. The letters are {a} and {b}. Between them there are {n} letter{"s" if n > 1 else ""}.')
    while True:
        w = r.choice(SHORT)
        d = r.choice([1, -1, 2])
        p = [at(c) + d for c in w]
        if min(p) >= 0 and max(p) <= 25:
            break
    t = ''.join(sorted(AZ[x] for x in p))
    say = {1: 'the letter immediately succeeding it', -1: 'the letter immediately preceding it', 2: 'the second letter succeeding it'}[d]
    i = r.choice([1, 2, 3])
    side = r.choice(['left', 'right'])
    g = t[i] if side == 'left' else t[-1 - i]
    return Q(f'Each letter of the word {w} is changed to {say} in the English alphabetical order, and then all the letters thus formed are arranged in the English alphabetical order. Which letter will be {o4[i]} from the {side} in the new letter-cluster?', g,
             r.sample([c for c in t if c != g], 3), f'The changed letters are {"".join(AZ[x] for x in p)}. In alphabetical order they are {t}. The letter {o4[i]} from the {side} is {g}.')


# ---------------------------------------------------------------- symbol series
SYM2 = ['@', '#', '%', '&', '+', '*', '=', '£', '€', 'Ω', 'λ', 'σ']


def mixed_series(r, n, share=.5, other=None):
    return [r.choice(SYM2) if r.random() < share else (other or AZ)[r.randrange(len(other or AZ))] for _ in range(n)]


@writer(SEQ)
def neighbours(r, v):
    """How many symbols/letters are preceded by ... and followed by ..."""
    num_ = v % 4 == 3
    while True:
        s = mixed_series(r, 22) if not num_ else [x for i in range(10) for x in (r.choice('123456789'), r.choice(SYM2))] + [r.choice('123456789')]
        if any(a == b for a, b in zip(s, s[1:])):
            continue
        is_l = lambda c: c.isalpha() and c in AZ
        is_s = lambda c: c in SYM2
        if num_:
            od, ev = (lambda c: c in '13579'), (lambda c: c in '2468')
            a, b = r.choice([(od, ev), (ev, od), (od, od), (ev, ev)])
            nm = lambda f: 'an odd number' if f is od else 'an even number'
            hit = [i for i in range(1, len(s) - 1) if is_s(s[i]) and a(s[i - 1]) and b(s[i + 1])]
            what, tail = 'symbols', f'immediately preceded by {nm(a)} and also immediately followed by {nm(b)}'
        else:
            x, a, b = (r.choice([is_l, is_s]) for _ in range(3))
            nm = lambda f: 'a letter' if f is is_l else 'a symbol'
            hit = [i for i in range(1, len(s) - 1) if x(s[i]) and a(s[i - 1]) and b(s[i + 1])]
            what, tail = ('letters' if x is is_l else 'symbols'), f'immediately preceded by {nm(a)} and also immediately followed by {nm(b)}'
        if 1 <= len(hit) <= 5:
            break
    g, o = count_options(r, len(hit), 0, 6)
    kind = 'number, symbol' if num_ else 'letter, symbol'
    return Q(f'Refer to the following {kind} series and answer the question. Counting is to be done from left to right only.{" All the numbers are single-digit numbers." if num_ else ""}\n\n(Left) {" ".join(s)} (Right)\n\nHow many such {what} are there, each of which is {tail}?', g, o,
             f'The groups of three that fit are: {"; ".join(" ".join(s[i-1:i+2]) for i in hit)}. So there {"are" if len(hit) > 1 else "is"} {g.lower()} such {what if len(hit) > 1 else what[:-1]}.')


@writer(SEQ)
def after_dropping(r, v):
    o = ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth']
    drop_letters = v % 2 == 0
    while True:
        s = mixed_series(r, 22)
        left = [c for c in s if (c in SYM2) == drop_letters]
        k = r.randint(4, 8)
        if len(left) < k + 1 or any(a == b for a, b in zip(s, s[1:])):
            continue
        side = r.choice(['left', 'right'])
        g = left[k - 1] if side == 'left' else left[-k]
        rest = [c for c in dict.fromkeys(left) if c != g]
        if len(rest) >= 3:
            break
    return Q(f'Refer to the following letter, symbol series and answer the question.\n\n(Left) {" ".join(s)} (Right)\n\nIf all the {"letters" if drop_letters else "symbols"} are dropped from the series, which of the following will be {o[k]} from the {side}?', g, r.sample(rest, 3),
             f'After dropping the {"letters" if drop_letters else "symbols"}, the series is {" ".join(left)}. The {o[k]} from the {side} is {g}.')


# ---------------------------------------------------------------- mathematical operations
def evaluate(tokens):
    """Numbers and signs with the usual order of operations, exact."""
    t = list(tokens)
    i = 1
    while i < len(t):
        if t[i] in '×÷':
            t[i - 1:i + 2] = [Fr(t[i - 1]) * t[i + 1] if t[i] == '×' else Fr(t[i - 1]) / t[i + 1]]
        else:
            i += 2
    x = Fr(t[0])
    for i in range(1, len(t), 2):
        x = x + t[i + 1] if t[i] == '+' else x - t[i + 1]
    return x


def sum_line(r):
    """A line of five numbers with one of each sign, whole at every step. Returns the real tokens."""
    while True:
        d = r.randint(2, 15)
        q = r.randint(4, 48)
        a, b, c = r.randint(4, 25), r.randint(3, 12), r.randint(9, 90)
        forms = [[d * q, '÷', d, '+', a, '×', b, '−', c], [a, '×', b, '−', d * q, '÷', d, '+', c], [c, '+', d * q, '÷', d, '−', a, '×', b], [a, '×', b, '+', d * q, '÷', d, '−', c]]
        t = r.choice(forms)
        x = evaluate(t)
        if 5 <= x <= 400 and x.denominator == 1 and d * q > 30:
            return t, int(x)


def line(t):
    return ' '.join(str(x) for x in t)


def work(t):
    """18 + 3 = 21 style explanation: products first."""
    out, i, s = [], 1, list(t)
    while i < len(s):
        if s[i] in '×÷':
            val = Fr(s[i - 1]) * s[i + 1] if s[i] == '×' else Fr(s[i - 1]) / s[i + 1]
            out.append(f'{s[i-1]} {s[i]} {s[i+1]} = {num(val)}')
            s[i - 1:i + 2] = [val.numerator if val.denominator == 1 else val]
        else:
            i += 2
    return ' and '.join(out) + f'. Then {line(s)} = {num(evaluate(s))}.'


@writer(OPR)
def letter_signs(r, v):
    t, x = sum_line(r)
    L = ['A', 'B', 'C', 'D'] if v % 2 == 0 else r.choice([['P', 'Q', 'R', 'S'], ['K', 'L', 'M', 'N'], ['W', 'X', 'Y', 'Z']])
    signs = ['÷', '×', '+', '−'] if v % 2 == 0 else r.sample(['÷', '×', '+', '−'], 4)
    M_ = dict(zip(signs, L))
    return Q(f'If {", ".join(f"‘{L[i]}’ stands for ‘{signs[i]}’" for i in range(3))} and ‘{L[3]}’ stands for ‘{signs[3]}’, what will come in place of the question mark (?) in the following equation?\n\n{line(M_.get(z, z) for z in t)} = ?', num(x),
             wrong(r, x, [], [2, 4, 6, 9]), f'With the signs put in: {line(t)}. First {work(t)}')


@writer(OPR)
def changed_signs(r, v):
    while True:
        p = r.sample('+−×÷', 4)
        if all(a != b for a, b in zip('+−×÷', p)):
            break
    M_ = dict(zip('+−×÷', p))                       # '+' means p[0]
    back = {y: x for x, y in M_.items()}
    t, x = sum_line(r)
    shown = [back.get(z, z) if isinstance(z, str) else z for z in t]
    return Q(f'If {", ".join(f"‘{a}’ means ‘{b}’" for a, b in list(M_.items())[:3])} and ‘÷’ means ‘{M_["÷"]}’, what will come in place of the question mark (?) in the following equation?\n\n{line(shown)} = ?', num(x),
             wrong(r, x, [], [2, 3, 5, 8]), f'With the real signs: {line(t)}. First {work(t)}')


@writer(OPR)
def swapped_signs(r, v):
    M_ = {'+': '−', '−': '+', '×': '÷', '÷': '×'}
    t, x = sum_line(r)
    return Q(f'What will come in place of the question mark (?) in the following equation, if ‘+’ and ‘−’ are interchanged and ‘×’ and ‘÷’ are interchanged?\n\n{line(M_.get(z, z) for z in t)} = ?', num(x),
             wrong(r, x, [], [2, 3, 5, 8]), f'After interchanging the signs: {line(t)}. First {work(t)}')


# ---------------------------------------------------------------- blood relations
MALE, FEMALE = 'm', 'f'
SAYS = {  # relation: (kind, sex of A, sex of B)
    'father': ('parent', MALE, None), 'mother': ('parent', FEMALE, None), 'son': ('child', MALE, None), 'daughter': ('child', FEMALE, None),
    'brother': ('sib', MALE, None), 'sister': ('sib', FEMALE, None), 'wife': ('spouse', FEMALE, MALE), 'husband': ('spouse', MALE, FEMALE)}


class Family:
    """Facts 'A is the <relation> of B', closed under the usual rules. bad is True when they do not fit together."""

    def __init__(self, facts):
        self.sex, self.par, self.sp, self.sib, self.bad = {}, {}, {}, {}, False
        P = list(dict.fromkeys(x for a, _, b in facts for x in (a, b)))
        for p in P:
            self.sex[p], self.par[p], self.sp[p], self.sib[p] = None, set(), None, set()
        for a, rel, b in facts:
            kind, sa, sb = SAYS[rel]
            self.set_sex(a, sa), self.set_sex(b, sb)
            if kind == 'parent':
                self.par[b].add(a)
            elif kind == 'child':
                self.par[a].add(b)
            elif kind == 'sib':
                self.sib[a].add(b), self.sib[b].add(a)
            else:
                self.marry(a, b)
        old = None
        while old != repr((self.sex, self.par, self.sp, self.sib)) and not self.bad:
            old = repr((self.sex, self.par, self.sp, self.sib))
            for p in P:
                for q in list(self.sib[p]):
                    self.sib[p] |= self.sib[q] - {p}
                    self.par[p] |= self.par[q]
                for q in P:
                    if q != p and self.par[p] & self.par[q]:
                        self.sib[p].add(q), self.sib[q].add(p)
                    if self.sp[p] in self.par[q] and self.sp[p]:
                        self.par[q].add(p)
                if len(self.par[p]) > 2 or p in self.par[p]:
                    self.bad = True
                if len(self.par[p]) == 2:
                    self.marry(*self.par[p])
            for p in P:
                if self.sp[p] and self.sp[p] in self.sib[p] | self.par[p]:
                    self.bad = True
                if self.sib[p] & self.par[p]:
                    self.bad = True

    def set_sex(self, p, s):
        if s:
            if self.sex[p] and self.sex[p] != s:
                self.bad = True
            self.sex[p] = s

    def marry(self, a, b):
        for x, y in ((a, b), (b, a)):
            if self.sp[x] not in (None, y):
                self.bad = True
            self.sp[x] = y
        for x, y in ((a, b), (b, a)):
            if self.sex[x]:
                self.set_sex(y, FEMALE if self.sex[x] == MALE else MALE)

    def edges(self, p):
        w = lambda q, a, b: (q, a if self.sex[q] == MALE else b if self.sex[q] == FEMALE else None)
        for q in self.par[p]:
            yield w(q, 'father', 'mother')
        if self.sp[p]:
            yield w(self.sp[p], 'husband', 'wife')
        for q in self.par:
            if p in self.par[q]:
                yield w(q, 'son', 'daughter')
        for q in self.sib[p]:
            yield w(q, 'brother', 'sister')

    def ways(self, y, x, n=4):
        """All ways to say who x is for y, shortest first."""
        out = []

        def go(p, path, seen):
            if p == x:
                out.append(path)
                return
            if len(path) < n:
                for q, name in self.edges(p):
                    if q not in seen:
                        go(q, path + [name], seen | {q})
        go(y, [], {y})
        return sorted(out, key=len)


def label(path):
    s = "'s ".join(path)
    return s[0].upper() + s[1:]


FLIP = {'father': 'mother', 'mother': 'father', 'son': 'daughter', 'daughter': 'son', 'brother': 'sister', 'sister': 'brother', 'wife': 'husband', 'husband': 'wife'}
COMMON = [['brother', 'wife'], ['wife', 'sister'], ['wife', 'brother'], ['sister', 'husband'], ['son', 'wife'], ['daughter', 'husband'], ['father', 'father'], ['father', 'mother'], ['mother', 'father'], ['mother', 'mother'],
          ['father', 'brother'], ['mother', 'brother'], ['father', 'sister'], ['mother', 'sister'], ['brother', 'son'], ['sister', 'son'], ['brother', 'daughter'], ['sister', 'daughter'], ['son', 'son'], ['son', 'daughter'],
          ['daughter', 'son'], ['daughter', 'daughter'], ['wife', 'father'], ['wife', 'mother'], ['husband', 'father'], ['husband', 'mother'], ['husband', 'brother'], ['husband', 'sister']]


def sensible(path):
    up, down, side = ('father', 'mother'), ('son', 'daughter'), ('brother', 'sister')
    for a, b in zip(path, path[1:]):
        if b == 'wife' and a not in ('son', 'brother') or b == 'husband' and a not in ('daughter', 'sister'):
            return False
        if a in up and b in down or a in down and b in up + side or a in side and b in up + side or a in ('wife', 'husband') and b in down:
            return False
    return True


def chain(r, rels, n, people):
    """A chain of n facts through the people in order: p0 rel p1, p1 rel p2 ..."""
    return [(people[i], r.choice(rels), people[i + 1]) for i in range(n)]


def relation(r, rels, n, people, size, free, order=None):
    """Facts whose ends have one clear relation of the wanted size. free: a fact may be turned round."""
    for _ in range(20000):
        f = []
        for a, rel, b in chain(r, rels, n, people):
            f.append((b, rel, a) if free and r.random() < .5 else (a, rel, b))
        fam = Family(f)
        if fam.bad or len({x[1] for x in f}) < min(3, n):
            continue
        x, y = people[0], people[n]
        if free and r.random() < .5:
            x, y = y, x
        W = fam.ways(y, x)
        if not W or len(W[0]) not in size or None in W[0]:
            continue
        if len([w for w in W if len(w) == len(W[0])]) != 1 or not sensible(W[0]):
            continue
        true = {label(w) for w in W if None not in w}
        # three wrong labels: one step changed first, then common ones
        g = W[0]
        cand = []
        for i in range(len(g)):
            t = g[:]
            t[i] = FLIP[t[i]]
            cand.append(t)
        t = [FLIP[z] if z in ('father', 'mother', 'brother', 'sister') else z for z in g]
        cand.append(t)
        for i in range(len(g)):                     # two steps changed
            t = cand[i][:]
            t[(i + 1) % len(g)] = FLIP[t[(i + 1) % len(g)]]
            cand.append(t)
        cand = [c for c in cand if sensible(c)]
        r.shuffle(cand)
        pool = [c for c in COMMON if len(c) == len(g)] if len(g) < 3 else [c + [z] for c in COMMON for z in ('son', 'daughter', 'wife', 'husband') if sensible(c + [z]) and c[0] == g[0]]
        r.shuffle(pool)
        o = []
        for c in cand[:2] + pool[:1] + cand[2:] + pool[1:]:
            s = label(c)
            if s not in o and s not in true and not ('wife' in c[:1] and fam.sex[y] == FEMALE) and not ('husband' in c[:1] and fam.sex[y] == MALE):
                o.append(s)
        if len(o) >= 3:
            return f, x, y, g, o[:3], fam
    raise ValueError('no relation')


def good_path(fam, y, x, path):
    """The persons on the path, checked step by step."""
    def go(p, i, seen):
        if i == len(path):
            return [] if p == x else None
        for q, n in fam.edges(p):
            if n == path[i] and q not in seen:
                t = go(q, i + 1, seen | {q})
                if t is not None:
                    return [(q, n, p)] + t
        return None
    return go(y, 0, {y})


@writer(BLO)
def plain_family(r, v):
    n = 4
    if v % 2 == 0:
        P = r.sample([c for c in AZ if c not in 'IO'], n + 1)
    else:
        boys, girls = [['Aman', 'Rohan', 'Vikram', 'Arjun', 'Deepak', 'Sunil', 'Mohit', 'Karan'], ['Neha', 'Priya', 'Kavya', 'Pooja', 'Meera', 'Ritu', 'Anita', 'Seema']]
    for _ in range(300):
        if v % 2:
            P = [f'#{i}' for i in range(n + 1)]
        try:
            f, x, y, g, o, fam = relation(r, ['father', 'mother', 'son', 'daughter', 'brother', 'sister', 'wife'], n, P, (2, 3), True)
        except ValueError:
            continue
        if v % 2:                                   # names that fit the sex of each person; all must be known
            if any(fam.sex[p] is None for p in P):
                continue
            b, c = r.sample(boys, len(boys)), r.sample(girls, len(girls))
            M_ = {p: (b.pop() if fam.sex[p] == MALE else c.pop()) for p in P}
            f = [(M_[a], q, M_[b_]) for a, q, b_ in f]
            fam = Family(f)
            x, y = M_[x], M_[y]
        st = good_path(fam, y, x, g)
        if st is None or any(a == b for a, b in [(x, y)]):
            continue
        r.shuffle(f) if v % 4 == 2 else None
        text = ' '.join(f'{a} is the {q} of {b}.' for a, q, b in f)
        return Q(f'{text} How is {x} related to {y}?', label(g), o, ', '.join(f'{a} is the {q} of {b}' for a, q, b in st[:-1]) + f' and {st[-1][0]} is the {st[-1][1]} of {st[-1][2]}. So {x} is the {label(g)[0].lower() + label(g)[1:]} of {y}.')
    raise ValueError('no family')


@writer(BLO)
def coded_family(r, v):
    n = r.choice([3, 4, 4])
    signs = r.sample(['+', '−', '×', '÷', '@', '#', '%', '&', '=', '^', '~', '¥', '√'], 5)
    for _ in range(400):
        rels = r.sample(['father', 'mother', 'son', 'daughter', 'brother', 'sister', 'wife'], r.choice([4, 4, 5]))
        P = r.sample([c for c in AZ if c not in 'IOAB'], n + 1)
        try:
            f, x, y, g, o, fam = relation(r, rels, n, P, (2, 3), False)
        except ValueError:
            continue
        st = good_path(fam, y, x, g)
        if st is None:
            continue
        code = dict(zip(rels, signs))
        used = {q for _, q, _ in f}
        if len(used) < 3:
            continue
        text = ',\n'.join(f'‘A {code[q]} B’ means ‘A is the {q} of B’' for q in rels)
        expr = ' '.join([f[0][0]] + [z for a, q, b in f for z in (code[q], b)])
        return Q(f'In a certain code language,\n{text}.\n\nBased on the above, how is {x} related to {y}, if ‘{expr}’?', label(g), o,
                 f'{", ".join(f"{a} is the {q} of {b}" for a, q, b in f)}. So ' + ', '.join(f'{a} is the {q} of {b}' for a, q, b in st[:-1]) + f' and {st[-1][0]} is the {st[-1][1]} of {st[-1][2]}. {x} is the {label(g)[0].lower() + label(g)[1:]} of {y}.')
    raise ValueError('no code')


# ---------------------------------------------------------------- direction
@writer(DIR)
def two_drivers(r, v):
    D = [('north', 0, 1), ('east', 1, 0), ('south', 0, -1), ('west', -1, 0)]
    turn = {'right': 1, 'left': -1}
    slant = v % 4 == 3
    while True:
        gap = r.randint(10, 90)
        down = r.randint(9, 48)
        east1, east2 = r.choice([1, 3]), r.choice([1, 3])
        legs = []
        for start, first in ((0, east1), (gap, east2)):
            a, c = r.randint(4, 36), r.randint(3, 30)
            d = first
            x, y = start + D[d][1] * a, 0
            # both go south: a right turn from east, a left turn from west
            t1 = 'right' if d == 1 else 'left'
            d = (d + turn[t1]) % 4
            b = down if not (slant and start) else down + r.choice([3, 4, 5, 6, 8, 9, 12, 15])
            y -= b
            t2 = r.choice(['left', 'right'])
            d = (d + turn[t2]) % 4
            x += D[d][1] * c
            legs.append((a, first, t1, b, t2, c, x, y, d))
        dx, dy = abs(legs[0][6] - legs[1][6]), abs(legs[0][7] - legs[1][7])
        s = isqrt(dx * dx + dy * dy)
        if (not slant and 2 <= dx <= 25 and dy == 0) or (slant and dx and dy and s * s == dx * dx + dy * dy and s <= 30):
            break
    p, q = names(r, 2)
    def way(n, a, b, leg):
        return f'{n} starts from {a} and drives {leg[0]} km towards the {D[leg[1]][0]}, then takes a {leg[2]} turn and drives {leg[3]} km, and finally takes a {leg[4]} turn, drives {leg[5]} km and stops at point {b}.'
    where = lambda leg: f'{abs(leg[6])} km {"east" if leg[6] > 0 else "west"} and {-leg[7]} km south of A' if leg[6] else f'exactly {-leg[7]} km south of A'
    return Q(f'{way(p, "point A", "B", legs[0])} {way(q, f"point P, which is {gap} km east of point A,", "Q", legs[1])} What is the shortest distance between point Q and point B? (All turns are 90-degree turns only.)', f'{s} km',
             wrong(r, s, [dx + dy if slant else None], [1, 2, 3], fmt=lambda z: f'{z} km'),
             f'Measure from A. B is {where(legs[0])}. Q is {where(legs[1])}. ' +
             (f'The distance = $\\sqrt{{{dx}^2 + {dy}^2}}$ = {s} km.' if slant else f'Both points are on the same east–west line, so the distance = {s} km.'))


# ---------------------------------------------------------------- ranking
@writer(RNK)
def in_a_row(r, v):
    k = v % 5
    a, b = names(r, 2)
    if k == 0:
        x, y = r.randint(8, 39), r.randint(24, 68)
        return Q(f'{a} ranked {nth(x)} from the top and {nth(y)} from the bottom in a class. How many students are there in the class?', num(x + y - 1), wrong(r, x + y - 1, [x + y, x + y + 1, x + y - 2], [3, 5]),
                 f'Total = rank from the top + rank from the bottom − 1 = {x} + {y} − 1 = {x+y-1}.')
    if k == 1 or k == 4:
        N, x, y = r.randint(55, 110), r.randint(6, 40), r.randint(6, 40)
        while N - x - y < 6:
            N += 7
        n = N - x - y
        return Q(f'All {N} people are standing in a row facing north. {a} is {nth(x)} from the left end and {b} is {nth(y)} from the right end. How many people are there between {a} and {b}?', num(n), wrong(r, n, [n + 1, n - 1], [2, 3]),
                 f'{x} people are counted up to {a} from the left and {y} people up to {b} from the right. Between them there are {N} − ({x} + {y}) = {n} people.')
    if k == 2:
        N = r.randint(40, 75)
        x = r.randint(14, N - 14)
        d = r.randint(4, 12)
        side = r.choice(['left', 'right'])
        pos = x - d if side == 'left' else x + d
        g = N - pos + 1
        return Q(f'In a row of {N} people facing north, {a} is {nth(x)} from the left end. If {b} is {nth(d)} to the {side} of {a}, what is the position of {b} from the right end of the row?', nth(g), wrong(r, g, [g - 1, g + 1, pos if pos != g else None], [2, 3], fmt=nth),
                 f'{b} is {x} {"−" if side == "left" else "+"} {d} = {nth(pos)} from the left end. From the right end it is {N} − {pos} + 1 = {nth(g)}.')
    N = r.randint(45, 80)
    n = r.randint(4, 12)
    y = r.randint(12, N - 20)                        # from the right
    yl = N - y + 1
    x = yl + n + 1                                   # x from the left is beyond y
    if x > N:
        x = yl - n - 1
        return in_a_row(r, 2)
    return Q(f'In a row of {N} people facing north, {a} is {nth(x)} from the left end and {b} is {nth(y)} from the right end. How many people are there between {a} and {b}?', num(n), wrong(r, n, [n + 1, n + 2, n - 1], [3, 4]),
             f'{b} is {N} − {y} + 1 = {nth(yl)} from the left end. {a} is {nth(x)} from the left end. Between them there are {x} − {yl} − 1 = {n} people. (Here the two places overlap, so {x} + {y} is more than {N}.)')


# ---------------------------------------------------------------- orders and puzzles
class Order:
    """All orders of the people; a clue is (text, test on a dict person -> place, kind)."""

    def __init__(self, people, ring=False):
        self.people = people
        if ring:
            self.all = [dict(zip((people[0],) + p, range(len(people)))) for p in permutations(people[1:])]
        else:
            self.all = [dict(zip(p, range(len(people)))) for p in permutations(people)]

    def fits(self, clues):
        return [a for a in self.all if all(c[1](a) for c in clues)]


def pick_clues(r, O, sol, cands, low=4, high=6, limit=None, tries=60):
    """A small set of true clues that leaves only the one order."""
    cands = [c for c in cands if c[1](sol)]
    for _ in range(tries):
        r.shuffle(cands)
        left, use = O.all, []
        for c in cands:
            if limit and any(sum(u[2] == k for u in use) >= n for k, n in limit.items() if c[2] == k):
                continue
            now = [a for a in left if c[1](a)]
            if len(now) < len(left):
                left, use = now, use + [c]
            if len(left) == 1:
                break
            if len(use) > high + 2:
                break
        if len(left) != 1:
            continue
        for c in use[:]:                            # drop clues that are not needed
            if len(use) > low and len(O.fits([u for u in use if u is not c])) == 1:
                use.remove(c)
        if low <= len(use) <= high and len({u[2] for u in use}) >= 3:
            return use
    return None


def only(n, one, many):
    return f'Only {WORDS[n].lower()} {one if n == 1 else many}'


def puzzle(r, people, ring, clues_of, ask_of, head, tell, low, high, limit=None):
    O = Order(people, ring)
    for _ in range(200):
        sol = r.choice(O.all)
        use = pick_clues(r, O, sol, clues_of(r, people, sol), low, high, limit)
        if not use:
            continue
        for q, f in ask_of(r, people, sol):
            g = f(sol)
            if any(len({f(a) for a in O.fits([c])}) == 1 for c in use):
                continue                            # one clue alone gives the answer
            if isinstance(g, int):
                if not 0 <= g <= len(people) - 2:
                    continue
                R, W = count_options(r, g, 0, min(5, len(people) - 2))
            else:
                R, W = g, r.sample([p for p in people if p != g], 3)
            return Q(head + ' '.join(c[0] for c in use) + '\n\n' + q, R, W, tell(sol, use) + f' So the answer is {R if isinstance(g, str) else R.lower()}.')
    raise ValueError('no puzzle')


@writer(RNK)
def marks_order(r, v):
    people = r.sample(r.choice([list('ABUVYZ'), list('BCVWYZ'), list('DEKLPQ'), list('FGMNST'), list('GHKRST'), list('CDLMRX')]), 6)
    head = f'{", ".join(people[:5])} and {people[5]} each scored different marks. '

    def clues(r, P, s):                             # place 0 = highest marks
        out = []
        for a in P:
            i = s[a]
            out.append((f'{only(i, "person has", "people have")} scored more than {a}.' if i else f'No one has scored more than {a}.', lambda z, a=a, i=i: z[a] == i, 'place'))
            j = 5 - i
            out.append((f'{only(j, "person has", "people have")} scored less than {a}.' if j else f'No one has scored less than {a}.', lambda z, a=a, i=i: z[a] == i, 'place'))
            for b in P:
                if a == b:
                    continue
                if s[a] + 1 == s[b]:
                    out.append((f'{a} has scored immediately more than {b}.', lambda z, a=a, b=b: z[a] + 1 == z[b], 'next'))
                if a < b and abs(s[a] - s[b]) > 1:
                    n = abs(s[a] - s[b]) - 1
                    x, y = r.sample([a, b], 2)
                    out.append((f'{only(n, "person has", "people have")} scored between {x} and {y}.', lambda z, a=a, b=b, n=n: abs(z[a] - z[b]) == n + 1, 'between'))
                for c in P:
                    if c not in (a, b) and s[a] < s[b] < s[c]:
                        out.append((f'{b} has scored more than {c} but less than {a}.', lambda z, a=a, b=b, c=c: z[a] < z[b] < z[c], 'chain'))
        return out

    def ask(r, P, s):
        out = []
        for a in r.sample(P, 6):
            out.append((f'How many people have scored {"more" if s[a] % 2 else "less"} than {a}?', (lambda z, a=a: z[a]) if s[a] % 2 else (lambda z, a=a: 5 - z[a])))
        a, b = r.sample(P, 2)
        out.insert(r.randint(0, 3), (f'How many people have scored between {a} and {b}?', lambda z, a=a, b=b: abs(z[a] - z[b]) - 1))
        return out
    tell = lambda s, use: f'The clues leave only one order. From the highest to the lowest marks: {" > ".join(sorted(s, key=s.get))}.'
    return puzzle(r, people, False, clues, ask, head, tell, 3, 5, {'place': 2, 'chain': 1, 'next': 1})


@writer(SIT)
def six_floors(r, v):
    people = r.sample(r.choice([list('DEFWXZ'), list('MNOXYZ'), list('ABCPQR'), list('GHJKLT'), list('CEKMSV')]), 6)
    srt = sorted(people)
    head = f'{", ".join(srt[:5])} and {srt[5]} live on six different floors of the same building. The lowermost floor is numbered 1, the floor above it is numbered 2, and so on till the topmost floor, which is numbered 6.\n\n'

    def clues(r, P, s):                             # place 0 = floor 1
        out = []
        for a in P:
            f = s[a] + 1
            if f in (1, 6):
                out.append((f'{a} lives on the {"lowermost" if f == 1 else "topmost"} floor.', lambda z, a=a, f=f: z[a] + 1 == f, 'place'))
            out.append((f'{a} lives on floor number {f}.', lambda z, a=a, f=f: z[a] + 1 == f, 'place'))
            out.append((f'{a} lives on an {"odd" if f % 2 else "even"}-numbered floor.', lambda z, a=a, f=f: (z[a] + 1) % 2 == f % 2, 'parity'))
            if f in (4, 5):
                out.append((f'{only(6-f, "person lives", "people live")} above {a}.', lambda z, a=a, f=f: z[a] + 1 == f, 'place'))
            for b in P:
                if a == b:
                    continue
                if s[a] == s[b] + 1:
                    out.append((f'{a} lives immediately above {b}.', lambda z, a=a, b=b: z[a] == z[b] + 1, 'next'))
                    out.append((f'{b} lives immediately below {a}.', lambda z, a=a, b=b: z[a] == z[b] + 1, 'next'))
                if s[a] > s[b] + 1:
                    out.append((f'{a} lives on one of the floors above {b}.', lambda z, a=a, b=b: z[a] > z[b], 'above'))
                    n = s[a] - s[b] - 1
                    x, y = r.sample([a, b], 2)
                    out.append((f'{only(n, "person lives", "people live")} between {x} and {y}.', lambda z, a=a, b=b, n=n: abs(z[a] - z[b]) == n + 1, 'between'))
        return out

    def ask(r, P, s):
        out = [('Who lives on the topmost floor?', lambda z: max(z, key=z.get)), ('Who lives on the lowermost floor?', lambda z: min(z, key=z.get)), ('Who lives on floor number 4?', lambda z: next(p for p in z if z[p] == 3))]
        for _ in range(4):
            a, b = r.sample(P, 2)
            out.append((f'How many people live between {a} and {b}?', lambda z, a=a, b=b: abs(z[a] - z[b]) - 1))
            out.append((f'How many people live above {a}?', lambda z, a=a: 5 - z[a]))
        r.shuffle(out)
        return out
    tell = lambda s, use: f'The clues leave only one arrangement. From floor 6 to floor 1: {", ".join(sorted(s, key=s.get, reverse=True))}.'
    return puzzle(r, people, False, clues, ask, head, tell, 4, 5, {'place': 1, 'parity': 1, 'next': 2, 'between': 2, 'above': 1})


@writer(SIT)
def round_table(r, v):
    people = r.sample(r.choice([list('ABCDGHI'), list('RSTUGHI'), list('EFGKLMN'), list('JKLPQRS'), list('BCDMNVW')]), 7)
    srt = sorted(people)
    head = f'{", ".join(srt[:6])} and {srt[6]} are sitting around a circular table facing the centre of the table.\n\n'
    N = 7                                           # places go clockwise: the next place is to the left
    o = ['', '', 'second', 'third', 'fourth']

    def clues(r, P, s):
        out = []
        for a in P:
            for b in P:
                if a == b:
                    continue
                d = (s[a] - s[b]) % N               # a is d places to the left of b
                if d == 1:
                    out.append((f'{a} sits to the immediate left of {b}.', lambda z, a=a, b=b: (z[a] - z[b]) % N == 1, 'next'))
                    out.append((f'{b} sits to the immediate right of {a}.', lambda z, a=a, b=b: (z[a] - z[b]) % N == 1, 'next'))
                if 2 <= d <= 4:
                    out.append((f'{a} sits {o[d]} to the left of {b}.', lambda z, a=a, b=b, d=d: (z[a] - z[b]) % N == d, 'nth'))
                    out.append((f'{b} sits {o[d]} to the right of {a}.', lambda z, a=a, b=b, d=d: (z[a] - z[b]) % N == d, 'nth'))
                    n = d - 1
                    out.append((f'{only(n, "person sits", "people sit")} between {b} and {a} when counted from the left of {b}.', lambda z, a=a, b=b, d=d: (z[a] - z[b]) % N == d, 'count'))
                    out.append((f'{only(n, "person sits", "people sit")} between {a} and {b} when counted from the right of {a}.', lambda z, a=a, b=b, d=d: (z[a] - z[b]) % N == d, 'count'))
                    if d > 1 and a < b:
                        out.append((f'{a} is not an immediate neighbour of {b}.', lambda z, a=a, b=b: (z[a] - z[b]) % N not in (1, 6), 'not'))
                for c in P:
                    if b < c and c != a and {(s[b] - s[a]) % N, (s[c] - s[a]) % N} == {1, 6}:
                        out.append((f'{a} is an immediate neighbour of both {b} and {c}.', lambda z, a=a, b=b, c=c: {(z[b] - z[a]) % N, (z[c] - z[a]) % N} == {1, 6}, 'both'))
        return out

    def ask(r, P, s):
        out = []
        for _ in range(8):
            a, b = r.sample(P, 2)
            side = r.choice(['left', 'right'])
            out.append((f'How many people sit between {a} and {b} when counted from the {side} of {a}?', (lambda z, a=a, b=b: (z[b] - z[a]) % N - 1) if side == 'left' else (lambda z, a=a, b=b: (z[a] - z[b]) % N - 1)))
        return out

    def tell(s, use):
        L = sorted(s, key=s.get)
        return f'The clues leave only one arrangement. Starting from {L[0]} and going to the left (clockwise), the order is {", ".join(L)}.'
    return puzzle(r, people, True, clues, ask, head, tell, 4, 5, {'nth': 2, 'count': 2, 'next': 1, 'both': 1, 'not': 1})


@writer(SIT)
def row_of_seven(r, v):
    people = r.sample(r.choice([list('DEFGUVW'), list('JKLMRST'), list('ABCXYZP'), list('HKMNQTV')]), 7)
    srt = sorted(people)
    head = f'Seven people, {", ".join(srt[:6])} and {srt[6]}, are sitting in a row facing north.\n\n'
    o = ['', '', 'second', 'third', 'fourth']

    def clues(r, P, s):                             # place 0 = left end
        out = []
        for a in P:
            i = s[a]
            if i in (0, 6):
                out.append((f'{a} sits at the extreme {"left" if i == 0 else "right"} end of the row.', lambda z, a=a, i=i: z[a] == i, 'place'))
                out.append((f'No one sits to the {"left" if i == 0 else "right"} of {a}.', lambda z, a=a, i=i: z[a] == i, 'place'))
            if 1 <= i <= 3:
                out.append((f'{a} sits {o[i+1]} from the left end of the row.', lambda z, a=a, i=i: z[a] == i, 'place'))
                out.append((f'{only(i, "person sits", "people sit")} to the left of {a}.', lambda z, a=a, i=i: z[a] == i, 'place'))
            if 3 <= i <= 5:
                out.append((f'{a} sits {o[7-i]} from the right end of the row.', lambda z, a=a, i=i: z[a] == i, 'place'))
                out.append((f'{only(6-i, "person sits", "people sit")} to the right of {a}.', lambda z, a=a, i=i: z[a] == i, 'place'))
            for b in P:
                if a == b:
                    continue
                if s[a] + 1 == s[b]:
                    out.append((f'{a} sits to the immediate left of {b}.', lambda z, a=a, b=b: z[a] + 1 == z[b], 'next'))
                    out.append((f'{b} sits to the immediate right of {a}.', lambda z, a=a, b=b: z[a] + 1 == z[b], 'next'))
                if a < b and abs(s[a] - s[b]) > 1:
                    n = abs(s[a] - s[b]) - 1
                    x, y = r.sample([a, b], 2)
                    out.append((f'{only(n, "person sits", "people sit")} between {x} and {y}.', lambda z, a=a, b=b, n=n: abs(z[a] - z[b]) == n + 1, 'between'))
                    out.append((f'{x} is not an immediate neighbour of {y}.', lambda z, a=a, b=b: abs(z[a] - z[b]) != 1, 'not'))
        return out

    def ask(r, P, s):
        out = [(f'Who sits at the extreme {t} end of the row?', (lambda z: min(z, key=z.get)) if t == 'left' else (lambda z: max(z, key=z.get))) for t in ('left', 'right')] + [('Who sits exactly in the middle of the row?', lambda z: next(p for p in z if z[p] == 3))]
        r.shuffle(out)
        q = []
        for _ in range(6):
            a, b = r.sample(P, 2)
            q.append((f'How many people sit between {a} and {b}?', lambda z, a=a, b=b: abs(z[a] - z[b]) - 1))
        return q[:2] + out[:1] + q[2:] if v % 3 else out[:1] + q
    tell = lambda s, use: f'The clues leave only one arrangement. From left to right: {", ".join(sorted(s, key=s.get))}.'
    return puzzle(r, people, False, clues, ask, head, tell, 4, 5, {'place': 2, 'next': 2, 'between': 2, 'not': 1})


DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']


@writer(SIT)
def exam_week(r, v):
    people = r.sample(r.choice([list('ABCDEFG'), list('CDEFXYZ'), list('KLMNPQR'), list('GHJSTUV')]), 7)
    srt = sorted(people)
    head = f'Each of {", ".join(srt[:6])} and {srt[6]} has an exam on a different day of a week starting from Monday and ending on Sunday of the same week.\n\n'

    def clues(r, P, s):
        out = []
        for a in P:
            out.append((f'{a} has the exam on {DAYS[s[a]]}.', lambda z, a=a, i=s[a]: z[a] == i, 'place'))
            if s[a] not in (0, 6):
                d = r.choice([0, 6])
                out.append((f'{a} does not have the exam on {DAYS[d]}.', lambda z, a=a, d=d: z[a] != d, 'not'))
            for b in P:
                if a == b:
                    continue
                if s[a] + 1 == s[b]:
                    out.append((f'{a} has the exam immediately before {b}.', lambda z, a=a, b=b: z[a] + 1 == z[b], 'next'))
                    out.append((f'{b} has the exam immediately after {a}.', lambda z, a=a, b=b: z[a] + 1 == z[b], 'next'))
                if s[a] + 1 < s[b]:
                    out.append((f'{a} has the exam on one of the days before {b}.', lambda z, a=a, b=b: z[a] < z[b], 'before'))
                    out.append((f'{b} has the exam on one of the days after {a}.', lambda z, a=a, b=b: z[a] < z[b], 'before'))
                    n = s[b] - s[a] - 1
                    x, y = r.sample([a, b], 2)
                    out.append((f'{only(n, "person has", "people have")} the exam between {x} and {y}.', lambda z, a=a, b=b, n=n: abs(z[a] - z[b]) == n + 1, 'between'))
        return out

    def ask(r, P, s):
        q = []
        for _ in range(6):
            a, b = r.sample(P, 2)
            q.append((f'How many people have the exam between {a} and {b}?', lambda z, a=a, b=b: abs(z[a] - z[b]) - 1))
        d = r.randrange(7)
        w = [(f'Who has the exam on {DAYS[d]}?', lambda z: next(p for p in z if z[p] == d))]
        return w + q if v % 2 else q + w
    tell = lambda s, use: f'The clues leave only one order. {", ".join(f"{DAYS[i]}: {p}" for i, p in enumerate(sorted(s, key=s.get)))}.'
    return puzzle(r, people, False, clues, ask, head, tell, 4, 6, {'place': 2, 'next': 2, 'between': 2, 'before': 1, 'not': 1})


# ---------------------------------------------------------------- data sufficiency
BOTH = 'The data in statements I and II together are sufficient to answer the question, but neither statement alone is sufficient.'
ONE1 = 'The data in statement I alone are sufficient to answer the question, while the data in statement II alone are not.'
ONE2 = 'The data in statement II alone are sufficient to answer the question, while the data in statement I alone are not.'
NONE = 'The data in statements I and II together are NOT sufficient to answer the question.'


@writer(SUF)
def two_statements(r, v):
    want = [BOTH, NONE, ONE1, BOTH, ONE2, NONE, BOTH, ONE1, NONE, ONE2, BOTH][v % 11]
    kind = v % 6
    P = [['Asif', 'Bhumi', 'Chetan', 'Disha', 'Ekta'], list('KLMNP'), ['Gauri', 'Hema', 'Irfan', 'Jaya', 'Kabir'], ['Leela', 'Mohan', 'Nandini', 'Om', 'Payal'], list('QRSTU'), ['Tanvi', 'Uday', 'Varun', 'Yamini', 'Zoya']][kind][:]
    O = Order(P)
    top = lambda z: min(z, key=z.get)
    last = lambda z: max(z, key=z.get)
    L = {  # kind: (question, answer, more-clue, between-clue, place-clue)
        0: (f'Five people – {", ".join(P[:4])} and {P[4]} – are seated in a row facing north. Who is seated at the extreme right end?', last, 'left'),
        1: (f'Among five rods, {", ".join(P[:4])} and {P[4]}, each of a different length, which rod is the longest?', top, 'longer'),
        2: (f'Five friends – {", ".join(P[:4])} and {P[4]} – are of different ages. Who is the youngest?', last, 'older'),
        3: (f'Five runners – {", ".join(P[:4])} and {P[4]} – finished a race at different times. Who finished last?', last, 'ahead'),
        4: (f'Among five boxes, {", ".join(P[:4])} and {P[4]}, each of a different weight, which box is the lightest?', last, 'heavier'),
        5: (f'Five students – {", ".join(P[:4])} and {P[4]} – got different marks in a test. Who got the highest marks?', top, 'more')}[kind]
    w = L[2]

    def clues(s):
        out = []
        for a in P:
            for b in P:
                if a == b:
                    continue
                if s[a] < s[b]:
                    t = {'left': f'{a} sits somewhere to the left of {b}.', 'longer': f'{a} is longer than {b}.', 'older': f'{a} is older than {b}.', 'ahead': f'{a} finished ahead of {b}.', 'heavier': f'{a} is heavier than {b}.', 'more': f'{a} got more marks than {b}.'}[w]
                    out.append((t, lambda z, a=a, b=b: z[a] < z[b], 'more'))
                    if w == 'left' and s[a] + 1 == s[b]:
                        out.append((f'{a} sits immediately to the left of {b}.', lambda z, a=a, b=b: z[a] + 1 == z[b], 'next'))
                n = abs(s[a] - s[b]) - 1
                if a < b and n >= 1:
                    x, y = r.sample([a, b], 2)
                    t = {'left': f'There {"is exactly one person" if n == 1 else f"are exactly {WORDS[n].lower()} people"} between {x} and {y}.', 'ahead': f'There {"is exactly one runner" if n == 1 else f"are exactly {WORDS[n].lower()} runners"} between {x} and {y}.'}.get(w)
                    if t:
                        out.append((t, lambda z, a=a, b=b, n=n: abs(z[a] - z[b]) == n + 1, 'between'))
                for c in P:
                    if c not in (a, b) and s[a] < s[b] < s[c]:
                        t = {'longer': f'{b} is shorter than {a} but longer than {c}.', 'older': f'{b} is younger than {a} but older than {c}.', 'ahead': f'{b} finished after {a} but before {c}.', 'heavier': f'{b} is lighter than {a} but heavier than {c}.', 'more': f'{b} got more marks than {c} but fewer than {a}.'}.get(w)
                        if t:
                            out.append((t, lambda z, a=a, b=b, c=c: z[a] < z[b] < z[c], 'chain'))
            i = s[a]
            if w in ('longer', 'heavier', 'more') and i in (1, 2, 3):
                t = {'longer': f'{a} is shorter than only {WORDS[i].lower()} rod{"s" if i > 1 else ""}.', 'heavier': f'{a} is lighter than only {WORDS[i].lower()} box{"es" if i > 1 else ""}.', 'more': f'Only {WORDS[i].lower()} student{"s" if i > 1 else ""} got more marks than {a}.'}[w]
                out.append((t, lambda z, a=a, i=i: z[a] == i, 'place'))
        return out
    for _ in range(5000):
        s = r.choice(O.all)
        C = clues(s)
        k1, k2 = (2, 1) if r.random() < .5 else (1, 2)
        if want in (BOTH, NONE) and r.random() < .5:
            k1 = k2 = 2
        pick = r.sample(C, k1 + k2)
        one, two = pick[:k1], pick[k1:]
        if len({c[0] for c in pick}) < len(pick):
            continue
        f1, f2, f12 = O.fits(one), O.fits(two), O.fits(pick)
        n1, n2, n12 = ({L[1](z) for z in f} for f in (f1, f2, f12))
        if len(n1) > 1 and len(n2) > 1:
            got = BOTH if len(n12) == 1 else NONE
        elif len(n1) == 1 and len(n2) > 1:
            got = ONE1
        elif len(n2) == 1 and len(n1) > 1:
            got = ONE2
        else:
            continue
        # every clue must add something, and the question must use most of the people
        if got != want or any(len(O.fits([c for c in pick if c is not d])) == len(f12) for d in pick):
            continue
        if got == BOTH and len(f12) > 3:
            continue
        seen = {p for c in pick for p in P if p in c[0]}
        if len(seen) < 4:
            continue
        sign = {'left': ', ', 'longer': ' > ', 'older': ' > ', 'ahead': ', ', 'heavier': ' > ', 'more': ' > '}[w]
        show = lambda z: sign.join(sorted(z, key=z.get))
        lead = {'left': 'From left to right', 'longer': 'From the longest to the shortest', 'older': 'From the oldest to the youngest', 'ahead': 'From first to last', 'heavier': 'From the heaviest to the lightest', 'more': 'From the highest to the lowest marks'}[w]
        ans = L[1](f12[0])
        two_ways = lambda F: [next(z for z in F if L[1](z) == p) for p in sorted({L[1](z) for z in F})[:2]]
        if got == NONE:
            a, b = two_ways(f12)
            why = f'Both statements together still allow more than one order. {lead}: {show(a)}; or {show(b)}. The answer is different in the two cases, so the data are not sufficient.'
        elif got == BOTH:
            a, b = two_ways(f1)
            why = f'Statement I alone allows different answers, for example {show(a)} or {show(b)}. Statement II alone also leaves more than one answer. Together they give {"only one order" if len(f12) == 1 else "the same answer every time"}. {lead}: {show(f12[0])}. The answer is {ans}.'
        else:
            A, B, na, nb = (f1, f2, 'I', 'II') if got == ONE1 else (f2, f1, 'II', 'I')
            a, b = two_ways(B)
            why = f'Statement {na} alone is enough: in every order that fits it, the answer is {L[1](A[0])}. For example, {lead[0].lower() + lead[1:]}: {show(A[0])}. Statement {nb} alone allows different answers, such as {show(a)} or {show(b)}.'
        text = lambda c: ' '.join(x[0] for x in c)
        return Q(f'A question is followed by two statements numbered (I) and (II). Decide whether the data given in the statements are sufficient to answer the question.\n\n**Question:** {L[0]}\n\n**Statements:**\n(I) {text(one)}\n(II) {text(two)}', got, [x for x in (BOTH, ONE1, ONE2, NONE) if x != got], why)
    raise ValueError('no statements')
