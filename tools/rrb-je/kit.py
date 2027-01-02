"""Small helpers for the question writers in this folder (maths.py and reasoning.py).

A question is a dict: k = name of the writer, c = chapter, q = text, r = right option,
w = three wrong options, x = explanation. build.py puts the options in order.
Text follows the rules of assets/js/math.js: $formula$, **bold**, line breaks, and lines |a|b| for a table.
"""
from decimal import Decimal, ROUND_HALF_UP
from fractions import Fraction as Fr
from math import gcd, isqrt, pi, sqrt, comb, factorial

BANK = {}                                   # name -> (chapter, function)


def writer(chapter):
    def add(f):
        assert f.__name__ not in BANK, f.__name__
        BANK[f.__name__] = (chapter, f)
        return f
    return add


def make(name, r, v=0):
    """One question. v is the number of times this writer was used before, so that the wording can change."""
    chapter, f = BANK[name]
    q = f(r, v)
    q['k'], q['c'] = name, chapter
    return q


def lcm(*a):
    m = 1
    for x in a:
        m = m * x // gcd(m, x)
    return m


def rnd(x, d=0):
    """Round half up, as in school."""
    if isinstance(x, Fr):
        x = Decimal(x.numerator) / Decimal(x.denominator)
    return Decimal(str(x) if isinstance(x, float) else x).quantize(Decimal(1).scaleb(-d), rounding=ROUND_HALF_UP)


def inr(x):
    """12345678 -> 1,23,45,678 (keeps decimals that are there)."""
    s = format(x, 'f') if isinstance(x, Decimal) else str(x)
    neg = s.startswith('-')
    s = s.lstrip('-')
    whole, _, dec = s.partition('.')
    if len(whole) > 3:
        head, tail = whole[:-3], whole[-3:]
        parts = []
        while head:
            parts.insert(0, head[-2:])
            head = head[:-2]
        whole = ','.join(parts + [tail])
    return ('−' if neg else '') + whole + ('.' + dec if dec else '')


def num(x, d=6):
    """A number as people write it: 12, 12.5, 3,400. Fractions become decimals of at most d places."""
    if isinstance(x, int):
        return inr(x)
    if isinstance(x, Fr) and x.denominator == 1:
        return inr(x.numerator)
    y = rnd(x, d)
    y = y.normalize()
    if y == y.to_integral():
        y = y.quantize(Decimal(1))
    return inr(y)


def dec(x, d=2):
    return inr(rnd(x, d))


def rs(x, d=None):
    """Rupees: ₹2,860, or ₹2,372.50 when there are paise."""
    if d is None and not isinstance(x, int) and Fr(x).denominator != 1 and (Fr(x) * 100).denominator == 1:
        d = 2
    return '₹' + (num(x) if d is None else dec(x, d))


def frac(a, b=None):
    """Raw LaTeX for a fraction in lowest terms, or a whole number."""
    f = Fr(a, b) if b is not None else Fr(a)
    s = '-' if f < 0 else ''
    f = abs(f)
    return s + (str(f.numerator) if f.denominator == 1 else r'\frac{%d}{%d}' % (f.numerator, f.denominator))


def fr(a, b=None):
    return '$' + frac(a, b) + '$'


def over(a, b):
    """A stacked fraction exactly as given."""
    return r'\frac{%s}{%s}' % (a, b)


def m(s):
    return '$' + s + '$'


def root(n):
    """Simplest form of the square root of n as raw LaTeX: 12 -> 2\\sqrt{3}."""
    k = 1
    for i in range(isqrt(n), 1, -1):
        if n % (i * i) == 0:
            k, n = i, n // (i * i)
            break
    return str(k) if n == 1 else (str(k) if k > 1 else '') + r'\sqrt{%d}' % n


def wrong(r, right, cands=(), steps=(1,), fmt=num, low=0, n=3):
    """Three wrong options: the results of usual mistakes first, then values close to the right one."""
    out, seen = [], {fmt(right)}
    first = [c for c in cands if c is not None]
    r.shuffle(first)
    pool = [right + s * k * st for k in (1, 2, 3) for st in steps for s in (1, -1)]
    head, tail = pool[:2 * len(steps)], pool[2 * len(steps):]
    r.shuffle(head)
    r.shuffle(tail)
    for c in first + head + tail:
        if low is not None and c <= low:
            continue
        s = fmt(c)
        if s not in seen:
            seen.add(s)
            out.append(s)
        if len(out) == n:
            return out
    raise ValueError('too few wrong options')


def Q(q, right, wrongs, x, **more):
    return dict(q=q, r=right, w=list(wrongs), x=x, **more)


def find(r, make_try, ok=lambda *a: True, tries=200000):
    """Random search: make_try(r) gives a tuple, or None when it does not fit."""
    for _ in range(tries):
        a = make_try(r)
        if a is not None and ok(*a):
            return a
    raise ValueError('nothing found')


NAMES = ['Aarav', 'Meena', 'Rohit', 'Kavita', 'Suresh', 'Ananya', 'Imran', 'Pooja', 'Vikas', 'Nisha', 'Gopal', 'Farida', 'Harish', 'Lata', 'Manoj',
         'Divya', 'Joseph', 'Rekha', 'Sameer', 'Tara', 'Nitin', 'Asha', 'Balu', 'Geeta', 'Kiran', 'Omkar', 'Priya', 'Ravi', 'Sunita', 'Yusuf']


def names(r, n=1):
    a = r.sample(NAMES, n)
    return a[0] if n == 1 else a


def nth(n):
    return f"{n}{'th' if 10 <= n % 100 <= 20 else {1: 'st', 2: 'nd', 3: 'rd'}.get(n % 10, 'th')}"
