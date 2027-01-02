"""Mathematics, part 1: numbers, simplification, percentage, profit and loss, interest."""
from kit import *

NUM = 'Number system, HCF and LCM'
SIM = 'Simplification and powers'
PCT = 'Percentage'
PRO = 'Profit, loss and discount'
INT = 'Simple and compound interest'


# ---------------------------------------------------------------- number system
@writer(NUM)
def hcf_ratio(r, v):
    a, b = r.choice([(3, 4), (4, 5), (5, 6), (3, 5), (5, 7), (4, 7), (7, 9), (5, 8), (8, 9), (6, 11)])
    h = r.choice([12, 14, 15, 16, 18, 21, 24, 26, 28, 32])
    L = a * b * h
    if v % 3 == 0:
        return Q(f'Two numbers are in the ratio {a} : {b} and their HCF is {h}. What is their LCM?', num(L),
                 wrong(r, L, [a * b * h // 2 if a * b * h % 2 == 0 else None, (a + b) * h, a * b * (h + 2), a * b * (h - 2)], [h, 2 * h]),
                 f'The numbers are {a} × {h} = {a*h} and {b} × {h} = {b*h}. Since {a} and {b} have no common factor, LCM = {a} × {b} × {h} = {num(L)}.')
    if v % 3 == 1:
        s = (a + b) * h
        return Q(f'The LCM of two numbers is {num(L)} and the numbers are in the ratio {a} : {b}. What is the sum of the two numbers?', num(s),
                 wrong(r, s, [(a + b) * (h + 1), (a + b) * (h - 1), a * b + h, (b - a) * h], [a + b, h]),
                 f'Let the numbers be {a}k and {b}k. Their LCM is {a*b}k = {num(L)}, so k = {h}. The sum is {a+b} × {h} = {num(s)}.')
    d = (b - a) * h
    return Q(f'The HCF of two numbers is {h} and their LCM is {num(L)}. If one of the numbers is {a*h}, what is the other number?', num(b * h),
             wrong(r, b * h, [(b + 1) * h, (b - 1) * h if b - 1 != a else None, b * h + d, L // h], [h, h // 2 or 1]),
             f'HCF × LCM = product of the two numbers. The other number = {h} × {num(L)} ÷ {a*h} = {num(b*h)}.')


@writer(NUM)
def dividend(r, v):
    def t(r):
        q = r.randint(12, 25)
        k = r.choice([12, 14, 15, 16, 20, 24])
        d = q * k
        m_ = r.choice([4, 5, 6, 8, 10, 12])
        if d % m_:
            return None
        rem = d // m_
        return (q, k, d, m_, rem)
    q, k, d, m_, rem = find(r, t)
    n = d * q + rem
    return Q(f'In a division sum, the divisor is {k} times the quotient and {m_} times the remainder. If the remainder is {rem}, what is the dividend?',
             num(n), wrong(r, n, [d * q, d * q - rem, d * q + q, d * (q + 1)], [4, 6, 10]),
             f'Divisor = {m_} × {rem} = {d}. Quotient = {d} ÷ {k} = {q}. Dividend = divisor × quotient + remainder = {d} × {q} + {rem} = {num(n)}.')


@writer(NUM)
def largest_rem(r, v):
    a, b, c = r.choice([(12, 15, 18), (8, 12, 20), (15, 16, 24), (14, 18, 21), (9, 12, 16), (16, 20, 24), (12, 21, 28), (10, 14, 15)])
    L = lcm(a, b, c)
    rem = r.randint(3, min(a, b, c) - 1)
    digits, top = ('four', 9999) if v % 2 == 0 else ('five', 99999)
    n = (top - rem) // L * L + rem
    return Q(f'What is the largest {digits}-digit number that leaves a remainder of {rem} in each case when it is divided by {a}, {b} and {c}?',
             num(n), wrong(r, n, [n - rem, n - 2 * rem, n + 10, n - L], [10, 2]),
             f'LCM of {a}, {b} and {c} = {L}. The largest {digits}-digit multiple of {L} that leaves room for the remainder is {num(n-rem)}. Adding {rem} gives {num(n)}.')


@writer(NUM)
def least_rem(r, v):
    def t(r):
        a, b, c = sorted(r.sample([12, 15, 16, 18, 20, 21, 24, 25, 28, 30, 35, 36], 3))
        d = r.randint(3, 9)
        return (a, b, c, d) if 300 < lcm(a, b, c) < 3000 else None
    a, b, c, d = find(r, t)
    L = lcm(a, b, c)
    n = L - d
    return Q(f'Find the least number which, when divided by {a}, {b} and {c}, leaves the remainders {a-d}, {b-d} and {c-d} respectively.',
             num(n), wrong(r, n, [L + d, L, L - d + 1, 2 * L - d], [d, 10]),
             f'Each remainder is {d} less than its divisor: {a} − {a-d} = {b} − {b-d} = {c} − {c-d} = {d}. So the number is LCM − {d} = {num(L)} − {d} = {num(n)}.')


@writer(NUM)
def hcf_three(r, v):
    def t(r):
        g = r.randint(23, 64)
        x, y, z = sorted(r.sample(range(7, 29), 3))
        if gcd(gcd(x, y), z) != 1:
            return None
        a, b, c = r.sample(range(3, 15), 3)
        return g, x, y, z, a, b, c
    g, x, y, z, a, b, c = find(r, t)
    A, B, C = g * x + a, g * y + b, g * z + c
    return Q(f'What is the greatest number that divides {num(A)}, {num(B)} and {num(C)} and leaves the remainders {a}, {b} and {c} respectively?',
             num(g), wrong(r, g, [g + 2, g - 2, g // 2 if g % 2 == 0 else g + 4], [1, 3, 5]),
             f'Subtract the remainders: {num(A-a)}, {num(B-b)} and {num(C-c)}. Their HCF is {g}, so the greatest number is {g}.')


@writer(NUM)
def signals(r, v):
    a, b, c, mins_ = r.choice([(12, 15, 20, 20), (16, 20, 24, 36), (18, 24, 30, 42), (15, 24, 40, 30), (20, 25, 30, 45), (12, 18, 27, 27), (14, 21, 24, 42)])
    L = lcm(a, b, c)
    k = mins_ * 60 // L
    return Q(f'Three signal lamps blink at intervals of {a} seconds, {b} seconds and {c} seconds. They blink together at 8:00 a.m. How many more times will they blink together in the next {mins_} minutes?',
             num(k), wrong(r, k, [k + 1, k - 1, k + 2], [1, 2]),
             f'They blink together every LCM({a}, {b}, {c}) = {L} seconds. {mins_} minutes = {num(mins_*60)} seconds, and {num(mins_*60)} ÷ {L} = {num(Fr(mins_*60, L), 2)}. So they blink together {k} more times.')


@writer(NUM)
def digits_ab(r, v):
    def t(r):
        d = r.choice([36, 44, 72, 88, 8, 11])
        s = [str(r.randint(1, 9)) for _ in range(6)]
        i, j = r.choice([(1, 5), (2, 5), (2, 4), (3, 5)])
        hits = []
        for A in range(10):
            for B in range(10):
                u = s[:]
                u[i], u[j] = str(A), str(B)
                if int(''.join(u)) % d == 0:
                    hits.append((A, B))
        if not 2 <= len({A + B for A, B in hits}):
            return None
        u = s[:]
        u[i], u[j] = 'A', 'B'
        return d, ''.join(u), hits
    d, text, hits = find(r, t)
    big = v % 2 == 0
    sums = sorted({A + B for A, B in hits})
    best = max(sums) if big else min(sums)
    if best in (0, 18):
        return digits_ab(r, v)
    A, B = next(h for h in hits if sum(h) == best)
    why = {36: '36 = 4 × 9, so check the last two digits for 4 and the sum of the digits for 9', 44: '44 = 4 × 11, so check the last two digits for 4 and the alternate sums for 11',
           72: '72 = 8 × 9, so check the last three digits for 8 and the sum of the digits for 9', 88: '88 = 8 × 11, so check the last three digits for 8 and the alternate sums for 11',
           8: 'For 8, only the last three digits matter', 11: 'For 11, the difference of the alternate sums must be 0 or a multiple of 11'}[d]
    return Q(f'The 6-digit number {text} is divisible by {d}, where A and B are digits. What is the {"greatest" if big else "least"} possible value of (A + B)?', num(best),
             wrong(r, best, [s for s in sums if s != best], [1, 2, 3], low=-1),
             f'{why}. The {"greatest" if big else "least"} sum comes from A = {A} and B = {B}: {text.replace("A", str(A)).replace("B", str(B))} ÷ {d} = {num(int(text.replace("A", str(A)).replace("B", str(B)))//d)}. So A + B = {best}.')


@writer(NUM)
def rem_shift(r, v):
    d, k = r.choice([(13, 12), (17, 9), (19, 8), (23, 6), (11, 16), (21, 9), (29, 5)])
    big = d * k
    rem = r.randint(d + 2, big - 2)
    while rem % d in (0, 1):
        rem = r.randint(d + 2, big - 2)
    a = rem % d
    return Q(f'A number leaves a remainder of {rem} when it is divided by {big}. What remainder will the same number leave when it is divided by {d}?', num(a),
             wrong(r, a, [rem // d if rem // d != a else None, d - a if d - a != a else None], [1, 2, 3]),
             f'The number is {big}k + {rem}. Since {big} = {d} × {k}, the first part is divisible by {d}. So only {rem} ÷ {d} matters: {rem} = {d} × {rem//d} + {a}. The remainder is {a}.')


@writer(NUM)
def square_add(r, v):
    s = r.randint(53, 97)
    k = r.randint(12, 2 * s - 12)
    n = s * s - k
    return Q(f'What is the least number that must be added to {num(n)} to make it a perfect square?', num(k),
             wrong(r, k, [n - (s - 1) ** 2, k + 10, k - 10 if k > 12 else None, 2 * s + 1 - k], [2, 4]),
             f'{s-1}² = {num((s-1)**2)} is less than {num(n)}, and the next square is {s}² = {num(s*s)}. So {num(s*s)} − {num(n)} = {k} must be added.')


@writer(NUM)
def factors(r, v):
    def t(r):
        a, b, c = r.randint(2, 5), r.randint(1, 3), r.randint(1, 2)
        n = 2 ** a * 3 ** b * 5 ** c
        return (n, a, b, c) if 300 < n < 9000 else None
    n, a, b, c = find(r, t)
    k = (a + 1) * (b + 1) * (c + 1)
    sup = lambda e: f'^{{{e}}}' if e > 1 else ''
    return Q(f'How many factors does the number {num(n)} have, including 1 and the number itself?', num(k),
             wrong(r, k, [a * b * c if a * b * c > 1 else None, k - 2, a + b + c, k + (a + 1)], [2, 4, 6]),
             f'{num(n)} = $2{sup(a)} \\times 3{sup(b)} \\times 5{sup(c)}$. Add 1 to each power and multiply: ({a} + 1)({b} + 1)({c} + 1) = {k}.')


# ---------------------------------------------------------------- simplification
@writer(SIM)
def signs(r, v):
    b = r.choice([6, 7, 8, 9, 12, 13, 14])
    k = r.choice([3, 4, 5, 6, 7])
    c = r.choice([5, 7, 8, 9, 11])
    while c == k:
        c = r.choice([5, 7, 8, 9, 11])
    a = r.randint(61, 97)
    right = a - (c - k)
    return Q(f'Evaluate: {a} − {{{c} − (−{b*k}) ÷ (−{b})}}', num(right),
             wrong(r, right, [a - (c + k), a + c + k], [1, 2, 3]),
             f'(−{b*k}) ÷ (−{b}) = {k}. Then {{{c} − {k}}} = {num(c-k)}, and {a} − {"(" + num(c-k) + ")" if c < k else c-k} = {right}.')


@writer(SIM)
def mixed_bodmas(r, v):
    b = r.choice([6, 7, 8, 9])
    a = b * r.randint(6, 12)
    p, k = r.choice([3, 4, 5]), r.choice([3, 4, 5, 6])
    x, y = r.randint(16, 25), r.randint(8, 13)
    c = r.choice([2, 3])
    right = a // b + p * p * k - (x - y) * c
    return Q(f'Simplify the following expression.\n\n{a} ÷ {b} + {p}² × {k} − ({x} − {y}) × {c}', num(right),
             wrong(r, right, [(a // b + p * p) * k - (x - y) * c, a // b + (p * p * k - (x - y)) * c, a // b + 2 * p * k - (x - y) * c], [2, 4, 6]),
             f'{a} ÷ {b} = {a//b}, {p}² × {k} = {p*p*k} and ({x} − {y}) × {c} = {(x-y)*c}. So the value is {a//b} + {p*p*k} − {(x-y)*c} = {right}.')


@writer(SIM)
def brackets(r, v):
    def t(r):
        a, b, c, d, e, f = r.randint(4, 9), r.randint(2, 5), r.randint(3, 6), r.randint(2, 4), r.choice([2, 4, 5]), r.choice([2, 3])
        x = (a + b) ** 2 - c * d
        return (a, b, c, d, e, f, x) if x % e == 0 and x > 0 and (a + b) <= 12 else None
    a, b, c, d, e, f, x = find(r, t)
    g = r.randint(3, 9)
    right = x // e * f + g
    return Q(f'What is the value of {{({a} + {b})² − ({c} × {d})}} ÷ {e} × {f} + {g}?', num(right),
             wrong(r, right, [Fr(x, e * f) + g if x % (e * f) == 0 else None, x // e * (f + g), (a * a + b * b - c * d) // e * f + g if (a * a + b * b - c * d) % e == 0 else None], [2, 3, 5]),
             f'({a} + {b})² = {(a+b)**2} and {c} × {d} = {c*d}, so the bracket is {x}. Divide and multiply from left to right: {x} ÷ {e} = {x//e}, {x//e} × {f} = {x//e*f}. Then {x//e*f} + {g} = {right}.')


@writer(SIM)
def of_first(r, v):
    a = r.choice([12, 14, 15, 16, 18])
    k = r.choice([40, 50, 60, 80])
    q = r.choice([4, 5, 6, 8])
    top = a * q * r.choice([5, 10])
    t1 = top * k // a
    n, d, mul = r.choice([(3, 160, 3200), (7, 240, 4800), (5, 180, 3600), (9, 400, 4000), (11, 250, 5000)])
    t2 = n * mul // d
    x, y = r.choice([(690, 23), (910, 26), (864, 27), (1116, 31), (945, 35)])
    z = r.choice([10, 15, 20, 30])
    t3 = x // y * z
    right = t1 + t2 + t3
    return Q(f'Simplify the following expression.\n\n{num(top)} ÷ {a} of {m(over(1, k))} + {m(over(n, d))} × {num(mul)} + [{x} ÷ {y}] × {z}', num(right),
             wrong(r, right, [Fr(top, a * k) + t2 + t3 if top % (a * k) == 0 else None, t1 + t2 + x // y + z, right + 1000, right - 1000], [100, 200]),
             f'“Of” comes first: {a} of {m(over(1, k))} = {m(over(a, k))}, so {num(top)} ÷ {m(over(a, k))} = {num(t1)}. Next, {m(over(n, d))} × {num(mul)} = {num(t2)} and {x//y} × {z} = {num(t3)}. The sum is {num(right)}.')


@writer(SIM)
def power_equation(r, v):
    def t(r):
        b, c, k, p = r.choice([2, 3, 5, 7]), r.randint(2, 7), r.choice([2, 3, 4]), r.randint(15, 60)
        a = r.choice([2, 3, 4, 5])
        x = Fr(k * p - c, a)
        return (b, a, c, k, p, x) if x.denominator == 1 else None
    b, a, c, k, p, x = find(r, t)
    x = x.numerator
    return Q(f'If ${b}^{{{a}x + {c}}} = ({b}^{{{k}}})^{{{p}}}$, what is the value of x?', num(x),
             wrong(r, x, [(k + p - c) // a if (k + p - c) % a == 0 else None, (k * p + c) // a if (k * p + c) % a == 0 else None, k * p - c], [1, 2, 3]),
             f'(${b}^{{{k}}})^{{{p}}} = {b}^{{{k*p}}}$. The bases are equal, so {a}x + {c} = {k*p}. Then x = {k*p-c} ÷ {a} = {x}.'.replace(f'(${b}^', f'$({b}^'))


@writer(SIM)
def flipped_base(r, v):
    def t(r):
        a, b = r.choice([(7, 3), (5, 2), (9, 4), (8, 5), (11, 6)])
        e1, e2, e3 = r.randint(5, 12), r.randint(6, 16), r.randint(2, 9)
        k, c = r.choice([2, 3, 5, 6]), r.randint(4, 15)
        x = Fr(e2 - e1 - e3 - c, k)
        return (a, b, e1, e2, e3, k, c, x) if x.denominator == 1 and -7 < x < 7 and x != 0 and e2 != e1 + e3 else None
    a, b, e1, e2, e3, k, c, x = find(r, t)
    x = x.numerator
    L, S = over(a, b), over(b, a)
    return Q(f'Which value of m satisfies the equation below?\n\n$\\left({L}\\right)^{{{e1}}} \\times \\left({S}\\right)^{{{e2}}} \\times \\left({L}\\right)^{{{e3}}}$ $= \\left({S}\\right)^{{{k}m + {c}}}$', num(x),
             wrong(r, x, [-x], [1, 2], low=None),
             f'Write every factor with the base {m(S)}. The left side becomes $\\left({S}\\right)^{{-{e1} + {e2} - {e3}}} = \\left({S}\\right)^{{{e2-e1-e3}}}$. So {k}m + {c} = {num(e2-e1-e3)}, and m = {num(x)}.')


@writer(SIM)
def fraction_power(r, v):
    (A, p, q, x), (B, s, t_, y) = r.sample([(243, 3, 5, 27), (125, 2, 3, 25), (81, 3, 4, 27), (64, 2, 3, 16), (32, 4, 5, 16), (216, 2, 3, 36), (625, 3, 4, 125), (343, 2, 3, 49), (1024, 3, 5, 64), (256, 3, 4, 64)], 2)
    if y > x:
        (A, p, q, x), (B, s, t_, y) = (B, s, t_, y), (A, p, q, x)
    right = x + y
    return Q(f'What is the value of $({A})^{{{p}/{q}}} + ({B})^{{{s}/{t_}}}$?', num(right),
             wrong(r, right, [x - y, x * y if x * y < 2000 else None, right + 9, right - 9], [3, 5, 10]),
             f'Take the root first and then the power. $({A})^{{{p}/{q}}}$ = {round(A**(1/q))}{"²³⁴"[p-2]} = {x} and $({B})^{{{s}/{t_}}}$ = {round(B**(1/t_))}{"²³⁴"[s-2]} = {y}. The sum is {x} + {y} = {right}.')


@writer(SIM)
def telescope_surds(r, v):
    a, b = r.choice([(4, 49), (1, 64), (9, 100), (4, 81), (16, 121), (9, 144), (25, 169)])
    right = isqrt(b) - isqrt(a)
    term = lambda k: m(over(1, rf'\sqrt{{{k+1}}} + \sqrt{{{k}}}'))   # one formula for each term, so that the line can break on a phone
    return Q(f'Find the value of\n\n{term(a)} + {term(a + 1)} + … + {term(b - 1)}', num(right),
             wrong(r, right, [isqrt(a) + isqrt(b), isqrt(b)], [1, 2]),
             f'Rationalise each term: ${over(1, rf"{chr(92)}sqrt{{n+1}} + {chr(92)}sqrt{{n}}")} = \\sqrt{{n+1}} - \\sqrt{{n}}$. All middle terms cancel, and $\\sqrt{{{b}}} - \\sqrt{{{a}}}$ = {isqrt(b)} − {isqrt(a)} = {right} remains.')


@writer(SIM)
def conjugate_sum(r, v):
    a, b = r.choice([(7, 5), (5, 3), (7, 3), (11, 7), (6, 5), (8, 6), (10, 7), (13, 11)])
    f = Fr(2 * (a + b), a - b)
    fmt = lambda x: fr(x)
    w = wrong(r, f, [Fr(a + b, a - b), Fr(4 * (a + b), a - b), Fr(2 * (a - b), 1), Fr(a * b, a - b)], [1, 2], fmt=fmt)
    return Q(f'If $x = {over(rf"{chr(92)}sqrt{{{a}}} + {chr(92)}sqrt{{{b}}}", rf"{chr(92)}sqrt{{{a}}} - {chr(92)}sqrt{{{b}}}")}$, what is the value of $x + {over(1, "x")}$?', fmt(f), w,
             f'$x + {over(1, "x")} = {over(rf"({chr(92)}sqrt{{{a}}} + {chr(92)}sqrt{{{b}}})^2 + ({chr(92)}sqrt{{{a}}} - {chr(92)}sqrt{{{b}}})^2", f"{a} - {b}")} = {over(f"2({a} + {b})", a-b)}$ = {fmt(f)}.')


@writer(SIM)
def decimal_cubes(r, v):
    a, b = r.choice([(87, 13), (74, 26), (68, 32), (91, 9), (63, 37)])
    k = r.choice([0, 1])
    p, q = Fr(a, 100), Fr(b, 100)
    if v % 2 == 0:
        right = p + q + k
        p = p + k
        P, S = num(p), num(q)
        return Q(f'The value of ${over(f"{P}^3 + {S}^3", f"{P}^2 - {P} {chr(92)}times {S} + {S}^2")}$ is:', num(right),
                 [s for s in wrong(r, right, [p - q, p * q, right * right + 1], [Fr(1, 2), Fr(1, 10)])],
                 f'Use $a^3 + b^3 = (a + b)(a^2 - ab + b^2)$. The fraction is equal to a + b = {P} + {S} = {num(right)}.')
    p = p + k
    P, S = num(p), num(q)
    right = p - q
    return Q(f'The value of ${over(f"{P}^3 - {S}^3", f"{P}^2 + {P} {chr(92)}times {S} + {S}^2")}$ is:', num(right),
             wrong(r, right, [p + q, right + Fr(1, 10)], [Fr(1, 10), Fr(2, 10)]),
             f'Use $a^3 - b^3 = (a - b)(a^2 + ab + b^2)$. The fraction is equal to a − b = {P} − {S} = {num(right)}.')


@writer(SIM)
def zero_sum_cubes(r, v):
    a, b = r.choice([(17, 9), (23, 8), (15, 7), (19, 12), (25, 11), (21, 8), (18, 5)])
    c = a - b
    right = 3 * a * b * c
    return Q(f'What is the value of $({a})^3 + (-{b})^3 + (-{c})^3$?', num(right),
             wrong(r, right, [a * b * c, 0, 3 * a * b * (c + 1), 6 * a * b * c], [90, 60, 30], low=-1),
             f'Here {a} − {b} − {c} = 0. When a + b + c = 0, $a^3 + b^3 + c^3 = 3abc$. So the value is 3 × {a} × (−{b}) × (−{c}) = {num(right)}.')


@writer(SIM)
def salary_chain(r, v):
    def t(r):
        (a, b), (c, d), (e, f) = r.sample([(1, 4), (1, 5), (2, 5), (1, 3), (1, 6), (2, 7), (3, 8)], 3)
        left = Fr(b - a, b) * Fr(d - c, d) * Fr(f - e, f)
        S = left.denominator * r.choice([300, 400, 500, 600, 700, 800, 900, 1200])
        return (a, b, c, d, e, f, left, S) if 15000 <= S <= 72000 else None
    a, b, c, d, e, f, left, S = find(r, t)
    rest = left * S
    who = names(r)
    s1 = S * Fr(b - a, b)
    s2 = s1 * Fr(d - c, d)
    return Q(f'{who} spends {fr(a,b)} of the monthly salary on rent, {fr(c,d)} of the remainder on food and {fr(e,f)} of what is then left on travel. If {rs(rest)} is still left, what is the monthly salary?', rs(S),
             wrong(r, S, [S + 3000, S - 3000, S * 11 // 10 if S * 11 % 10 == 0 else None], [1500, 2000], fmt=rs),
             f'Part left = $\\left(1 - {over(a,b)}\\right)\\left(1 - {over(c,d)}\\right)\\left(1 - {over(e,f)}\\right) = {frac(left)}$ of the salary. So the salary = {rs(rest)} × {fr(1/left)} = {rs(S)}.')


@writer(SIM)
def marks_test(r, v):
    n = r.choice([60, 75, 80, 90, 120])
    p, q = r.choice([(4, 1), (3, 1), (5, 2)])
    k = r.randint(n * 5 // 10, n * 8 // 10)
    s = p * k - q * (n - k)
    return Q(f'A test has {n} questions. A candidate gets {p} marks for each right answer and loses {q} mark{"s" if q > 1 else ""} for each wrong answer. {names(r)} attempts all the questions and scores {s} marks. How many answers are right?', num(k),
             wrong(r, k, [n - k, s // p], [2, 4, 5]),
             f'If all {n} answers were right, the score would be {n*p}. Each wrong answer costs {p} + {q} = {p+q} marks. Wrong answers = ({n*p} − {s}) ÷ {p+q} = {n-k}. Right answers = {n} − {n-k} = {k}.')


@writer(SIM)
def recurring(r, v):
    def t(r):
        a, b = r.choice([27, 36, 45, 18, 63, 54]), r.choice([13, 24, 35, 47, 52, 61, 28])
        return (a, b) if a + b < 99 and gcd(a + b, 99) > 1 else None
    a, b = find(r, t)
    f = Fr(a + b, 99)
    fmt = lambda x: fr(x)
    return Q(f'The sum of $0.\\overline{{{a}}}$ and $0.\\overline{{{b}}}$ is equal to:', fmt(f),
             wrong(r, f, [Fr(a + b, 100), Fr(a + b, 90), Fr(a + b + 1, 99)], [Fr(1, 11), Fr(1, 9)], fmt=fmt),
             f'$0.\\overline{{{a}}} = {over(a, 99)}$ and $0.\\overline{{{b}}} = {over(b, 99)}$. The sum is ${over(a + b, 99)}$ = {fmt(f)}.')


@writer(SIM)
def product_chain(r, v):
    a, n = r.choice([(3, 50), (4, 60), (5, 80), (3, 72), (6, 90)])
    f = Fr(a - 1, n)
    fmt = lambda x: fr(x)
    br = lambda k: rf'\left(1 - {over(1, k)}\right)'
    return Q(f'Find the value of ${br(a)}{br(a+1)}{br(a+2)}$ $\\dots {br(n)}$.', fmt(f),
             wrong(r, f, [Fr(1, n), Fr(a, n), Fr(a - 1, n + 1), Fr(a - 1, n - 1)], [Fr(1, n)], fmt=fmt),
             f'The product is ${over(a-1, a)} \\times {over(a, a+1)} \\times {over(a+1, a+2)} \\times \\dots \\times {over(n-1, n)}$. Everything cancels except the first numerator and the last denominator: ${over(a-1, n)}$ = {fmt(f)}.')


@writer(SIM)
def nested_root(r, v):
    k = r.choice([5, 6, 7, 8, 9, 10])
    n = k * (k - 1)
    return Q(f'The value of $\\sqrt{{{n} + \\sqrt{{{n} + \\sqrt{{{n} + \\dots}}}}}}$ is:', num(k),
             wrong(r, k, [k - 1], [1, 2, 3]),
             f'Let the value be x. Then $x^2 = {n} + x$, so $x^2 - x - {n} = 0$ and (x − {k})(x + {k-1}) = 0. Since x is positive, x = {k}.')


# ---------------------------------------------------------------- percentage
@writer(PCT)
def town(r, v):
    def t(r):
        P = r.randrange(12000, 48000, 125 if v % 2 else 500)
        a, b, c = r.choice([12, 15, 18, 22, 24, 26, 28, 32, 34, 36]), r.choice([10, 15, 20, 25, 30, 35, 45]), r.choice([8, 12, 15, 16, 24, 35, 40, 45])
        y = Fr(P) * (100 + a) / 100 * (100 + b) / 100
        x = y * (100 - c) / 100
        return (P, a, b, c, x) if x.denominator == y.denominator == 1 and len({a, b, c}) == 3 else None
    P, a, b, c, x = find(r, t)
    x = x.numerator
    place = ['town', 'city ward', 'village', 'district town'][v % 4]
    y1 = Fr(P) * (100 + a) / 100
    y2 = y1 * (100 + b) / 100
    q = [f'The present population of a {place} is {num(P)}. It rises by {a}% in the first year and by {b}% in the second year, and then falls by {c}% in the third year. What is the population at the end of the third year?',
         f'A {place} has {num(P)} people now. Its population grows by {a}% in the first year, grows by {b}% in the second year and drops by {c}% in the third year. How many people will live there after three years?'][v % 2]
    return Q(q, num(x), wrong(r, x, [x + 10 if x % 10 else x + 12, x - 6], [2, 4, 6, 8, 12]),
             f'Multiply one after another: {num(P)} × {num(Fr(100+a,100))} = {num(y1)}, {num(y1)} × {num(Fr(100+b,100))} = {num(y2)}, {num(y2)} × {num(Fr(100-c,100))} = {num(x)}.')


@writer(PCT)
def savings(r, v):
    def t(r):
        I = r.randrange(16000, 76000, 200)
        s, a, b = r.choice([12, 15, 16, 18, 22, 24, 25, 28, 32]), r.choice([10, 12, 15, 16, 20, 25, 30]), r.choice([14, 18, 20, 22, 24, 26, 30, 35, 40])
        S = Fr(I * s, 100)
        N = Fr(I * (100 + a), 100) - (I - S) * (100 + b) / 100
        d = N - S
        return (I, s, a, b, S, N, d) if d.denominator == 1 and N > 0 and abs(d) > 200 and a != b else None
    I, s, a, b, S, N, d = find(r, t)
    d = d.numerator
    w1 = lambda x: f'{"Increase" if x > 0 else "Decrease"} by {rs(abs(x))}'
    near = r.sample([2, 3, 4, 5, 6, 8], 3)
    opts = [w1(-d - near[0] * (1 if d < 0 else -1)), w1(d + near[1]), w1(-d + near[2])]
    who = names(r)
    return Q(f'{who} earns {rs(I)} a month and saves {s}% of it. If the income rises by {a}% and the expenditure rises by {b}%, the savings will:', w1(d), opts,
             f'Savings now = {s}% of {rs(I)} = {rs(S)}, so expenditure = {rs(I-S)}. New income = {rs(Fr(I*(100+a),100))} and new expenditure = {rs((I-S)*(100+b)/100)}. New savings = {rs(N)}. The change is {rs(N)} − {rs(S)}, which is {"an increase" if d > 0 else "a decrease"} of {rs(abs(d))}.')


@writer(PCT)
def plus_itself(r, v):
    def t(r):
        p = r.choice([25, 30, 35, 45, 55, 60, 65])
        N = r.choice([180, 220, 240, 260, 280, 320, 340, 360, 380, 420, 460])
        k = Fr(N * (100 - p), 100)
        q = r.choice([30, 40, 65, 70, 75, 80, 85, 90])
        x = Fr(N * q, 100)
        return (p, N, k, q, x) if k.denominator == 1 and x.denominator == 1 and q not in (p, 100 - p) else None
    p, N, k, q, x = find(r, t)
    text = [f'When {num(k)} is added to {p}% of a number, the result is the number itself. What is {q}% of the number?',
            f'If {p}% of a number increased by {num(k)} gives the same number, then {q}% of that number is:'][v % 2]
    return Q(text, num(x), wrong(r, x, [Fr(k * q, 100), Fr(N * p, 100), N - x], [10, 20, 15]),
             f'{num(k)} is the remaining {100-p}% of the number. So the number = {num(k)} × 100 ÷ {100-p} = {N}, and {q}% of {N} = {num(x)}.')


@writer(PCT)
def fuel(r, v):
    def t(r):
        a = r.choice([25, 40, 50, 60, 75, 80, 20, 35])
        c = r.choice([10, 12, 15, 16, 20, 24, 25, 30, 5, 8])
        e = Fr((100 + a) * (100 - c), 100) - 100
        return (a, c, e) if e.denominator == 1 and 3 < e < a and e != c else None
    a, c, e = find(r, t)
    e = e.numerator
    item = ['diesel', 'cooking oil', 'petrol', 'sugar'][v % 4]
    alt = c + r.choice([4, 5, 10])
    other = next(x for x in (a - e, a - e + 3, a - e + 5, a - e - 2) if x not in (c, alt) and x > 0)
    w = [f'Increase by {c}%', f'Decrease by {alt}%', f'{r.choice(["Increase", "Decrease"])} by {other}%']
    return Q(f'The price of {item} goes up by {a}%. By what percentage should its consumption change so that the total expenditure on it goes up by only {e}%?', f'Decrease by {c}%', w,
             f'Let price, consumption and expenditure be 100 each. New price = {100+a} and new expenditure = {100+e}. New consumption = {100+e} ÷ {100+a} × 100 = {100-c}. So the consumption must decrease by {c}%.')


@writer(PCT)
def depreciation(r, v):
    def t(r):
        d = r.choice([6, 8, 12, 15, 5, 16])
        P = r.randrange(20000, 90000, 2500)
        y1 = Fr(P * (100 - d), 100)
        y2 = y1 * (100 - d) / 100
        return (d, P, y1, y2) if y2.denominator == 1 and y1.denominator == 1 else None
    d, P, y1, y2 = find(r, t)
    item = ['machine', 'scooter', 'printer', 'generator'][v % 4]
    return Q(f'The value of a {item} falls by {d}% every year. After two years its value is {rs(y2)}. What was its value at the end of the first year?', rs(y1),
             wrong(r, y1, [P, y2 * (100 + d) / 100 if (y2 * (100 + d) / 100).denominator == 1 else None, y1 + 500, y1 - 500], [200, 400, 300], fmt=rs),
             f'The value after two years is {100-d}% of the value after one year. So the value after one year = {rs(y2)} × 100 ÷ {100-d} = {rs(y1)}.')


@writer(PCT)
def literate(r, v):
    def t(r):
        P = r.choice([240000, 250000, 320000, 360000, 400000, 450000, 480000])
        M = P * r.choice([52, 54, 55, 56, 60]) // 100
        mp, fp = r.choice([35, 45, 55, 60, 65]), r.choice([20, 25, 30, 40, 50])
        tot = Fr(M * mp + (P - M) * fp, P)
        return (P, M, mp, fp, tot) if tot.denominator == 1 and mp != fp else None
    P, M, mp, fp, tot = find(r, t)
    return Q(f'A district has {num(P)} people, of whom {num(M)} are males. {num(tot)}% of the whole population is literate. If {mp}% of the males are literate, what percentage of the females are literate?', f'{fp}%',
             wrong(r, fp, [2 * tot - mp, tot - 5], [5, 2, 4], fmt=lambda x: num(x) + '%'),
             f'Literate people = {num(tot)}% of {num(P)} = {num(tot*P/100)}. Literate males = {mp}% of {num(M)} = {num(Fr(M*mp,100))}. Literate females = {num(tot*P/100-Fr(M*mp,100))} out of {num(P-M)}, which is {fp}%.')


@writer(PCT)
def election(r, v):
    def t(r):
        V = r.choice([12000, 15000, 18000, 20000, 24000, 25000, 30000])
        bad, w = r.choice([4, 5, 8, 10, 12, 15]), r.choice([54, 55, 56, 58, 60, 62])
        val = Fr(V * (100 - bad), 100)
        mar = val * (2 * w - 100) / 100
        return (V, bad, w, val, mar) if mar.denominator == 1 and val.denominator == 1 else None
    V, bad, w, val, mar = find(r, t)
    if v % 2 == 0:
        return Q(f'In an election between two candidates, {bad}% of the votes were declared invalid. The winner got {w}% of the valid votes and won by {num(mar)} votes. What was the total number of votes cast?', num(V),
                 wrong(r, V, [val, V + 1000, V - 1000, V + 2000], [500, 1500]),
                 f'The winner got {w}% and the loser {100-w}% of the valid votes. The difference, {2*w-100}%, is {num(mar)} votes, so valid votes = {num(val)}. These are {100-bad}% of all votes, so total votes = {num(val)} × 100 ÷ {100-bad} = {num(V)}.')
    win = val * w / 100
    return Q(f'{num(V)} votes were cast in an election between two candidates, and {bad}% of them were invalid. If the winner got {w}% of the valid votes, by how many votes did the winner win?', num(mar),
             wrong(r, mar, [win, Fr(V * (2 * w - 100), 100), val - win], [100, 60, 120]),
             f'Valid votes = {100-bad}% of {num(V)} = {num(val)}. The margin is {w}% − {100-w}% = {2*w-100}% of the valid votes = {num(mar)}.')


@writer(PCT)
def pass_marks(r, v):
    def t(r):
        T = r.choice([300, 400, 450, 500, 600, 650, 750])
        a, b = r.choice([(28, 40), (30, 42), (24, 38), (32, 46), (25, 40), (33, 45)])
        p = r.randint(a + 3, b - 2)
        x, y = Fr(T * (p - a), 100), Fr(T * (b - p), 100)
        return (T, a, b, p, x, y) if x.denominator == 1 and y.denominator == 1 and x != y else None
    T, a, b, p, x, y = find(r, t)
    P = Fr(T * p, 100)
    return Q(f'A candidate who gets {a}% of the total marks fails by {num(x)} marks. Another candidate who gets {b}% of the total marks gets {num(y)} marks more than the pass mark. What is the pass mark?', num(P),
             wrong(r, P, [Fr(T * a, 100), Fr(T * b, 100), P + 10, P - 10], [5, 15, 6]),
             f'{b}% − {a}% = {b-a}% of the total is {num(x)} + {num(y)} = {num(x+y)} marks, so the total is {T}. Pass mark = {a}% of {T} + {num(x)} = {num(Fr(T*a,100))} + {num(x)} = {num(P)}.')


@writer(PCT)
def dry_fruit(r, v):
    def t(r):
        w, d = r.choice([68, 72, 76, 80, 84, 85, 90]), r.choice([10, 15, 20, 25, 4, 5])
        F_ = r.choice([40, 50, 60, 75, 80, 90, 100, 120])
        x = Fr(F_ * (100 - w), 100 - d)
        return (w, d, F_, x) if (x * 2).denominator == 1 and x > 4 else None
    w, d, F_, x = find(r, t)
    return Q(f'Fresh grapes contain {w}% water by weight and dry grapes contain {d}% water by weight. How many kilograms of dry grapes can be obtained from {F_} kg of fresh grapes?', f'{num(x)} kg',
             wrong(r, x, [Fr(F_ * (100 - w), 100), Fr(F_ * (w - d), 100)], [1, 2, Fr(1, 2)], fmt=lambda y: num(y) + ' kg'),
             f'The solid part does not change: {100-w}% of {F_} kg = {num(Fr(F_*(100-w),100))} kg. In dry grapes this is {100-d}% of the weight. So the weight = {num(Fr(F_*(100-w),100))} × 100 ÷ {100-d} = {num(x)} kg.')


@writer(PCT)
def less_more(r, v):
    a, b = r.choice([(20, 25), (Fr(100, 6), 20), (Fr(200, 7), 40), (Fr(100, 3), 50), (Fr(300, 8), 60)])
    if v % 2 == 0:
        bp = b
        f = Fr(100 * bp, 100 + bp)
        fmt = lambda x: (num(x) if x.denominator == 1 else f'{int(x)}{fr(x - int(x))}') + '%'
        return Q(f'The salary of A is {bp}% more than that of B. By what percentage is the salary of B less than that of A?', fmt(f),
                 wrong(r, f, [Fr(bp), Fr(100 * bp, 100 - bp)], [5, 10], fmt=fmt),
                 f'Let B earn 100. Then A earns {100+bp}. B earns {bp} less than A, which is {m(over(bp, 100+bp))} × 100 = {fmt(f)} of the salary of A.')
    p = r.choice([20, 25, 40, 60, 75, 80])
    f = Fr(100 * p, 100 - p)
    fmt = lambda x: (num(x) if x.denominator == 1 else f'{int(x)}{fr(x - int(x))}') + '%'
    return Q(f'The height of a pole A is {p}% less than that of a pole B. By what percentage is the height of B more than that of A?', fmt(f),
             wrong(r, f, [Fr(p), Fr(100 * p, 100 + p)], [5, 10, 15], fmt=fmt),
             f'Let B be 100. Then A is {100-p}. B is {p} more than A, which is {m(over(p, 100-p))} × 100 = {fmt(f)} of A.')


@writer(PCT)
def two_subjects(r, v):
    def t(r):
        a, b, c = r.randint(28, 48), r.randint(24, 42), r.randint(10, 20)
        N = r.choice([300, 400, 500, 600, 800, 1200])
        both = 100 - (a + b - c)
        k = Fr(N * both, 100)
        return (a, b, c, N, both, k) if c < min(a, b) - 5 and 20 < both < 60 and a != b else None
    a, b, c, N, both, k = find(r, t)
    return Q(f'In an examination, {a}% of the candidates failed in Mathematics, {b}% failed in Science and {c}% failed in both subjects. If {num(k)} candidates passed in both subjects, how many candidates took the examination?', num(N),
             wrong(r, N, [N + 50, N - 50, N + 100], [20, 40]),
             f'Failed in at least one subject = {a} + {b} − {c} = {a+b-c}%. So {both}% passed in both. {both}% of the total is {num(k)}, and the total is {num(k)} × 100 ÷ {both} = {num(N)}.')


@writer(PCT)
def price_cut(r, v):
    def t(r):
        c, k = r.choice([10, 20, 25, 16, 12, 15]), r.choice([2, 3, 4, 5, 6])
        new = r.choice([24, 27, 30, 32, 36, 40, 42, 45, 48, 54])
        old = Fr(new * 100, 100 - c)
        M = Fr(new * k * 100, c)
        return (c, k, new, old, M) if old.denominator == 1 and M.denominator == 1 and M > 300 else None
    c, k, new, old, M = find(r, t)
    item = ['rice', 'pulses', 'sugar', 'wheat'][v % 4]
    return Q(f'A cut of {c}% in the price of {item} allows a family to buy {k} kg more for {rs(M)}. What is the reduced price of the {item} per kilogram?', rs(new),
             wrong(r, new, [old, new + 2, new - 2], [3, 4, 1], fmt=rs),
             f'The family saves {c}% of {rs(M)} = {rs(M*c/100)}. With this money it buys {k} kg at the reduced price. So the reduced price = {rs(M*c/100)} ÷ {k} = {rs(new)} per kg.')


@writer(PCT)
def wrong_fraction(r, v):
    a, b = r.choice([(3, 5), (4, 5), (2, 5), (7, 10), (3, 10)])
    f = 100 * (1 - Fr(a * a, b * b))
    return Q(f'A student had to multiply a number by {fr(b,a)} but multiplied it by {fr(a,b)} by mistake. What is the percentage error in the result?', f'{num(f)}%',
             wrong(r, f, [100 * (1 - Fr(a, b)), 100 * (Fr(b * b, a * a) - 1) if (Fr(b * b, a * a) * 100).denominator == 1 else None, 100 - f], [4, 10, 6], fmt=lambda x: num(x, 2) + '%'),
             f'Let the number be {a*b}. The right result is {b*b} and the wrong result is {a*a}. Error = {m(over(f"{b*b} - {a*a}", b*b))} × 100 = {num(f)}%.')


# ---------------------------------------------------------------- profit, loss, discount
@writer(PRO)
def swapped(r, v):
    p = r.choice([113, 117, 119, 121, 124, 126, 128, 133, 137, 139, 143, 146, 151, 157, 163, 168, 173, 182])
    f = Fr(100 * p, 100 + p)
    near = [f + Fr(x, 100) for x in (54, -54, 117, -131, 246, -208, 163)]
    d = ['rounded off to two decimal places', 'correct to two decimal places'][v % 2]
    return Q([f'An article is sold at a profit of {p}% on its cost price. If its cost price and selling price are interchanged, what will be the loss per cent? (Give the answer {d}.)',
              f'A trader makes a profit of {p}% by selling a lamp. What would be the loss per cent if the cost price and the selling price were interchanged? (Give the answer {d}.)'][v % 2],
             f'{dec(f)}%', wrong(r, f, near, [1], fmt=lambda x: dec(x) + '%'),
             f'Let CP = 100, so SP = {100+p}. After the interchange CP = {100+p} and SP = 100. Loss = {p} on {100+p}, and {m(over(p, 100+p))} × 100 = {dec(f)}%.')


@writer(PRO)
def maker(r, v):
    def t(r):
        a, b, c = r.choice([20, 25, 30, 32, 35, 40, 44, 45]), r.choice([10, 12, 15, 16, 20, 24, 25, 30, 40]), r.choice([10, 15, 18, 20, 22, 24, 30, 35, 40, 45])
        f = Fr((100 + a) * (100 + c), 100 + b) - 100
        return (a, b, c, f) if f.denominator == 1 and 8 < f < 90 and f not in (a, b, c) else None
    a, b, c, f = find(r, t)
    return Q([f'A manufacturer fixes the selling price at {a}% above the cost of production. Later the cost of production goes up by {b}% and the selling price is raised by {c}%. What is the profit per cent now?',
              f'The selling price of a fan is fixed at {a}% over its production cost. If the production cost rises by {b}% and the maker raises the selling price by {c}%, find the new profit per cent.'][v % 2],
             f'{num(f)}%', wrong(r, f, [a + c - b, f + 2, f - 2], [1, 3, 4], fmt=lambda x: num(x) + '%'),
             f'Let the cost be 100, so the selling price is {100+a}. New cost = {100+b}. New selling price = {100+a} × {num(Fr(100+c,100))} = {num(Fr((100+a)*(100+c),100))}. Profit = {m(over(num(Fr((100+a)*(100+c),100)-100-b), 100+b))} × 100 = {num(f)}%.')


@writer(PRO)
def two_discounts(r, v):
    item, lo, hi, st = [('ceiling fan', 2000, 4500, 250), ('study table', 4000, 16000, 500), ('suitcase', 2500, 8000, 500), ('mixer grinder', 3000, 7500, 250), ('winter jacket', 1500, 5000, 250)][v % 5]
    def t(r):
        M = r.randrange(lo, hi, st)
        a, b = r.choice([10, 12, 15, 16, 20, 25]), r.choice([5, 8, 10, 12, 15])
        x = Fr(M * (100 - a) * (100 - b), 10000)
        return (M, a, b, x) if x.denominator == 1 and a != b else None
    M, a, b, x = find(r, t)
    one = Fr(M * (100 - a - b), 100)
    return Q([f'The marked price of a {item} is {rs(M)}. A shopkeeper allows a discount of {a}% and then a further discount of {b}% on the reduced price. How much does the customer pay?',
              f'A {item} marked at {rs(M)} is sold after two successive discounts of {a}% and {b}%. What is its selling price?'][v % 2],
             rs(x), wrong(r, x, [one, M * Fr(100 - a, 100), x + 50, x - 50], [20, 40, 30], fmt=rs),
             f'After the first discount: {rs(M)} × {num(Fr(100-a,100))} = {rs(Fr(M*(100-a),100))}. After the second discount: {rs(Fr(M*(100-a),100))} × {num(Fr(100-b,100))} = {rs(x)}.')


@writer(PRO)
def one_discount(r, v):
    def t(r):
        M = r.randrange(12000, 96000, 1500)
        d = r.choice([6, 8, 12, 14, 15, 16, 18, 22])
        x = Fr(M * (100 - d), 100)
        return (M, d, x) if x.denominator == 1 and x % 10 == 0 else None
    M, d, x = find(r, t)
    item = ['refrigerator', 'laptop', 'sofa set'][v % 3]
    return Q(f'A {item} is marked at {rs(M)}. After a discount, a customer pays {rs(x)} for it. What was the rate of discount?', f'{d}%',
             wrong(r, d, [d + 2, d - 2, d + 4], [1, 3], fmt=lambda y: num(y) + '%'),
             f'Discount = {rs(M)} − {rs(x)} = {rs(M-x)}. Rate = {m(over(num(M-x).replace(",", ""), M))} × 100 = {d}%.')


@writer(PRO)
def sale_chain(r, v):
    def t(r):
        a, b = r.choice([8, 10, 12, 15, 20, 25]), r.choice([10, 12, 15, 16, 20, 25])
        C = r.randrange(6000, 26000, 500)
        x = Fr(C * (100 + a) * (100 + b), 10000)
        return (a, b, C, x) if x.denominator == 1 and a != b else None
    a, b, C, x = find(r, t)
    item = ['water purifier', 'bicycle', 'washing machine', 'sewing machine'][v % 4]
    return Q([f'A wholesaler sells a {item} to a retailer at a profit of {a}%, and the retailer sells it to a customer at a profit of {b}%. If the customer pays {rs(x)}, what did the wholesaler pay for it?',
              f'P sells a {item} to Q at a gain of {a}% and Q sells it to R at a gain of {b}%. If R pays {rs(x)}, what was the cost price for P?'][v % 2],
             rs(C), wrong(r, C, [C + 500, C - 500, C + 1000, Fr(x * 100, 100 + a + b) if Fr(x * 100, 100 + a + b).denominator == 1 else None], [250, 750], fmt=rs),
             f'Final price = cost × {num(Fr(100+a,100))} × {num(Fr(100+b,100))} = cost × {num(Fr((100+a)*(100+b),10000))}. So the cost = {rs(x)} ÷ {num(Fr((100+a)*(100+b),10000))} = {rs(C)}.')


@writer(PRO)
def trade_cash(r, v):
    L = r.choice([80000, 120000, 150000, 180000, 240000, 250000])
    a, b = r.choice([(10, 4), (15, 4), (20, 2), (25, 4), (15, 2), (10, 5), (12, 5)])
    x = Fr(L * (100 - a) * (100 - b), 10000)
    who = ['shopkeeper', 'dealer'][v % 2]
    return Q(f'A {who} buys goods with a list price of {rs(L)}. The supplier gives a trade discount of {a}% and a cash discount of {b}% if the bill is paid within 15 days. What does the {who} pay if the bill is settled in time?', rs(x),
             wrong(r, x, [Fr(L * (100 - a - b), 100), Fr(L * (100 - a), 100), x + 1000], [500, 2000], fmt=rs),
             f'The cash discount is taken on the price after the trade discount. {rs(L)} × {num(Fr(100-a,100))} = {rs(Fr(L*(100-a),100))}, and {rs(Fr(L*(100-a),100))} × {num(Fr(100-b,100))} = {rs(x)}.')


@writer(PRO)
def loss_then_gain(r, v):
    def t(r):
        C = r.randrange(2400, 9800, 40)
        loss = r.randrange(300, 1400, 20)
        k = r.choice([2, 3])
        return C, loss, k
    C, loss, k = find(r, t)
    A, B = C - loss, C + k * loss
    item = ['wrist watch', 'mobile phone', 'camera'][v % 3]
    word = {2: 'twice', 3: 'three times'}[k]
    return Q(f'A man sells a {item} for {rs(A)} and suffers a loss. If he had sold it for {rs(B)}, his gain would have been {word} the loss. What is the cost price of the {item}?', rs(C),
             wrong(r, C, [(A + B) // 2 if (A + B) % 2 == 0 else None, C + 200, C - 200], [100, 160], fmt=rs),
             f'Let the cost price be x. Then {rs(B)} − x = {k}(x − {rs(A)}), so {k+1}x = {rs(B)} + {k} × {rs(A)} = {rs(B + k*A)}. So x = {rs(C)}.')


@writer(PRO)
def carriage(r, v):
    def t(r):
        x = r.randrange(900, 3600, 50)
        l, c, p = r.choice([8, 10, 12, 14, 16, 18]), r.randrange(40, 260, 2), r.choice([15, 20, 25, 30, 40, 45])
        y = Fr(x * (100 - l), 100)
        z = (y + c) * (100 + p) / 100
        return (x, l, c, p, y, z) if y.denominator == 1 and z.denominator == 1 else None
    x, l, c, p, y, z = find(r, t)
    a, b, d = names(r, 3)
    return Q(f'{a} bought a chair for ₹x and sold it to {b} at a loss of {l}%. {b} spent {rs(c)} on its transport and then sold it to {d} at a profit of {p}% on the total cost. If {d} paid {rs(z)}, what is the value of x?', num(x),
             wrong(r, x, [x + 50, x - 50, x + 100, y], [25, 75]),
             f'Total cost for {b} = {rs(z)} × 100 ÷ {100+p} = {rs(z*100/(100+p))}. Without transport it is {rs(y)}. This is {100-l}% of x, so x = {num(y)} × 100 ÷ {100-l} = {num(x)}.')


@writer(PRO)
def false_weight(r, v):
    w = r.choice([800, 840, 875, 900, 950, 920, 960, 880])
    if v % 2 == 0:
        f = Fr(100 * (1000 - w), w)
        fmt = lambda x: (num(x) if x.denominator == 1 else f'{int(x)}{fr(x - int(x))}') + '%'
        return Q(f'A dishonest grocer claims to sell sugar at cost price, but uses a weight of {w} g in place of 1 kg. What is the actual gain per cent?', fmt(f),
                 wrong(r, f, [Fr(1000 - w, 10), f + 1], [2, 3], fmt=fmt),
                 f'The grocer gives {w} g and takes the price of 1,000 g. Gain = {1000-w} g on {w} g, which is {m(over(1000-w, w))} × 100 = {fmt(f)}.')
    def t(r):
        w, p = r.choice([800, 900, 960, 840, 750]), r.choice([5, 8, 10, 12, 14, 20])
        f = Fr((100 + p) * 1000, w) - 100
        return (w, p, f) if f.denominator == 1 else None
    w, p, f = find(r, t)
    return Q(f'A shopkeeper sells rice at a profit of {p}% and also uses a weight of {w} g in place of 1 kg. What is the actual profit per cent?', f'{num(f)}%',
             wrong(r, f, [p + Fr(1000 - w, 10), f + 5, f - 5], [2, 3], fmt=lambda x: num(x) + '%'),
             f'Let 1 g cost ₹1. The shopkeeper gives goods worth ₹{w} and takes {rs(Fr(1000*(100+p),100))}. Profit = {m(over(num(Fr(1000*(100+p),100)-w).replace(",", ""), w))} × 100 = {num(f)}%.')


@writer(PRO)
def equal_prices(r, v):
    p = r.choice([10, 12, 15, 20, 25, 30, 5])
    if v % 2 == 0:
        f = Fr(p * p, 100)
        return Q(f'A dealer sells two fans at the same price. On one the dealer gains {p}% and on the other loses {p}%. What is the overall gain or loss per cent?', f'Loss of {num(f)}%',
                 [f'Gain of {num(f)}%', 'No gain, no loss', f'Loss of {num(2*f if p != 5 else Fr(1, 2))}%'],
                 f'When two articles are sold at the same price, one at a gain and the other at a loss of x%, there is always a loss of {m(over("x^2", 100))}%. Here it is {m(over(f"{p}^2", 100))} = {num(f)}%.')
    def t(r):
        S = r.choice([2400, 3600, 4800, 5400, 6000, 7200, 9600, 9900])
        p = r.choice([10, 20, 25, 20])
        a, b = Fr(S * 100, 100 + p), Fr(S * 100, 100 - p)
        return (S, p, a, b) if a.denominator == 1 and b.denominator == 1 else None
    S, p, a, b = find(r, t)
    loss = a + b - 2 * S
    return Q(f'Two chairs are sold for {rs(S)} each. One is sold at a profit of {p}% and the other at a loss of {p}%. What is the total loss?', rs(loss),
             wrong(r, loss, [b - a, 0, loss * 2], [50, 40, 100], fmt=rs),
             f'Cost of the first = {rs(S)} × 100 ÷ {100+p} = {rs(a)}. Cost of the second = {rs(S)} × 100 ÷ {100-p} = {rs(b)}. Total cost = {rs(a+b)} and total sale = {rs(2*S)}, so the loss is {rs(loss)}.')


@writer(PRO)
def articles(r, v):
    def t(r):
        n, k = r.randint(12, 40), r.randint(8, 32)
        f = Fr(100 * (n - k), k)
        return (n, k, f) if f.denominator == 1 and 8 < abs(f) < 70 else None
    n, k, f = find(r, t)
    word = 'gain' if f > 0 else 'loss'
    f2 = Fr(100 * (n - k), n)
    fmt = lambda x: f'{num(abs(x))}%' if x.denominator == 1 else f'{dec(abs(x))}%'
    return Q(f'The cost price of {n} pens is equal to the selling price of {k} pens. What is the {word} per cent?', fmt(f),
             wrong(r, abs(f), [abs(f2), abs(f) + 5], [5, 2, 4], fmt=fmt),
             f'Let each pen cost ₹1. The selling price of {k} pens is ₹{n}, and their cost is ₹{k}. The {word} is {abs(n-k)} on {k}, which is {m(over(abs(n-k), k))} × 100 = {fmt(f)}.')


@writer(PRO)
def free_items(r, v):
    def t(r):
        b, f_ = r.choice([(4, 1), (3, 1), (9, 1), (5, 3), (7, 3), (6, 2)])
        d = Fr(100 * f_, b + f_)
        return (b, f_, d) if d.denominator <= 2 else None
    b, f_, d = find(r, t)
    return Q(f'A shop offers “Buy {b}, get {f_} free” on a brand of soap. What discount per cent is this offer equal to?', f'{num(d)}%',
             wrong(r, d, [Fr(100 * f_, b) if Fr(100 * f_, b).denominator <= 2 else None, d + 5, d - 5], [2, 4], fmt=lambda x: num(x, 1) + '%'),
             f'The customer gets {b+f_} soaps and pays for {b}. Discount = {m(over(f_, b+f_))} × 100 = {num(d)}%.')


@writer(PRO)
def extra_rupees(r, v):
    def t(r):
        a, b = r.choice([5, 6, 8, 10, 12, 15]), r.choice([5, 8, 10, 12, 15, 18, 20])
        C = r.randrange(800, 9000, 50)
        k = Fr(C * (a + b), 100)
        return (a, b, C, k) if k.denominator == 1 else None
    a, b, C, k = find(r, t)
    item = ['book rack', 'pressure cooker', 'wall clock'][v % 3]
    return Q(f'A {item} is sold at a loss of {a}%. If it had been sold for {rs(k)} more, there would have been a gain of {b}%. What is the cost price of the {item}?', rs(C),
             wrong(r, C, [Fr(k * 100, b) if Fr(k * 100, b).denominator == 1 else None, C + 200, C - 200, C + 100], [50, 150], fmt=rs),
             f'The two selling prices differ by {a}% + {b}% = {a+b}% of the cost. So {a+b}% of the cost = {rs(k)}, and the cost = {rs(k)} × 100 ÷ {a+b} = {rs(C)}.')


@writer(PRO)
def mark_up(r, v):
    def t(r):
        a, d = r.choice([20, 25, 30, 35, 40, 50, 60]), r.choice([10, 12, 15, 16, 20, 25, 30])
        f = Fr((100 + a) * (100 - d), 100) - 100
        return (a, d, f) if f != 0 and f.denominator <= 2 and abs(f) >= 2 else None
    a, d, f = find(r, t)
    w = 'Profit' if f > 0 else 'Loss'
    o = 'Loss' if f > 0 else 'Profit'
    F_ = lambda s, x: f'{s} of {num(abs(x), 1)}%'
    return Q(f'A shopkeeper marks goods {a}% above the cost price and then allows a discount of {d}%. What is the profit or loss per cent?', F_(w, f),
             [F_(w if a - d > 0 else o, a - d) if F_(w if a - d > 0 else o, a - d) != F_(w, f) else F_(w, abs(f) + 5), F_(o, f), F_(w, abs(f) + 3 if F_(w, abs(f) + 3) != F_('Profit', a - d) else abs(f) + 4)],
             f'Let the cost be 100. Marked price = {100+a}. Selling price = {100+a} × {num(Fr(100-d,100))} = {num(100+f)}. So there is a {w.lower()} of {num(abs(f))}%.')


@writer(PRO)
def two_lots(r, v):
    def t(r):
        q = r.choice([60, 80, 100, 120, 150, 200])
        part = r.choice([Fr(1, 4), Fr(2, 5), Fr(1, 2), Fr(3, 5), Fr(3, 4)])
        a, f = r.choice([8, 10, 12, 15, 20]), r.choice([10, 12, 14, 15, 16, 18])
        b = (f - part * a) / (1 - part)
        return (q, part, a, f, b) if b.denominator == 1 and 0 < b < 40 and b != f and (q * part).denominator == 1 else None
    q, part, a, f, b = find(r, t)
    return Q(f'A trader has {q} kg of tea. {num(q*part)} kg of it is sold at a profit of {a}%. At what profit per cent should the rest be sold to gain {f}% on the whole?', f'{num(b)}%',
             wrong(r, b, [2 * f - a, b + 2, b - 2], [1, 3, 4], fmt=lambda x: num(x) + '%'),
             f'Let 1 kg cost ₹1. Total profit wanted = {f}% of {q} = ₹{num(Fr(q*f,100))}. The first lot gives {a}% of {num(q*part)} = ₹{num(q*part*a/100)}. The remaining {num(q*(1-part))} kg must give ₹{num(Fr(q*f,100)-q*part*a/100)}, which is {num(b)}%.')


# ---------------------------------------------------------------- interest
@writer(INT)
def half_yearly(r, v):
    def t(r):
        P = r.randrange(24000, 96000, 100 if v % 2 else 1000)
        R = r.choice([4, 6, 8, 10, 12, 14, 16, 18, 20])
        return P, R, Fr(P * (200 + R) ** 2, 40000)
    P, R, A = find(r, t)
    x = int(rnd(A))
    exact = A.denominator == 1
    who = names(r)
    yearly = P * Fr(100 + R, 100)
    q = [f'{who} invests {rs(P)} at {R}% per annum for 1 year at compound interest, compounded half-yearly. What amount does {who} receive{"" if exact else " (to the nearest rupee)"}?',
         f'What will {rs(P)} amount to in 1 year at {R}% per annum compound interest, if the interest is compounded half-yearly{"" if exact else " (to the nearest rupee)"}?'][v % 2]
    return Q(q, rs(x), wrong(r, x, [int(rnd(yearly)), x + 100, x + 1000, x - 480, int(rnd(P * Fr(200 + R, 200)))], [90, 360, 450], fmt=rs),
             f'Rate for half a year = {num(Fr(R,2))}% and there are 2 half-years. Amount = {rs(P)} × {num(1+Fr(R,200))} × {num(1+Fr(R,200))} = {rs(rnd(A,2) if not exact else A)}{"" if exact else f", or {rs(x)} to the nearest rupee"}.')


@writer(INT)
def two_amounts(r, v):
    def t(r):
        n1 = 2
        n2 = r.choice([3, 4, 5])
        I = r.choice([150, 200, 250, 300, 350, 400, 450, 500, 600])
        P = r.randrange(800, 6000, 50)
        R = Fr(100 * I, P)
        return (n1, n2, I, P, R) if 3 < R < 45 else None
    n1, n2, I, P, R = find(r, t, lambda *a: (a[4].denominator == 1) == (v % 2 == 0))
    exact = R.denominator == 1
    A, B = P + n1 * I, P + n2 * I
    fmt = (lambda x: num(x, 2) + '%') if exact else (lambda x: dec(x) + '%')
    return Q(f'A sum of money lent at simple interest amounts to {rs(A)} in {n1} years and to {rs(B)} in {n2} years. What is the rate of interest per annum{"" if exact else " (rounded off to two decimal places)"}?', fmt(R),
             wrong(r, R, [Fr(100 * I, A), R + 1, R - 1, R * 2], [2, 3], fmt=fmt),
             f'Interest for {n2-n1} year{"s" if n2-n1 > 1 else ""} = {rs(B)} − {rs(A)} = {rs(B-A)}{f", so the interest for 1 year is {rs(I)}" if n2 - n1 > 1 else ""}. Principal = {rs(A)} − {n1} × {rs(I)} = {rs(P)}. Rate = {m(over(I, P))} × 100 = {fmt(R)}.')


@writer(INT)
def emi(r, v):
    P = r.choice([18000, 24000, 30000, 36000, 40000, 45000, 48000, 60000])
    k = r.choice([5, 6, 7, 8, 9, 10])
    i = r.choice([Fr(1, 100), Fr(3, 200), Fr(2, 100)])
    g = (1 + i) ** k
    E = P * i * g / (g - 1)
    R = i * 1200
    x = int(rnd(E))
    item = ['refrigerator', 'television', 'computer', 'air conditioner'][v % 4]
    simple = int(rnd(Fr(P, k)))
    return Q(f'A {item} costing {rs(P)} is bought on loan and paid for in {k} equal monthly instalments. The interest is {num(R)}% per annum, compounded monthly. Which of these is closest to each instalment?', rs(x),
             wrong(r, x, [simple, x + 180, x - 210 if x - 210 != simple else x - 240, x + 320, int(rnd(P * (1 + i * k) / k)) + 95], [150, 260], fmt=rs),
             f'Monthly rate i = {num(i*100)}% and n = {k}. Instalment = ${over("P i (1 + i)^n", "(1 + i)^n - 1")}$ with $(1 + i)^n$ = {num(Fr(1)+i)}$^{{{k}}}$ ≈ {num(rnd(g,4))}. This gives about {rs(x)}. (Without interest it would be {rs(simple)}.)')


@writer(INT)
def present_value(r, v):
    def t(r):
        P = r.randrange(5000, 26000, 500)
        R, n = r.choice([(5, 2), (10, 2), (8, 2), (20, 2), (10, 3), (4, 2), (5, 3), (20, 3), (12, 2)])
        A = P * Fr(100 + R, 100) ** n
        return (P, R, n, A) if (A * 100).denominator == 1 else None
    P, R, n, A = find(r, t)
    si = int(rnd(A * 100 / (100 + R * n)))
    return Q([f'{rs(A)} is due at the end of {n} years. If the rate of interest is {R}% per annum, compounded annually, what is its present value?',
              f'What sum must be invested now at {R}% per annum compound interest, compounded annually, to get {rs(A)} after {n} years?'][v % 2], rs(P),
             wrong(r, P, [P + 500, P - 500, P + 1000, round(si, -1)], [250, 750], fmt=rs),
             f'Present value = {rs(A)} ÷ {num(Fr(100+R,100))}{"²³"[n-2]} = {rs(A)} ÷ {num(Fr(100+R,100)**n)} = {rs(P)}.')


@writer(INT)
def monthly_gap(r, v):
    P = r.choice([12000, 15000, 20000, 25000, 30000, 40000])
    R, k = r.choice([(12, 3), (12, 2), (18, 2), (24, 2), (24, 3), (18, 3)])
    i = Fr(R, 1200)
    ci = P * ((1 + i) ** k - 1)
    si = P * i * k
    d = ci - si
    x = rnd(d, 2)
    fmt = lambda y: rs(y, 2)
    return Q(f'{rs(P)} is invested at {R}% per annum for {k} months. What is the difference between the compound interest, compounded monthly, and the simple interest for this period? (Round off to two decimal places.)', fmt(d),
             wrong(r, d, [d * 2, d / 2, P * i * i, d + 1], [2, 3], fmt=fmt),
             f'Rate for a month = {num(i*100)}%. Simple interest = {rs(si)}. Compound interest = {rs(P)} × ({num(1+i)}{"²³"[k-2]} − 1) = {rs(ci, 2)}. The difference is {fmt(d)}.')


@writer(INT)
def day_count(r, v):
    import datetime as dt
    def t(r):
        y = r.choice([2024, 2028]) if v % 2 == 0 else r.choice([2025, 2026])
        a = dt.date(y, r.choice([1, 2]), r.randint(5, 26))
        n = r.choice([73, 146]) if v % 2 else r.choice([61, 122, 183])
        b = a + dt.timedelta(days=n)
        year = 366 if y % 4 == 0 else 365
        P, R = r.choice([6000, 7300, 9000, 12000, 15000, 18000, 24000]), r.choice([4, 5, 6, 8, 10, 12])
        I = Fr(P * R * n, 100 * year)
        return (y, a, b, n, year, P, R, I) if I.denominator == 1 and I > 30 else None
    y, a, b, n, year, P, R, I = find(r, t)
    D = lambda d: f'{d.day} {d.strftime("%B")} {d.year}'
    leap = f'a leap year of {year} days' if year == 366 else f'a year of {year} days'
    return Q(f'Find the simple interest on {rs(P)} at {R}% per annum, deposited on {D(a)} and withdrawn on {D(b)}. (Leave out the day of deposit, count the day of withdrawal, and take the actual number of days in {y}.)', rs(I),
             wrong(r, I, [I + 2, I - 2, I + 5, Fr(P * R, 100 * 12) * (b.month - a.month) if (Fr(P * R, 1200) * (b.month - a.month)).denominator == 1 else None], [1, 3, 4], fmt=rs),
             f'From {D(a)} to {D(b)} there are {n} days, and {y} is {leap}. {n} ÷ {year} = {fr(Fr(n, year))}. Interest = {rs(P)} × {m(over(R, 100))} × {fr(Fr(n, year))} = {rs(I)}.')


@writer(INT)
def second_year(r, v):
    def t(r):
        P = r.randrange(3000, 16000, 100)
        R = r.choice([5, 10, 15, 20, 25, 30, 12])
        I = Fr(P * R * (100 + R), 10000)
        return (P, R, I) if I.denominator == 1 else None
    P, R, I = find(r, t)
    return Q([f'A sum is invested at {R}% per annum, compounded annually. If the interest for the second year alone is {rs(I)}, what is the sum?',
              f'At {R}% per annum compound interest, the interest earned only in the second year on a certain sum is {rs(I)}. Find the sum.'][v % 2], rs(P),
             wrong(r, P, [I * 100 / R if (I * 100 / R).denominator == 1 else None, P + 200, P - 200, P + 400], [100, 300], fmt=rs),
             f'Interest of the second year = {R}% of the amount after one year. So that amount = {rs(I)} × 100 ÷ {R} = {rs(I*100/R)}. The sum = {rs(I*100/R)} ÷ {num(Fr(100+R,100))} = {rs(P)}.')


@writer(INT)
def gap_two_years(r, v):
    def t(r):
        P = r.randrange(4000, 30000, 250)
        R = r.choice([4, 5, 6, 8, 10, 12, 15])
        d = Fr(P * R * R, 10000)
        return (P, R, d) if d.denominator == 1 and d > 15 else None
    P, R, d = find(r, t)
    if v % 2 == 0:
        return Q(f'The difference between the compound interest (compounded annually) and the simple interest on a sum for 2 years at {R}% per annum is {rs(d)}. What is the sum?', rs(P),
                 wrong(r, P, [P + 500, P - 500, P + 1000, d * 100 // R], [250, 750], fmt=rs),
                 f'For 2 years the difference = $P\\left({over("R", 100)}\\right)^2$. So P = {rs(d)} × $\\left({over(100, R)}\\right)^2$ = {rs(P)}.')
    return Q(f'What is the difference between the compound interest (compounded annually) and the simple interest on {rs(P)} for 2 years at {R}% per annum?', rs(d),
             wrong(r, d, [d * 2, d + 5, Fr(P * R, 1000) if Fr(P * R, 1000).denominator == 1 else None], [2, 4, 10], fmt=rs),
             f'For 2 years the difference = $P\\left({over("R", 100)}\\right)^2$ = {rs(P)} × $\\left({over(R, 100)}\\right)^2$ = {rs(d)}.')


@writer(INT)
def gap_three_years(r, v):
    def t(r):
        P = r.randrange(4000, 50000, 1000)
        R = r.choice([5, 10, 20, 4])
        d = Fr(P * R * R * (300 + R), 1000000)
        return (P, R, d) if d.denominator == 1 else None
    P, R, d = find(r, t)
    return Q(f'The difference between the compound interest (compounded annually) and the simple interest on a sum for 3 years at {R}% per annum is {rs(d)}. What is the sum?', rs(P),
             wrong(r, P, [P + 1000, P - 1000, P + 2000], [500, 1500], fmt=rs),
             f'For 3 years the difference = $P\\left({over("R", 100)}\\right)^2\\left(3 + {over("R", 100)}\\right)$. Here it is P × {num(Fr(R*R,10000))} × {num(3+Fr(R,100))} = {num(Fr(R*R*(300+R),1000000))}P = {rs(d)}. So P = {rs(P)}.')


@writer(INT)
def grows_times(r, v):
    if v % 2 == 0:
        n, k = r.choice([(8, 3), (6, 4), (12, 3), (10, 4), (9, 5), (7, 4)])
        x = n * (k - 1)
        return Q(f'A sum of money doubles itself in {n} years at simple interest. In how many years will it become {k} times itself at the same rate?', f'{x} years',
                 wrong(r, x, [n * k, n * k // 2, 2 ** (k - 1) * n], [2, 4, 6], fmt=lambda y: num(y) + ' years'),
                 f'To double, the interest must equal the principal, and this takes {n} years. To become {k} times, the interest must be {k-1} times the principal. So the time is {k-1} × {n} = {x} years.')
    n, k, e = r.choice([(4, 8, 3), (5, 8, 3), (3, 16, 4), (6, 8, 3), (4, 32, 5), (5, 16, 4)])
    x = n * e
    return Q(f'A sum of money doubles itself in {n} years at compound interest, compounded annually. In how many years will it become {k} times itself at the same rate?', f'{x} years',
             wrong(r, x, [n * (k - 1), n * k // 2, n * (e + 1)], [2, 3], fmt=lambda y: num(y) + ' years'),
             f'The sum doubles every {n} years, and {k} = 2 multiplied by itself {e} times. So the time is {e} × {n} = {x} years.')


@writer(INT)
def rate_from_amounts(r, v):
    def t(r):
        P = r.randrange(2000, 12000, 250)
        R = r.choice([5, 8, 10, 12, 15, 20])
        a = P * Fr(100 + R, 100) ** 2
        b = a * (100 + R) / 100
        return (P, R, a, b) if a.denominator == 1 and b.denominator == 1 else None
    P, R, a, b = find(r, t)
    if v % 2 == 0:
        return Q(f'A sum of money amounts to {rs(a)} in 2 years and to {rs(b)} in 3 years at compound interest, compounded annually. What is the rate of interest per annum?', f'{R}%',
                 wrong(r, R, [R + 2, R - 2, R + 5], [1, 3], fmt=lambda y: num(y) + '%'),
                 f'The interest of the third year is {rs(b)} − {rs(a)} = {rs(b-a)}. It is earned on {rs(a)}. Rate = {m(over(num(b-a).replace(",", ""), num(a).replace(",", "")))} × 100 = {R}%.')
    return Q(f'A sum of money amounts to {rs(a)} in 2 years and to {rs(b)} in 3 years at compound interest, compounded annually. What is the sum?', rs(P),
             wrong(r, P, [P + 250, P - 250, P + 500], [125, 375], fmt=rs),
             f'{rs(b)} ÷ {rs(a)} = {num(Fr(100+R,100))}, so the rate is {R}%. Then the sum = {rs(a)} ÷ {num(Fr(100+R,100))}² = {rs(P)}.')


@writer(INT)
def split_loan(r, v):
    def t(r):
        T = r.choice([12000, 15000, 18000, 20000, 24000, 25000, 30000])
        a, b = r.choice([(6, 9), (5, 8), (8, 12), (7, 10), (6, 10), (9, 12)])
        x = r.randrange(3000, T - 3000, 500)
        I = Fr(x * a + (T - x) * b, 100)
        return (T, a, b, x, I) if I.denominator == 1 and x != T - x else None
    T, a, b, x, I = find(r, t)
    return Q(f'{rs(T)} is lent in two parts at simple interest, one part at {a}% and the other at {b}% per annum. If the total interest for one year is {rs(I)}, how much was lent at {a}%?', rs(x),
             wrong(r, x, [T - x, x + 500, x - 500, x + 1000], [1500], fmt=rs),
             f'If all the money were lent at {b}%, the interest would be {rs(Fr(T*b,100))}, which is {rs(Fr(T*b,100)-I)} more. Every ₹100 lent at {a}% reduces it by ₹{b-a}. So the part at {a}% is {rs(Fr(T*b,100)-I)} × 100 ÷ {b-a} = {rs(x)}.')


@writer(INT)
def equal_yearly(r, v):
    def t(r):
        R = r.choice([5, 10, 20, 25, 4])
        g = Fr(100 + R, 100)
        x = r.randrange(1000, 20000, 1) if R == 4 else r.randrange(11, 200) * (121 if R == 10 else 441 if R == 5 else 36 if R == 20 else 25)
        P = x / g + x / g ** 2
        return (R, x, P, g) if P.denominator == 1 and 2000 < P < 50000 else None
    R, x, P, g = find(r, t)
    return Q(f'A loan of {rs(P)} is to be paid back in two equal yearly instalments. If the rate of interest is {R}% per annum, compounded annually, what is each instalment?', rs(x),
             wrong(r, x, [int(rnd(P * g / 2)), int(rnd(P / 2)) + 120, x + 90, x - 110], [50, 150], fmt=rs),
             f'Let each instalment be x. Its present values are $x {chr(92)}div {num(g)}$ and $x {chr(92)}div {num(g*g)}$. So x × ({fr(1/g)} + {fr(1/g**2)}) = {rs(P)}, which gives x = {rs(P)} × {fr(1/(1/g+1/g**2))} = {rs(x)}.')


@writer(INT)
def changing_rates(r, v):
    def t(r):
        P = r.randrange(10000, 50000, 1000)
        a, b, c = r.sample([4, 5, 6, 8, 10, 12, 15, 20], 3)
        A = Fr(P) * (100 + a) / 100 * (100 + b) / 100 * (100 + c) / 100
        return (P, a, b, c, A) if A.denominator == 1 else None
    P, a, b, c, A = find(r, t)
    ci = A - P
    return Q(f'What is the compound interest on {rs(P)} for 3 years, if the rate of interest is {a}% for the first year, {b}% for the second year and {c}% for the third year?', rs(ci),
             wrong(r, ci, [Fr(P * (a + b + c), 100), ci + 100, ci - 100], [60, 120, 200], fmt=rs),
             f'Amount = {rs(P)} × {num(Fr(100+a,100))} × {num(Fr(100+b,100))} × {num(Fr(100+c,100))} = {rs(A)}. Compound interest = {rs(A)} − {rs(P)} = {rs(ci)}.')


@writer(INT)
def borrow_lend(r, v):
    def t(r):
        P = r.choice([5000, 6000, 7500, 8000, 10000, 12000, 15000])
        a, b = r.choice([(4, 5), (5, 10), (8, 10), (6, 10), (10, 12)])
        gain = P * (Fr(100 + b, 100) ** 2 - 1) - Fr(P * a * 2, 100)
        return (P, a, b, gain) if gain.denominator == 1 else None
    P, a, b, gain = find(r, t)
    who = names(r)
    ci = P * (Fr(100 + b, 100) ** 2 - 1)
    return Q(f'{who} borrows {rs(P)} for 2 years at {a}% per annum simple interest and lends it at once for 2 years at {b}% per annum compound interest, compounded annually. What is the gain in the whole transaction?', rs(gain),
             wrong(r, gain, [Fr(P * (b - a) * 2, 100), ci, gain + 50], [25, 75, 20], fmt=rs),
             f'Interest paid = {rs(P)} × {a} × 2 ÷ 100 = {rs(Fr(2*P*a,100))}. Interest received = {rs(P)} × ({num(Fr(100+b,100))}² − 1) = {rs(ci)}. Gain = {rs(ci)} − {rs(Fr(2*P*a,100))} = {rs(gain)}.')


@writer(INT)
def rate_equals_time(r, v):
    k = r.choice([(4, 25), (9, 25), (16, 25), (49, 100), (9, 100), (81, 100), (1, 4)])
    f = Fr(*k)
    x = isqrt((f * 100).numerator)
    return Q(f'The simple interest on a sum is {fr(f)} of the principal. If the rate per cent per annum is equal to the number of years, what is the rate of interest?', f'{x}%',
             wrong(r, x, [f * 100, x * 2, x + 1], [2, 3], fmt=lambda y: num(y) + '%'),
             f'Let the rate and the time both be x. Then ${over("P {} x {} x".format(chr(92)+"times", chr(92)+"times"), 100)} = {frac(f)} P$, so $x^2$ = {num(f*100)} and x = {x}. The rate is {x}%.')
