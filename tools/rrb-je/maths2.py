"""Mathematics, part 2: ratio, average, work, speed, algebra."""
from kit import *

RAT = 'Ratio, partnership and mixture'
AVG = 'Average and ages'
WRK = 'Time and work, pipes'
SPD = 'Speed, time and distance'
ALG = 'Algebra'


# ---------------------------------------------------------------- ratio, partnership, mixture
@writer(RAT)
def three_parts(r, v):
    """Half of the first, a quarter of the second and an eighth of the third part are equal: one of these came in every shift."""
    names_ = {2: 'half', 3: 'one-third', 4: 'one-fourth', 5: 'one-fifth', 6: 'one-sixth', 7: 'one-seventh', 8: 'one-eighth', 9: 'one-ninth'}
    a, b, c = [(2, 4, 8), (2, 3, 6), (2, 4, 8), (3, 4, 5), (2, 4, 8), (2, 5, 7), (2, 4, 8), (3, 5, 8), (2, 4, 8), (4, 5, 9), (2, 4, 8)][v % 11]
    s = a + b + c
    k = r.randint(180, 2400)
    T = s * k
    i = [2, 0, 1][v % 3]
    part = (a, b, c)[i] * k
    word = ['first', 'second', 'third'][i]
    q = [f'Divide {rs(T)} into three parts so that {names_[a]} of the first part, {names_[b]} of the second part and {names_[c]} of the third part are equal. Find the {word} part.',
         f'{rs(T)} is divided among three persons in such a way that {names_[a]} of the first share, {names_[b]} of the second share and {names_[c]} of the third share are equal. What is the {word} share?'][v % 2]
    return Q(q, rs(part), wrong(r, part, [x * k for x in (a, b, c) if x * k != part] + [part + 100, part - 100], [200, 300], fmt=rs),
             f'Let each of the equal values be k. The parts are {a}k, {b}k and {c}k, so {s}k = {rs(T)} and k = {rs(k)}. The {word} part = {(a,b,c)[i]} × {rs(k)} = {rs(part)}.')


@writer(RAT)
def partners(r, v):
    def t(r):
        A, B = r.randrange(120, 480, 2), r.randrange(120, 480, 2)
        g = gcd(A, B)
        a, b = A // g, B // g
        if a == b or a + b > 320:
            return None
        k = r.randint(60, 420)
        return (A, B, a, b, k) if 12000 < (a + b) * k < 90000 else None
    A, B, a, b, k = find(r, t)
    P = (a + b) * k
    x, y = names(r, 2)
    who, mine = (x, a) if v % 2 == 0 else (y, b)
    return Q(f'{x} and {y} start a business with {rs(A*100)} and {rs(B*100)} respectively. At the end of the year the profit is {rs(P)}. What is the share of {who}?', rs(mine * k),
             wrong(r, mine * k, [(a + b - mine) * k, mine * k + 50, mine * k - 50], [20, 100], fmt=rs),
             f'Both invest for the same time, so the profit is shared in the ratio {rs(A*100)} : {rs(B*100)} = {a} : {b}. The share of {who} = {rs(P)} × {fr(mine, a+b) if gcd(mine, a+b) == 1 else m(over(mine, a+b))} = {rs(mine*k)}.')


@writer(RAT)
def partners_change(r, v):
    def t(r):
        A, B = r.randrange(20, 90, 2) * 100, r.randrange(20, 90, 2) * 100
        mth = r.choice([3, 4, 5, 6, 8])
        up, dn = r.randrange(6, 40, 2) * 100, r.randrange(4, 30, 2) * 100
        if dn >= B - 500 or A == B:
            return None
        x = A * mth + (A + up) * (12 - mth)
        y = B * mth + (B - dn) * (12 - mth)
        g = gcd(x, y)
        a, b = x // g, y // g
        if a + b > 90 or a == b:
            return None
        k = r.randint(300, 1500)
        return (A, B, mth, up, dn, x, y, a, b, k) if 15000 < (a + b) * k < 90000 else None
    A, B, mth, up, dn, x, y, a, b, k = find(r, t)
    P = (a + b) * k
    p, q = names(r, 2)
    who, mine = (p, a) if v % 2 == 0 else (q, b)
    naive = Fr(P * (A if v % 2 == 0 else B), A + B)
    return Q(f'{p} and {q} start a business with {rs(A)} and {rs(B)} respectively. After {mth} months, {p} puts in {rs(up)} more and {q} takes out {rs(dn)}. If the profit at the end of the year is {rs(P)}, what is the share of {who}?', rs(mine * k),
             wrong(r, mine * k, [(a + b - mine) * k, int(rnd(naive)), mine * k + 120, mine * k - 120], [60, 180], fmt=rs),
             f'Capital × months: {p} has {num(A)} × {mth} + {num(A+up)} × {12-mth} = {num(x)}, and {q} has {num(B)} × {mth} + {num(B-dn)} × {12-mth} = {num(y)}. The ratio is {a} : {b}. The share of {who} = {rs(P)} × {m(over(mine, a+b))} = {rs(mine*k)}.')


@writer(RAT)
def charity(r, v):
    def t(r):
        a, b = r.choice([(2, 5), (3, 5), (4, 7), (5, 8), (3, 7), (2, 9), (5, 9), (4, 9)])
        c = r.choice([5, 10, 15, 20, 25])
        k = r.randint(200, 900)
        part = a * k
        P = Fr((a + b) * k * 100, 100 - c)
        return (a, b, c, part, P) if P.denominator == 1 else None
    a, b, c, part, P = find(r, t)
    x, y = names(r, 2)
    rest = P * (100 - c) / 100
    return Q(f'{x} and {y} invest in a business in the ratio {a} : {b}. {c}% of the total profit is given to charity and the rest is divided in the ratio of the investments. If {x} gets {rs(part)}, what is the total profit?', rs(P),
             wrong(r, P, [rest, P + 100, P - 100, rest * (100 + c) / 100], [50, 150, 200], fmt=rs),
             f'After charity, the profit left = {rs(part)} × {m(over(a+b, a))} = {rs(rest)}. This is {100-c}% of the total. Total profit = {rs(rest)} × 100 ÷ {100-c} = {rs(P)}.')


@writer(RAT)
def strengths(r, v):
    def t(r):
        a, b = sorted(r.sample([12, 15, 18, 20, 25, 30, 35, 40, 45, 50, 60, 70], 2))
        x, y = r.sample(range(3, 16), 2)
        f = Fr(a * x + b * y, x + y)
        return (a, b, x, y, f) if f.denominator == 1 and b - a >= 10 else None
    a, b, x, y, f = find(r, t)
    f = int(f)
    liquid = ['acid', 'salt', 'sugar'][v % 3]
    if v % 2 == 0:
        return Q(f'One solution contains {a}% {liquid} and another contains {b}% {liquid}. If {x} litres of the first are mixed with {y} litres of the second, what is the percentage of {liquid} in the mixture?', f'{num(f)}%',
                 wrong(r, f, [Fr(a + b, 2) if Fr(a + b, 2).denominator == 1 else None, Fr(a * y + b * x, x + y) if Fr(a * y + b * x, x + y).denominator == 1 else None, f + 2, f - 2], [1, 3], fmt=lambda z: num(z) + '%'),
                 f'{liquid.capitalize()} in the mixture = {a}% of {x} + {b}% of {y} = {num(Fr(a*x,100))} + {num(Fr(b*y,100))} = {num(Fr(a*x+b*y,100))} litres in {x+y} litres. Percentage = {num(Fr(a*x+b*y,100))} ÷ {x+y} × 100 = {num(f)}%.')
    g = gcd(b - f, f - a)
    p, q = (b - f) // g, (f - a) // g
    right = f'{num(p)} : {num(q)}'
    w = []
    for c in [(q, p), (p + 1, q), (p, q + 1), (p + 1, q + 2), (p + 2, q + 1)]:
        h = gcd(c[0], c[1])
        s_ = f'{c[0] // h} : {c[1] // h}'
        if s_ != right and s_ not in w:
            w.append(s_)
    return Q(f'In what ratio must a solution with {a}% {liquid} be mixed with a solution with {b}% {liquid} to get a mixture with {num(f)}% {liquid}?', right, w[:3],
             f'By alligation the ratio is ({b} − {num(f)}) : ({num(f)} − {a}) = {num(b-f)} : {num(f-a)} = {right}.')


@writer(RAT)
def drawn_off(r, v):
    def t(r):
        V = r.choice([40, 50, 60, 64, 72, 80, 81, 100, 125, 200])
        d = r.choice([4, 5, 6, 8, 9, 10, 12, 16, 20])
        n = r.choice([2, 2, 3])
        x = V * Fr(V - d, V) ** n
        return (V, d, n, x) if (x * 100).denominator == 1 and Fr(d, V) <= Fr(1, 4) else None
    V, d, n, x = find(r, t)
    word = {2: 'once more', 3: 'two more times'}[n]
    return Q(f'A vessel contains {V} litres of milk. {d} litres of milk are taken out and replaced with water. The same is done {word} with the mixture. How much milk is now left in the vessel?', f'{num(x)} litres',
             wrong(r, x, [V - n * d, x + 2, x - 2, V * Fr(V - d, V)], [1, Fr(3, 2)], fmt=lambda z: num(z, 2) + ' litres'),
             f'Each time the part left is $1 - {over(d, V)}$ = {num(1-Fr(d,V))}. Milk left = {V} × {num(1-Fr(d,V))}{"²³"[n-2]} = {num(x)} litres.')


@writer(RAT)
def coins(r, v):
    def t(r):
        a, b, c = r.choice([(3, 4, 5), (2, 3, 5), (5, 4, 3), (4, 5, 2), (3, 5, 8), (6, 5, 4), (5, 7, 8)])
        k = r.randint(12, 40)
        val = Fr(a * k) + Fr(b * k, 2) + Fr(c * k, 4) if v % 2 == 0 else Fr(a * k * 5 + b * k * 2 + c * k)
        return (a, b, c, k, val) if val.denominator == 1 else None
    a, b, c, k, val = find(r, t)
    kinds, vals = (['₹1', '50 paise', '25 paise'], ['1', '0.5', '0.25']) if v % 2 == 0 else (['₹5', '₹2', '₹1'], ['5', '2', '1'])
    i = r.randrange(3)
    n = (a, b, c)[i] * k
    one = val / k
    return Q(f'A bag has {kinds[0]}, {kinds[1]} and {kinds[2]} coins in the ratio {a} : {b} : {c}. If the total value of the coins is {rs(val)}, how many {kinds[i]} coins are there?', num(n),
             wrong(r, n, [x * k for x in (a, b, c) if x * k != n] + [n + (a, b, c)[i], n - (a, b, c)[i]], [5, 10], fmt=num),
             f'Let the numbers be {a}k, {b}k and {c}k. Value = ({a} × {vals[0]} + {b} × {vals[1]} + {c} × {vals[2]})k = {num(one)}k = {rs(val)}, so k = {k}. The number of {kinds[i]} coins = {(a,b,c)[i]} × {k} = {n}.')


@writer(RAT)
def earn_spend(r, v):
    def t(r):
        a, b = r.choice([(5, 4), (7, 5), (4, 3), (9, 7), (8, 5), (5, 3)])
        c, d = r.choice([(3, 2), (4, 3), (5, 3), (7, 4), (9, 5), (7, 5)])
        S = r.choice([3000, 4000, 4500, 5000, 6000, 7200, 8000, 9000])
        # a x - c y = S, b x - d y = S
        det = -a * d + b * c
        if det == 0:
            return None
        x = Fr(S * (c - d), det)
        y = Fr(a * x - S, c)
        return (a, b, c, d, S, x, y) if x > 0 and y > 0 and x.denominator == 1 and y.denominator == 1 and a * x < 90000 else None
    a, b, c, d, S, x, y = find(r, t)
    p, q = names(r, 2)
    return Q(f'The monthly incomes of {p} and {q} are in the ratio {a} : {b} and their expenditures are in the ratio {c} : {d}. If each of them saves {rs(S)} a month, what is the income of {p}?', rs(a * x),
             wrong(r, a * x, [b * x, a * x + 3000, a * x - 3000, c * y], [1500, 2000, 4500], fmt=rs),
             f'Let the incomes be {a}x and {b}x and the expenditures {c}y and {d}y. Then {a}x − {c}y = {num(S)} and {b}x − {d}y = {num(S)}. Solving, x = {num(x)} and y = {num(y)}. The income of {p} = {a} × {num(x)} = {rs(a*x)}.')


@writer(RAT)
def add_water(r, v):
    def t(r):
        a, b = r.choice([(5, 3), (7, 3), (4, 1), (7, 2), (5, 2), (8, 3), (9, 4)])
        c, d = r.choice([(3, 2), (5, 4), (1, 1), (4, 3), (2, 1), (7, 5)])
        V = (a + b) * r.randint(4, 15)
        milk = Fr(V * a, a + b)
        w = milk * d / c - Fr(V * b, a + b)
        return (a, b, c, d, V, milk, w) if w > 2 and w.denominator == 1 else None
    a, b, c, d, V, milk, w = find(r, t)
    return Q(f'{V} litres of a mixture contain milk and water in the ratio {a} : {b}. How many litres of water must be added to make the ratio of milk to water {c} : {d}?', f'{num(w)} litres',
             wrong(r, w, [w + 2, w - 2, Fr(V * b, a + b)], [1, 3, 4], fmt=lambda z: num(z) + ' litres'),
             f'Milk = {num(milk)} litres and water = {num(V-milk)} litres. For the ratio {c} : {d}, water must be {num(milk)} × {m(over(d, c))} = {num(milk*d/c)} litres. Water to add = {num(milk*d/c)} − {num(V-milk)} = {num(w)} litres.')


# ---------------------------------------------------------------- average and ages
@writer(AVG)
def number_list(r, v):
    if v % 2 == 0:
        a, d, n = r.randint(3, 25), r.choice([3, 4, 5, 6, 7]), r.choice([9, 11, 13])
        L = [a + i * d for i in range(n)]
        x = a + (n // 2) * d
        return Q(f'What is the average of the numbers {", ".join(map(str, L[:-1]))} and {L[-1]}?', num(x),
                 wrong(r, x, [x + d, x - d], [1, 2]),
                 f'The numbers go up by {d} each time, so the average is the middle number. It is also ({L[0]} + {L[-1]}) ÷ 2 = {x}.')
    L = [Fr(r.randint(12, 98), 10) for _ in range(6)]
    f = sum(L) / 6
    return Q(f'What is the average of the six numbers {", ".join(num(x) for x in L[:-1])} and {num(L[-1])}? (Round off to two decimal places.)', dec(f),
             wrong(r, f, [f + 1, f - 1, sum(L) / 5], [Fr(1, 2), Fr(27, 100)], fmt=dec),
             f'Sum = {num(sum(L))}. Average = {num(sum(L))} ÷ 6 = {dec(f)}.')


@writer(AVG)
def weighted(r, v):
    if v % 2 == 0:
        n = r.choice([3, 4])
        x = r.sample(range(48, 97), n)
        w = r.sample([1, 2, 3, 4, 5], n)
        f = Fr(sum(a * b for a, b in zip(x, w)), sum(w))
        s = names(r)
        txt = ', '.join(f'{a} marks in a paper of weight {b}' for a, b in zip(x[:-1], w[:-1])) + f' and {x[-1]} marks in a paper of weight {w[-1]}'
        return Q(f'{s} scores {txt}. What is the weighted average score? (Round off to two decimal places.)', dec(f),
                 wrong(r, f, [Fr(sum(x), n), f + 1, f - 1], [2, Fr(3, 2)], fmt=dec),
                 f'Weighted average = ({" + ".join(f"{a} × {b}" for a, b in zip(x, w))}) ÷ ({" + ".join(map(str, w))}) = {num(sum(a*b for a, b in zip(x, w)))} ÷ {sum(w)} = {dec(f)}.')
    def t(r):
        a, b = r.sample(range(3, 13), 2)
        p, q = r.sample(range(240, 980, 20), 2)
        f = Fr(a * p + b * q, a + b)
        return (a, b, p, q, f) if f.denominator == 1 else None
    a, b, p, q, f = find(r, t)
    item = ['shirts', 'bags'][v // 2 % 2]
    return Q(f'A shop sells {a} {item} at {rs(p)} each and {b} {item} at {rs(q)} each. What is the average price of one {item[:-1]}?', rs(f),
             wrong(r, f, [Fr(p + q, 2), Fr(a * q + b * p, a + b) if Fr(a * q + b * p, a + b).denominator == 1 else None, f + 20, f - 20], [10, 30], fmt=rs),
             f'Total price = {a} × {rs(p)} + {b} × {rs(q)} = {rs(a*p+b*q)} for {a+b} {item}. Average = {rs(a*p+b*q)} ÷ {a+b} = {rs(f)}.')


@writer(AVG)
def boys_girls(r, v):
    def t(r):
        p = r.choice([10, 15, 20, 25, 30, 40, 50])
        a, b = r.choice([(2, 3), (3, 2), (5, 7), (4, 5), (3, 5), (5, 3), (7, 5), (7, 3), (1, 2), (4, 1)])
        g = Fr(r.randint(80, 150), 2)
        av = (a * g * (100 + p) / 100 + b * g) / (a + b)
        return (p, a, b, g, av) if av.denominator == 1 and av < 95 else None
    p, a, b, g, av = find(r, t)
    bo = g * (100 + p) / 100
    ask_boys = v % 3 == 2 and (bo * 2).denominator == 1
    ans = bo if ask_boys else g
    who = 'boys' if ask_boys else 'girls'
    return Q(f'The average marks of a class in a test are {num(av)}. The average of the boys is {p}% more than the average of the girls. If the numbers of boys and girls are in the ratio {a} : {b}, what is the average of the {who}?', num(ans),
             wrong(r, ans, [g if ask_boys else bo if (bo * 2).denominator == 1 else None, ans + 2, ans - 2, ans + Fr(3, 2)], [1, 3], fmt=num),
             f'Let the average of the girls be x, so the boys have {num(Fr(100+p,100))}x. Then ({a} × {num(Fr(100+p,100))}x + {b}x) ÷ {a+b} = {num(av)}, so {num(a*Fr(100+p,100)+b)}x = {num(av*(a+b))} and x = {num(g)}.' + (f' The average of the boys = {num(Fr(100+p,100))} × {num(g)} = {num(bo)}.' if ask_boys else ''))


@writer(AVG)
def ages_ratio(r, v):
    def t(r):
        ago, later = r.choice([3, 4, 5, 6, 8, 10]), r.choice([2, 4, 5, 6, 8, 10])
        a, b = r.choice([(5, 4), (4, 3), (3, 2), (7, 5), (6, 5), (5, 3), (7, 6), (2, 1)])
        k = r.randint(3, 9)
        x, y = a * k + ago, b * k + ago
        g = gcd(x + later, y + later)
        c, d = (x + later) // g, (y + later) // g
        return (ago, later, a, b, k, x, y, c, d) if c <= 15 and (c, d) != (a, b) and x < 62 else None
    ago, later, a, b, k, x, y, c, d = find(r, t)
    p, q = names(r, 2)
    kind = v % 3
    ans, ask = [(x, f'What is the present age of {p}?'), (x - y, 'What is the difference between their present ages?'), (x + y, 'What is the sum of their present ages?')][kind]
    A, B = [('' if n == 1 else str(n)) + 'k' for n in (a, b)]
    return Q(f'{ago} years ago, the ages of {p} and {q} were in the ratio {a} : {b}. {later} years from now, the ratio of their ages will be {c} : {d}. {ask}', f'{ans} years',
             wrong(r, ans, [[y, x - ago, x + later], [k + 1, a * k - b * k + 2], [x + y - 2 * ago, x + y + 2 * later]][kind], [1, 2, 4], fmt=lambda z: num(z) + ' years'),
             f'Let their ages {ago} years ago be {A} and {B}. After {ago} + {later} = {ago+later} years, ({A} + {ago+later}) : ({B} + {ago+later}) = {c} : {d}. This gives k = {k}. The present ages are {a*k} + {ago} = {x} years and {b*k} + {ago} = {y} years' + ['.', f', and the difference is {x-y} years.', f', and the sum is {x+y} years.'][kind])


@writer(AVG)
def ages_sum(r, v):
    def t(r):
        ago = r.choice([4, 5, 6, 7, 8])
        x, y = r.randint(24, 58), r.randint(12, 40)
        return (ago, x, y) if x - y >= 7 and y > ago + 2 else None
    ago, x, y = find(r, t)
    p, q = names(r, 2)
    S = x + y - 2 * ago
    return Q(f'The difference between the present ages of {p} and {q} is {x-y} years. {ago} years ago, the sum of their ages was {S} years. If {p} is the elder, what is the present age of {q}?', f'{y} years',
             wrong(r, y, [y - ago, x, (S - (x - y)) // 2 + 2 * ago if (S - (x - y)) // 2 + 2 * ago != y else None], [1, 2, 3], fmt=lambda z: num(z) + ' years'),
             f'The present sum of the ages = {S} + 2 × {ago} = {x+y} years. The younger one is ({x+y} − {x-y}) ÷ 2 = {y} years old.')


@writer(AVG)
def man_replaced(r, v):
    def t(r):
        a3, a4 = r.randint(56, 78), r.randint(54, 78)
        D = 4 * a4 - 3 * a3
        more = r.choice([3, 4, 5, 6, 7])
        b4 = r.randint(54, 80)
        E = D + more
        A = 4 * a4 + E - 4 * b4
        return (a3, a4, D, more, E, b4, A) if 42 <= A <= 92 and 45 <= D <= 90 and a3 != a4 and b4 != a4 and len({A, D, E}) == 3 else None
    a3, a4, D, more, E, b4, A = find(r, t)
    return Q(f'The average weight of three workers P, Q and R is {a3} kg. When a fourth worker S joins them, the average becomes {a4} kg. Then P leaves and T, who weighs {more} kg more than S, comes in. The average weight of Q, R, S and T is {b4} kg. What is the weight of P?', f'{A} kg',
             wrong(r, A, [D, E, A + more], [1, 2, 3], fmt=lambda z: num(z) + ' kg'),
             f'S = 4 × {a4} − 3 × {a3} = {D} kg, so T = {D} + {more} = {E} kg. Q + R + S = 4 × {b4} − {E} = {4*b4-E} kg. P + Q + R + S = 4 × {a4} = {4*a4} kg. So P = {4*a4} − {4*b4-E} = {A} kg.')


@writer(AVG)
def wrong_entry(r, v):
    def t(r):
        n, av = r.choice([20, 25, 30, 40, 50]), r.randint(42, 78)
        a, b = r.randint(32, 96), r.randint(32, 96)
        f = av + Fr(a - b, n)
        return (n, av, a, b, f) if abs(a - b) >= 15 and (f * 10).denominator == 1 else None
    n, av, a, b, f = find(r, t)
    return Q(f'The average marks of {n} students were found to be {av}. Later it was seen that the marks of one student were read as {b} instead of {a}. What is the correct average?', num(f),
             wrong(r, f, [av - Fr(a - b, n), f + 1, f - 1], [Fr(1, 2), 2], fmt=num),
             f'The right total = {n} × {av} − {b} + {a} = {num(n*av-b+a)}. Correct average = {num(n*av-b+a)} ÷ {n} = {num(f)}.')


@writer(AVG)
def overlap(r, v):
    def t(r):
        n = r.choice([11, 9, 13, 7])
        h = (n + 1) // 2
        av, x, y = r.randint(40, 70), r.randint(36, 74), r.randint(36, 74)
        mid = h * x + h * y - n * av
        return (n, h, av, x, y, mid) if 20 < mid < 99 and x != y and abs(mid - av) > 2 else None
    n, h, av, x, y, mid = find(r, t)
    word = {7: 'four', 9: 'five', 11: 'six', 13: 'seven'}[n]
    return Q(f'The average of {n} numbers is {av}. The average of the first {word} numbers is {x} and the average of the last {word} numbers is {y}. What is the {nth(h)} number?', num(mid),
             wrong(r, mid, [av, mid + 2, mid - 2, abs(x + y - av)], [1, 3, 4]),
             f'The {nth(h)} number is counted in both groups. So it is {h} × {x} + {h} × {y} − {n} × {av} = {h*x} + {h*y} − {n*av} = {mid}.')


@writer(AVG)
def innings(r, v):
    def t(r):
        n, up = r.choice([10, 11, 12, 15, 16, 19]), r.choice([2, 3, 4])
        runs = r.randint(68, 134)
        new = runs - n * up
        return (n, up, runs, new) if 24 < new < 70 else None
    n, up, runs, new = find(r, t)
    return Q(f'A batter scores {runs} runs in the {nth(n+1)} innings and this raises the average by {up} runs. What is the average after the {nth(n+1)} innings?', num(new),
             wrong(r, new, [new - up, new + up, new + 2 * up], [1, 2, 5]),
             f'Let the old average be x. Then {n}x + {runs} = {n+1}(x + {up}), so x = {runs} − {(n+1)*up} = {runs-(n+1)*up}. The new average = {runs-(n+1)*up} + {up} = {new}.')


@writer(AVG)
def teacher_joins(r, v):
    def t(r):
        n, a = r.choice([24, 29, 30, 34, 35, 39, 40, 44]), r.randint(11, 16)
        up = r.choice([Fr(1, 2), Fr(3, 4), 1])
        T = Fr(a + (n + 1) * up)
        return (n, a, up, T) if T.denominator == 1 and 24 < T < 60 else None
    n, a, up, T = find(r, t)
    f = lambda z: num(Fr(z))
    return Q(f'The average age of {n} students is {a} years. When the age of their teacher is included, the average rises by {f(up)} year. What is the age of the teacher?', f'{f(T)} years',
             wrong(r, Fr(T), [a + n * up if Fr(a + n * up).denominator == 1 else None, Fr(T) + 2, Fr(T) - 2], [1, 3, 4], fmt=lambda z: num(z) + ' years'),
             f'The teacher brings the old average and {f(up)} year more for each of the {n+1} persons. Age = {a} + {n+1} × {f(up)} = {f(T)} years.')


# ---------------------------------------------------------------- work and pipes
@writer(WRK)
def fill_empty(r, v):
    part = [Fr(1, 3), Fr(3, 4), Fr(2, 3), Fr(1, 4), Fr(1, 2), Fr(4, 5)][v % 6]
    word = {Fr(1, 3): 'one-third', Fr(3, 4): 'three-fourths', Fr(2, 3): 'two-thirds', Fr(1, 4): 'one-fourth', Fr(1, 2): 'half', Fr(4, 5): 'four-fifths'}[part]
    def t(r):
        a, b = r.randint(12, 48), r.randint(20, 96)
        if b <= a:
            return None
        full = Fr(a * b, b - a)
        x = full * part
        return (a, b, full, x) if full.denominator == 1 and x.denominator == 1 and 6 <= x <= 200 and b != 2 * a and b != 3 * a else None
    a, b, full, x = find(r, t)
    L = lcm(a, b)
    return Q([f'A pipe can fill a tank in {a} minutes and another pipe can empty the full tank in {b} minutes. If both pipes are opened together when the tank is empty, in how many minutes will {word} of the tank be filled?',
              f'An inlet pipe fills a tank in {a} minutes, and an outlet pipe empties the full tank in {b} minutes. Both are opened at the same time in an empty tank. How long will it take to fill {word} of the tank?'][v % 2],
             f'{num(x)} minutes', wrong(r, x, [full, full * (1 - part) if (full * (1 - part)).denominator == 1 and part != Fr(1, 2) else None, Fr(a * b, a + b) * part if (Fr(a * b, a + b) * part).denominator == 1 else None], [2, 3, 4, 6], fmt=lambda z: num(z) + ' minutes'),
             f'Let the tank hold {L} units (LCM of {a} and {b}). The first pipe adds {L//a} units and the second removes {L//b} units in a minute, so {L//a-L//b} unit{"s" if L//a-L//b > 1 else ""} a minute stay{"" if L//a-L//b > 1 else "s"}. {word.capitalize()} of the tank is {num(L*part)} units, and this takes {num(L*part)} ÷ {L//a-L//b} = {num(x)} minutes.')


@writer(WRK)
def one_leaves(r, v):
    def t(r):
        a, b = r.choice([(12, 20), (15, 25), (18, 27), (16, 24), (20, 30), (10, 15), (24, 36), (15, 45), (12, 18), (21, 28)])
        d = r.randint(2, 12)
        left = 1 - Fr(d, b)
        x = left * a
        return (a, b, d, x) if x.denominator == 1 and x > 1 and left > 0 else None
    a, b, d, x = find(r, t)
    if v % 2 == 0:
        return Q(f'A can do a piece of work in {a} days and B can do the same work in {b} days. B works alone for {d} days and then leaves. In how many days can A alone finish the remaining work?', f'{num(x)} days',
                 wrong(r, x, [a - d if a > d else None, x + 1, x - 1, x + 2], [3, 4], fmt=lambda z: num(z) + ' days'),
                 f'Work done by B in {d} days = {m(over(d, b))}. Work left = {fr(1-Fr(d,b))}. A finishes it in {a} × {fr(1-Fr(d,b))} = {num(x)} days.')
    def t2(r):
        a, b = r.choice([(12, 20), (15, 25), (18, 27), (16, 24), (20, 30), (10, 15), (24, 36), (15, 45), (12, 18), (21, 28), (30, 45)])
        d = r.randint(2, 9)
        left = 1 - d * (Fr(1, a) + Fr(1, b))
        x = left * b
        return (a, b, d, left, x) if x.denominator == 1 and x > 1 else None
    a, b, d, left, x = find(r, t2)
    return Q(f'A can do a piece of work in {a} days and B can do it in {b} days. They work together for {d} days and then A leaves. In how many more days will B finish the work?', f'{num(x)} days',
             wrong(r, x, [x + 2, x - 1 if x > 1 else None, x + d, left * a if (left * a).denominator == 1 else None], [1, 3], fmt=lambda z: num(z) + ' days'),
             f'Work done together in {d} days = {d} × ({m(over(1, a))} + {m(over(1, b))}) = {fr(1-left)}. Work left = {fr(left)}. B finishes it in {b} × {fr(left)} = {num(x)} days.')


@writer(WRK)
def three_workers(r, v):
    def t(r):
        p, q, s = r.choice([(12, 15, 20), (10, 12, 15), (20, 30, 24), (18, 24, 36), (8, 12, 24), (15, 20, 30), (12, 20, 15), (24, 30, 40)])
        tot = (Fr(1, p) + Fr(1, q) + Fr(1, s)) / 2
        x = 1 / tot
        c = tot - Fr(1, p)
        return (p, q, s, tot, x, c) if x.denominator == 1 and c > 0 and (1 / c).denominator == 1 else None
    p, q, s, tot, x, c = find(r, t)
    if v % 2 == 0:
        return Q(f'A and B can do a work in {p} days, B and C in {q} days, and C and A in {s} days. In how many days can all three do it together?', f'{num(x)} days',
                 wrong(r, x, [x / 2 if (x / 2).denominator == 1 else None, x + 2, 2 * x], [1, 3], fmt=lambda z: num(z) + ' days'),
                 f'2(A + B + C) do {m(over(1, p))} + {m(over(1, q))} + {m(over(1, s))} = {fr(2*tot)} of the work in a day. So A + B + C do {fr(tot)} in a day, and together they need {num(x)} days.')
    return Q(f'A and B can do a work in {p} days, B and C in {q} days, and C and A in {s} days. In how many days can C alone do it?', f'{num(1/c)} days',
             wrong(r, 1 / c, [x, 1 / c + 10, 1 / c - 5], [5, 6, 4], fmt=lambda z: num(z) + ' days'),
             f'All three together do half of ({m(over(1, p))} + {m(over(1, q))} + {m(over(1, s))}) = {fr(tot)} of the work in a day. C alone does {fr(tot)} − {m(over(1, p))} = {fr(c)} in a day, so C needs {num(1/c)} days.')


@writer(WRK)
def men_days(r, v):
    def t(r):
        m1, d1, h1 = r.choice([12, 15, 16, 18, 20, 24, 30]), r.randint(10, 24), r.choice([6, 7, 8])
        m2, h2 = r.choice([10, 14, 18, 21, 24, 28, 32, 36]), r.choice([6, 8, 9])
        x = Fr(m1 * d1 * h1, m2 * h2)
        return (m1, d1, h1, m2, h2, x) if x.denominator == 1 and m1 != m2 and h1 != h2 and x != d1 else None
    m1, d1, h1, m2, h2, x = find(r, t)
    return Q(f'{m1} workers can lay a length of railway track in {d1} days working {h1} hours a day. In how many days can {m2} workers lay the same length, working {h2} hours a day?', f'{num(x)} days',
             wrong(r, x, [Fr(d1 * m2, m1) if Fr(d1 * m2, m1).denominator == 1 else None, x + 2, x - 2], [1, 3, 4], fmt=lambda z: num(z) + ' days'),
             f'Workers × days × hours stays the same: {m1} × {d1} × {h1} = {m2} × x × {h2}. So x = {num(m1*d1*h1)} ÷ {m2*h2} = {num(x)} days.')


# ---------------------------------------------------------------- speed, time, distance
@writer(SPD)
def journey_legs(r, v):
    def t(r):
        T = r.randint(11, 20)
        v1, t1 = r.randrange(36, 72, 2), r.randint(2, 7)
        v2, t2 = r.randrange(36, 78, 1), r.randint(2, 5)
        t3 = T - t1 - t2
        v3 = r.randrange(36, 90, 1)
        D = v1 * t1 + v2 * t2 + v3 * t3
        return (T, v1, t1, v2, t2, t3, v3, D) if t3 >= 3 and len({v1, v2, v3}) == 3 and abs(v3 - v2) > 3 else None
    T, v1, t1, v2, t2, t3, v3, D = find(r, t)
    who = names(r)
    naive = Fr(D, T)
    return Q([f'{who} has to travel {num(D)} km in {T} hours. {who} travels at {v1} km/h for the first {t1} hours and covers the next {v2*t2} km at {v2} km/h. At what speed must the remaining distance be covered to arrive in exactly {T} hours?',
              f'A goods train has to cover {num(D)} km in {T} hours. It runs at {v1} km/h for the first {t1} hours and then covers {v2*t2} km at {v2} km/h. What speed must it keep for the rest of the journey to arrive on time?'][v % 2],
             f'{v3} km/h', wrong(r, v3, [naive if naive.denominator == 1 else None, v3 + 4, v3 - 4, v3 + 3], [2, 5, 6], fmt=lambda z: num(z) + ' km/h'),
             f'First part: {v1} × {t1} = {v1*t1} km. Second part: {v2*t2} ÷ {v2} = {t2} hours. Distance left = {num(D)} − {v1*t1} − {v2*t2} = {v3*t3} km and time left = {T} − {t1} − {t2} = {t3} hours. Speed = {v3*t3} ÷ {t3} = {v3} km/h.')


@writer(SPD)
def half_and_half(r, v):
    def t(r):
        a, b = r.sample(range(30, 96, 2), 2)
        T = r.randint(6, 18)
        D = Fr(2 * T * a * b, a + b)
        return (a, b, T, D) if D.denominator == 1 and abs(a - b) >= 8 else None
    a, b, T, D = find(r, t)
    veh = ['bus', 'truck', 'car'][v % 3]
    return Q(f'A {veh} makes a journey in {T} hours. It covers the first half of the distance at {a} km/h and the second half at {b} km/h. What is the total distance?', f'{num(D)} km',
             wrong(r, D, [Fr(T * (a + b), 2), D + 20, D - 20, D / 2], [10, 30, 40], fmt=lambda z: num(z) + ' km'),
             f'Average speed for two equal halves = ${over(f"2 {chr(92)}times {a} {chr(92)}times {b}", f"{a} + {b}")}$ = {num(Fr(2*a*b, a+b), 2)} km/h. Distance = average speed × {T} = {num(D)} km.')


@writer(SPD)
def platform(r, v):
    def t(r):
        s = r.choice([36, 45, 54, 63, 72, 81, 90, 108])
        u = Fr(s * 5, 18)
        L, T = r.randrange(120, 420, 5), r.randint(16, 42)
        P = u * T - L
        return (s, u, L, T, P) if P.denominator == 1 and 80 < P < 640 and P != L else None
    s, u, L, T, P = find(r, t)
    if v % 2 == 0:
        return Q(f'A train {L} m long runs at {s} km/h and passes a platform in {T} seconds. What is the length of the platform?', f'{num(P)} m',
                 wrong(r, P, [P + L, P + 10, P - 10], [5, 15, 20], fmt=lambda z: num(z) + ' m'),
                 f'{s} km/h = {s} × {m(over(5, 18))} = {num(u)} m/s. In {T} seconds the train covers {num(u*T)} m, which is the length of the train and the platform. Platform = {num(u*T)} − {L} = {num(P)} m.')
    return Q(f'A train {L} m long passes a bridge {num(P)} m long in {T} seconds. What is the speed of the train?', f'{s} km/h',
             wrong(r, s, [s + 9, s - 9, s + 18], [6, 4, 12], fmt=lambda z: num(z) + ' km/h'),
             f'Distance covered = {L} + {num(P)} = {num(L+P)} m in {T} seconds. Speed = {num(u)} m/s = {num(u)} × {m(over(18, 5))} = {s} km/h.')


@writer(SPD)
def equal_thirds(r, v):
    a, b, c = r.choice([(40, 50, 60), (45, 60, 72), (36, 48, 60), (30, 45, 90), (42, 56, 70), (54, 72, 90), (48, 60, 80), (25, 50, 75), (60, 75, 90)])
    f = 3 / (Fr(1, a) + Fr(1, b) + Fr(1, c))
    who = names(r)
    return Q(f'{who} covers three equal distances at {a} km/h, {b} km/h and {c} km/h. What is the average speed for the whole journey? (Round off to two decimal places.)', f'{dec(f)} km/h',
             wrong(r, f, [Fr(a + b + c, 3), f + 1, f - 1], [2, Fr(3, 2)], fmt=lambda z: dec(z) + ' km/h'),
             f'For equal distances, average speed = ${over(3, f"{over(1, a)} + {over(1, b)} + {over(1, c)}")}$ = {dec(f)} km/h. It is not the simple average {dec(Fr(a+b+c,3))} km/h.')


@writer(SPD)
def parts_of_way(r, v):
    def t(r):
        (p, q) = r.choice([((1, 4), (1, 3)), ((1, 5), (2, 5)), ((1, 3), (1, 6)), ((2, 5), (1, 3)), ((1, 4), (1, 2)), ((3, 8), (1, 4))])
        a, b, c = r.sample([40, 45, 48, 50, 54, 60, 64, 72, 75, 80, 90], 3)
        P, Q_ = Fr(*p), Fr(*q)
        R = 1 - P - Q_
        f = 1 / (P / a + Q_ / b + R / c)
        return P, Q_, R, a, b, c, f
    P, Q_, R, a, b, c, f = find(r, t)
    return Q(f'A bus covers {fr(P)} of its route at {a} km/h, {fr(Q_)} of it at {b} km/h and the rest at {c} km/h. What is its average speed for the whole route? (Round off to two decimal places.)', f'{dec(f)} km/h',
             wrong(r, f, [P * a + Q_ * b + R * c, Fr(a + b + c, 3), f + 1, f - Fr(3, 2)], [2, 3], fmt=lambda z: dec(z) + ' km/h'),
             f'The rest is {fr(R)}. For a route of 1 km, time = {m(over(frac(P), a))} + {m(over(frac(Q_), b))} + {m(over(frac(R), c))} = {fr(1/f)} hour. Average speed = {fr(f) + " = " if f.denominator > 1 else ""}{dec(f)} km/h.')


@writer(SPD)
def boat_times(r, v):
    def t(r):
        u, w = r.randint(7, 20), r.randint(1, 6)
        t1, t2 = r.randint(3, 9), r.randint(3, 9)
        up, dn = (u - w) * t1, (u + w) * t2
        d = r.choice([30, 36, 40, 48, 60, 72])
        tot = Fr(d, u - w) + Fr(d, u + w)
        return (u, w, t1, t2, up, dn, d, tot) if u - w >= 4 and (tot * 2).denominator == 1 else None
    u, w, t1, t2, up, dn, d, tot = find(r, t)
    if v % 2 == 0:
        f = lambda a, b: f'{num(a, 2)} hours, {num(b, 2)} km/h'
        return Q(f'A boat takes {t1} hours to go {up} km upstream and {t2} hours to go {dn} km downstream. How long will it take to go {d} km upstream and come back, and what is the speed of the stream?', f(tot, Fr(w)),
                 [f(tot, Fr(2 * w)), f(tot + 1, Fr(w)), f(Fr(2 * d, u) if Fr(2 * d, u) != tot else tot + 2, Fr(w) + 1)],
                 f'Upstream speed = {up} ÷ {t1} = {u-w} km/h and downstream speed = {dn} ÷ {t2} = {u+w} km/h. Time = {m(over(d, u-w))} + {m(over(d, u+w))} = {num(tot,2)} hours. Speed of the stream = ({u+w} − {u-w}) ÷ 2 = {w} km/h.')
    return Q(f'A boat goes {up} km upstream in {t1} hours and {dn} km downstream in {t2} hours. What is the speed of the boat in still water?', f'{u} km/h',
             wrong(r, u, [w, u + w, u - w], [1, 2], fmt=lambda z: num(z) + ' km/h'),
             f'Upstream speed = {up} ÷ {t1} = {u-w} km/h and downstream speed = {dn} ÷ {t2} = {u+w} km/h. Speed in still water = ({u-w} + {u+w}) ÷ 2 = {u} km/h.')


@writer(SPD)
def boat_difference(r, v):
    def t(r):
        u, w = r.randint(6, 18), r.randint(1, 6)
        d = r.randrange(20, 130, 1)
        if u - w < 3:
            return None
        k = Fr(d, u - w) - Fr(d, u + w)
        return (u, w, d, k) if k.denominator == 1 and k >= 1 else None
    u, w, d, k = find(r, t)
    return Q(f'A man can row at {u} km/h in still water and the river flows at {w} km/h. He takes {num(k)} hour{"s" if k > 1 else ""} more to row a certain distance upstream than to row the same distance downstream. What is the distance?', f'{d} km',
             wrong(r, d, [2 * d, d + 5, d - 5, u * k], [3, 4, 10], fmt=lambda z: num(z) + ' km'),
             f'Upstream speed = {u-w} km/h and downstream speed = {u+w} km/h. If the distance is d, then {m(over("d", u-w))} − {m(over("d", u+w))} = {num(k)}. So d × {m(over(2*w, (u-w)*(u+w)))} = {num(k)} and d = {d} km.')


@writer(SPD)
def ring_track(r, v):
    def t(r):
        a, b = Fr(r.randint(20, 40), 2), Fr(r.randint(16, 34), 2)
        mins_ = r.choice([10, 12, 15, 16, 18, 20, 24])
        L = (a - b) * 1000 * mins_ / 60
        return (a, b, mins_, L) if a > b and L.denominator == 1 and 200 <= L <= 1200 else None
    a, b, mins_, L = find(r, t)
    same = v % 2 == 0
    if same:
        return Q(f'Two cyclists start together from the same point of a circular track and ride in the same direction at {num(a)} km/h and {num(b)} km/h. They are together again for the first time after {mins_} minutes. What is the length of the track?', f'{num(L)} m',
                 wrong(r, L, [L + 50, L - 50, (a + b) * 1000 * mins_ / 60 if ((a + b) * 1000 * mins_ / 60).denominator == 1 else None], [100, 150], fmt=lambda z: num(z) + ' m'),
                 f'They meet when the faster one has gained one full round. Relative speed = {num(a)} − {num(b)} = {num(a-b)} km/h. Length = {num(a-b)} × {m(over(mins_, 60))} = {num(L/1000)} km = {num(L)} m.')
    def t2(r):
        a, b = r.sample([6, 7, 8, 9, 10, 11, 12, 14], 2)
        T = r.choice([36, 45, 54, 60, 72, 48])
        L = Fr((a + b) * 1000 * T, 3600)
        return (a, b, T, L) if L.denominator == 1 else None
    a, b, T, L = find(r, t2)
    return Q(f'Two runners start together from the same point of a circular track and run in opposite directions at {a} km/h and {b} km/h. They meet for the first time after {T} seconds. What is the length of the track?', f'{num(L)} m',
             wrong(r, L, [Fr(abs(a - b) * 1000 * T, 3600) if Fr(abs(a - b) * 1000 * T, 3600).denominator == 1 else None, L + 20, L - 20], [10, 30, 40], fmt=lambda z: num(z) + ' m'),
             f'In opposite directions the speeds add: {a} + {b} = {a+b} km/h = {fr(Fr((a+b)*5,18))} m/s. Length = {fr(Fr((a+b)*5,18))} × {T} = {num(L)} m.')


@writer(SPD)
def race_start(r, v):
    def t(r):
        D = r.choice([400, 500, 600, 800, 1000, 1500])
        a, b = r.choice([20, 25, 30, 40, 50, 60, 75, 80]), r.choice([20, 25, 30, 40, 50, 60])
        # A beats B by a metres, B beats C by b metres
        c = D - Fr((D - a) * (D - b), D)
        return (D, a, b, c) if c.denominator == 1 and a != b else None
    D, a, b, c = find(r, t)
    return Q(f'In a race of {num(D)} m, A beats B by {a} m and B beats C by {b} m. By how many metres does A beat C in the same race?', f'{num(c)} m',
             wrong(r, c, [a + b, c + 4, c - 4], [2, 5, 3], fmt=lambda z: num(z) + ' m'),
             f'When A runs {num(D)} m, B runs {num(D-a)} m. When B runs {num(D)} m, C runs {num(D-b)} m. So when B runs {num(D-a)} m, C runs {num(D-b)} × {m(over(D-a, D))} = {num(D-c)} m. A beats C by {num(D)} − {num(D-c)} = {num(c)} m.')


@writer(SPD)
def return_current(r, v):
    def t(r):
        t1, t2 = r.randint(3, 8), r.randint(6, 15)
        extra = r.choice([1, 2])
        d = r.randrange(48, 200, 2)
        dn, up = Fr(d, t1), Fr(d, t2)
        # u + w = dn ; u - w - extra = up
        u = (dn + up + extra) / 2
        w = dn - u
        return (t1, t2, extra, d, dn, up, u, w) if (u * 2).denominator == 1 and w > 0 and dn.denominator == 1 and up.denominator == 1 else None
    t1, t2, extra, d, dn, up, u, w = find(r, t)
    return Q(f'A ferry travels {d} km downstream in {t1} hours. On the way back a tide adds {extra} km/h to the current against it, and the {d} km upstream take {t2} hours. What is the speed of the ferry in still water?', f'{num(u)} km/h',
             wrong(r, u, [(dn + up) / 2, u + 1, u - 1, w], [Fr(1, 2), 2], fmt=lambda z: num(z) + ' km/h'),
             f'Let the ferry go at u and the current at c. Downstream: u + c = {d} ÷ {t1} = {num(dn)}. Upstream: u − (c + {extra}) = {d} ÷ {t2} = {num(up)}. Adding, 2u − {extra} = {num(dn+up)}, so u = {num(u)} km/h.')


@writer(SPD)
def same_distance(r, v):
    def t(r):
        h, q = r.randint(2, 7), r.choice([15, 20, 30, 40, 45])
        s = r.randrange(24, 64, 2)
        T = h + Fr(q, 60)
        h2 = r.randint(2, 6)
        x = s * T / h2
        return (h, q, s, T, h2, x) if x.denominator == 1 and h2 < T and 40 <= x <= 120 else None
    h, q, s, T, h2, x = find(r, t)
    who = names(r)
    return Q(f'{who} travels for {h} hours {q} minutes at {s} km/h. At what speed must {who} travel to cover the same distance in {h2} hours?', f'{num(x)} km/h',
             wrong(r, x, [x + 2, x - 2, x + 4, Fr(s * h, h2) if Fr(s * h, h2).denominator == 1 else None], [3, 5, 6], fmt=lambda z: num(z) + ' km/h'),
             f'{h} hours {q} minutes = {fr(T)} hours. Distance = {s} × {fr(T)} = {num(s*T)} km. Speed = {num(s*T)} ÷ {h2} = {num(x)} km/h.')


@writer(SPD)
def late_early(r, v):
    def t(r):
        a, b = sorted(r.sample([30, 36, 40, 45, 48, 50, 60, 72, 75, 80], 2))
        late, early = r.choice([5, 8, 10, 12, 15, 20]), r.choice([5, 6, 10, 12, 15])
        d = Fr(late + early, 60) * a * b / (b - a)
        return (a, b, late, early, d) if d.denominator == 1 and 20 <= d <= 200 else None
    a, b, late, early, d = find(r, t)
    return Q(f'If a bus runs at {a} km/h, it reaches the depot {late} minutes late. If it runs at {b} km/h, it reaches {early} minutes early. How far is the depot?', f'{num(d)} km',
             wrong(r, d, [d + 10, d - 10, d + 5], [4, 6, 15], fmt=lambda z: num(z) + ' km'),
             f'The two times differ by {late} + {early} = {late+early} minutes = {fr(Fr(late+early,60))} hour. So {m(over("d", a))} − {m(over("d", b))} = {fr(Fr(late+early,60))}, which gives d = {num(d)} km.')


@writer(SPD)
def crossing_trains(r, v):
    def t(r):
        L1, L2 = r.randrange(120, 320, 10), r.randrange(120, 320, 10)
        a, b = r.sample(range(36, 100, 2), 2)
        opp = v % 2 == 0
        rel = a + b if opp else abs(a - b)
        T = Fr((L1 + L2) * 18, rel * 5)
        return (L1, L2, a, b, rel, T) if T.denominator == 1 and 6 <= T <= 90 and L1 != L2 else None
    L1, L2, a, b, rel, T = find(r, t)
    way = 'in opposite directions' if v % 2 == 0 else 'in the same direction'
    other = abs(a - b) if v % 2 == 0 else a + b
    T2 = Fr((L1 + L2) * 18, other * 5)
    return Q(f'Two trains, {L1} m and {L2} m long, run on parallel tracks {way} at {a} km/h and {b} km/h. In how many seconds will they pass each other completely?', f'{num(T)} seconds',
             wrong(r, T, [T2 if T2.denominator == 1 else None, T + 3, T - 3, T + 4], [2, 5], fmt=lambda z: num(z) + ' seconds'),
             f'Relative speed = {rel} km/h = {fr(Fr(rel*5,18))} m/s. Distance = {L1} + {L2} = {L1+L2} m. Time = {L1+L2} ÷ {fr(Fr(rel*5,18))} = {num(T)} seconds.')


# ---------------------------------------------------------------- algebra
def lin(cs, names_='xyz'):
    """[2, -1, 3] -> 2x − y + 3z"""
    out = ''
    for c, n in zip(cs, names_):
        if c == 0:
            continue
        sign = (' + ' if c > 0 else ' − ') if out else ('' if c > 0 else '−')
        out += sign + ('' if abs(c) == 1 else str(abs(c))) + n
    return out


@writer(ALG)
def square_plus(r, v):
    k = r.choice([3, 4, 5, 6, 8, 9])
    n = r.choice([3, 4, 5, 6, 7])
    p, c = r.choice([2, 3, 4, 5]), r.choice([5, 7, 9, 11, 13])
    while p == k:
        p = r.choice([2, 3, 4, 5])
    val = p * (n * n - 2) + c
    return Q(f'If ${k}a^2 + {over(k, "a^2")} = {k*n}$, what is the value of ${p}a^4 + {over(p, "a^4")} + {c}$?', num(val),
             wrong(r, val, [p * n * n + c, p * (n * n + 2) + c, n * n - 2 + c], [p, 2 * p]),
             f'Divide by {k}: $a^2 + {over(1, "a^2")} = {n}$. Square it: $a^4 + {over(1, "a^4")} = {n}^2 - 2 = {n*n-2}$. The value is {p} × {n*n-2} + {c} = {val}.')


@writer(ALG)
def expand_cube(r, v):
    a, b = r.choice([(5, 4), (7, 3), (8, 5), (4, 7), (6, 5), (9, 4), (7, 5), (3, 8)])
    sg = 1 if v % 2 == 0 else -1
    s = '+' if sg > 0 else '-'
    o = lambda p, q, t_: f'$({p}x {t_} {q}y)^3$'
    return Q(f'Which of these is equal to ${a**3}x^3 {s} {b**3}y^3 {s} {3*a*a*b}x^2y + {3*a*b*b}xy^2$?', o(a, b, s),
             [o(b, a, s), o(a, b, '-' if sg > 0 else '+'), o(a, b + 1, s)],
             f'${a**3} = {a}^3$ and ${b**3} = {b}^3$. Check the middle terms: 3 × {a}² × {b} = {3*a*a*b} and 3 × {a} × {b}² = {3*a*b*b}. So the expression is {o(a, b, s)}.')


@writer(ALG)
def chairs_tables(r, v):
    def t(r):
        x, y = r.randrange(150, 900, 25), r.randrange(600, 2600, 50)
        a, b, c, d = r.randint(3, 12), r.randint(2, 9), r.randint(3, 12), r.randint(2, 9)
        e, f = r.randint(2, 9), r.randint(2, 15)
        return (x, y, a, b, c, d, e, f) if a * d != b * c and (a, b) != (c, d) and (e, f) not in ((a, b), (c, d)) and (a == c or b == d or r.random() < .2) else None
    x, y, a, b, c, d, e, f = find(r, t)
    one, two = [('chairs', 'tables'), ('fans', 'coolers'), ('pens', 'bags')][v % 3]
    val = e * x + f * y
    return Q(f'{a} {one} and {b} {two} cost {rs(a*x+b*y)}, and {c} {one} and {d} {two} cost {rs(c*x+d*y)}. What is the cost of {e} {one} and {f} {two}?', rs(val),
             wrong(r, val, [val + 200, val - 200, val + 500, val - 300], [100, 150], fmt=rs),
             f'Solve the two equations. One of the {one} costs {rs(x)} and one of the {two} costs {rs(y)}. So the cost is {e} × {rs(x)} + {f} × {rs(y)} = {rs(val)}.')


def det3(M_):
    (a, b, c), (d, e, f), (g, h, i) = M_
    return a * (e * i - f * h) - b * (d * i - f * g) + c * (d * h - e * g)


@writer(ALG)
def three_equations(r, v):
    def t(r):
        M_ = [[r.choice([1, 1, 1, 2, 3, -1, -1, -2]) for _ in range(3)] for _ in range(3)]
        s = [r.choice([-7, -5, -4, -3, -2, 2, 3, 4, 5, 6, 7, 8, 9]) for _ in range(3)]
        if det3(M_) == 0 or len(set(map(abs, s))) < 3 or any(row[0] < 0 for row in M_):
            return None
        return M_, s
    M_, s = find(r, t)
    rhs = [sum(a * b for a, b in zip(row, s)) for row in M_]
    f = lambda q: f'x = {num(q[0])}, y = {num(q[1])}, z = {num(q[2])}'
    i = r.randrange(3)
    w = []
    flip = [q for q in range(3)]
    r.shuffle(flip)
    for q in flip[:2]:
        t_ = s[:]
        t_[q] = -t_[q]
        w.append(f(t_))
    t_ = s[:]
    t_[i] += 1
    w.append(f(t_))
    return Q('Solve the following equations.\n\n' + '\n'.join(f'{lin(row)} = {num(b)}' for row, b in zip(M_, rhs)), f(s), w,
             f'Put the values back in the equations to check. With {f(s)}: ' + '; '.join(f'{lin(row)} = {num(b)}' for row, b in zip(M_, rhs)) + '. All three are true. (Remove one letter with two pairs of equations and solve the two that remain.)')


@writer(ALG)
def three_unknown_value(r, v):
    L = ['abc', 'pqr', 'xyz'][v % 3]
    def t(r):
        M_ = [[r.choice([1, 2, 3, 4, 5, -1, -2, -3]) for _ in range(3)] for _ in range(3)]
        s = [r.choice([-3, -2, -1, 1, 2, 3, 4, 5]) for _ in range(3)]
        if det3(M_) == 0 or len(set(s)) < 3 or s[2] in (1,) or any(len(set(map(abs, row))) == 1 and abs(row[0]) > 1 for row in M_):
            return None
        return M_, s
    M_, s = find(r, t)
    rhs = [sum(a * b for a, b in zip(row, s)) for row in M_]
    sq = v % 2 == 1
    val = s[0] + s[1] + (s[2] ** 2 if sq else s[2])
    alt = s[0] + s[1] + (s[2] if sq else s[2] ** 2)
    return Q(f'If {lin(M_[0], L)} = {num(rhs[0])}, {lin(M_[1], L)} = {num(rhs[1])} and {lin(M_[2], L)} = {num(rhs[2])}, what is the value of {L[0]} + {L[1]} + {L[2]}{"²" if sq else ""}?', num(val),
             wrong(r, val, [alt if alt != val else None, val + 1, val - 1, -val if val else None], [2, 3], low=None),
             f'Solving the three equations gives {L[0]} = {num(s[0])}, {L[1]} = {num(s[1])} and {L[2]} = {num(s[2])}. So the value is {num(val)}.')


@writer(ALG)
def surd_value(r, v):
    p, q = r.choice([(7, 2), (5, 2), (5, 3), (7, 3), (8, 3), (11, 2), (10, 3), (13, 5)])
    plus = v % 2 == 0
    sig, ans, other = ('+', p, q) if plus else ('-', q, p)
    sp, sq = rf'\sqrt{{{p}}}', rf'\sqrt{{{q}}}'
    part = over(p - q, r'\sqrt{x}')
    w = [m(root(4 * other)), m(root(ans)), m(root(p * q))]
    right = m(root(4 * ans))
    return Q(f'If $x = {p+q} + 2\\sqrt{{{p*q}}}$, what is the value of $\\sqrt{{x}} {sig} {part}$?', right, w,
             f'$x = ({sp} + {sq})^2$, so $\\sqrt{{x}} = {sp} + {sq}$. Then ${part} = {over(f"{p} - {q}", f"{sp} + {sq}")} = {sp} - {sq}$. So the value is {right}.')


@writer(ALG)
def sum_and_product(r, v):
    def t(r):
        x, y = r.randint(3, 14), r.randint(2, 11)
        return (x, y) if x != y else None
    x, y = find(r, t)
    s, p = x + y, x * y
    if v % 2 == 0:
        val = x ** 3 + y ** 3
        return Q(f'If a + b = {s} and ab = {p}, what is the value of $a^3 + b^3$?', num(val),
                 wrong(r, val, [s ** 3, s ** 3 - 2 * p * s, s * (s * s - p)], [s, 2 * s]),
                 f'$a^3 + b^3 = (a + b)^3 - 3ab(a + b)$ = {num(s**3)} − 3 × {p} × {s} = {num(s**3)} − {num(3*p*s)} = {num(val)}.')
    d = abs(x - y)
    val = x * x + y * y
    return Q(f'If a − b = {d} and ab = {p}, what is the value of $a^2 + b^2$?', num(val),
             wrong(r, val, [d * d - 2 * p if d * d > 2 * p else None, d * d + p, d * d + 4 * p], [2, 4, 10]),
             f'$a^2 + b^2 = (a - b)^2 + 2ab$ = {d*d} + {2*p} = {num(val)}.')


@writer(ALG)
def reciprocal_cube(r, v):
    n = r.randint(3, 9)
    if v % 2 == 0:
        val = n ** 3 - 3 * n
        return Q(f'If $x + {over(1, "x")} = {n}$, what is the value of $x^3 + {over(1, "x^3")}$?', num(val),
                 wrong(r, val, [n ** 3 + 3 * n, n ** 3, n ** 3 - 3], [n, 2 * n]),
                 f'$x^3 + {over(1, "x^3")} = {n}^3 - 3 \\times {n}$ = {n**3} − {3*n} = {num(val)}.')
    val = n ** 3 + 3 * n
    return Q(f'If $x - {over(1, "x")} = {n}$, what is the value of $x^3 - {over(1, "x^3")}$?', num(val),
             wrong(r, val, [n ** 3 - 3 * n, n ** 3, n ** 3 + 3], [n, 2 * n]),
             f'$x^3 - {over(1, "x^3")} = {n}^3 + 3 \\times {n}$ = {n**3} + {3*n} = {num(val)}.')


@writer(ALG)
def fraction_story(r, v):
    def t(r):
        n, d = r.randint(2, 15), r.randint(3, 19)
        a, b = r.choice([1, 2, 3, 4]), r.choice([1, 2, 3, 5])
        if n >= d or gcd(n, d) != 1:
            return None
        f1, f2 = Fr(n + a, d + a), Fr(n - b, d - b) if d - b > 0 else None
        if f2 is None or n - b <= 0 or f1.denominator > 9 or f2.denominator > 9:
            return None
        return n, d, a, b, f1, f2
    n, d, a, b, f1, f2 = find(r, t)
    opts = [Fr(n + 2, d + 2), Fr(n + 1, d), Fr(n, d + 2), Fr(n + 1, d + 3), Fr(d - n, d)]
    w = []
    for o in opts:
        s = fr(o)
        if s != fr(n, d) and s not in w and 0 < o < 1:
            w.append(s)
    return Q(f'If {a} is added to both the numerator and the denominator of a fraction, it becomes {fr(f1)}. If {b} is subtracted from both, it becomes {fr(f2)}. What is the fraction?', fr(n, d), w[:3],
             f'Let the fraction be {m(over("x", "y"))}. Then {f1.denominator}(x + {a}) = {f1.numerator}(y + {a}) and {f2.denominator}(x − {b}) = {f2.numerator}(y − {b}). Solving, x = {n} and y = {d}. Check: {m(over(n+a, d+a))} = {fr(f1)} and {m(over(n-b, d-b))} = {fr(f2)}.')


@writer(ALG)
def many_solutions(r, v):
    def t(r):
        a, b, c = r.randint(2, 9), r.randint(2, 9), r.randint(5, 20)
        k = r.choice([2, 3, 4, 5])
        return (a, b, c, k) if a != b and gcd(a, b) == 1 else None
    a, b, c, k = find(r, t)
    if v % 2 == 0:
        val = b * k
        return Q(f'For what value of k will the equations {a}x + {b}y = {c} and {a*k}x + ky = {c*k} have infinitely many solutions?', num(val),
                 wrong(r, val, [b + k, a * k, c * k], [1, 2, 3]),
                 f'For infinitely many solutions all the ratios must be equal: {m(over(a, a*k))} = {m(over(b, "k"))} = {m(over(c, c*k))}. So k = {k} × {b} = {val}.')
    val = b * k
    e = c * k + r.choice([3, 5, 7])
    return Q(f'For what value of k do the equations {a}x + {b}y = {c} and {a*k}x + ky = {e} have no solution?', num(val),
             wrong(r, val, [b + k, a * k, a + b], [1, 2, 3]),
             f'There is no solution when {m(over(a, a*k))} = {m(over(b, "k"))} but this is not equal to {m(over(c, e))}. So k = {b} × {k} = {val}.')


@writer(ALG)
def remainder_poly(r, v):
    def t(r):
        b, c, d = r.choice([-5, -4, -3, -2, 2, 3, 4, 5]), r.choice([-7, -6, -4, 3, 5, 6, 7]), r.choice([-9, -5, 4, 6, 8, 11])
        x = r.choice([2, 3, -2, -1, 4])
        val = x ** 3 + b * x * x + c * x + d
        return (b, c, d, x, val) if 0 < abs(val) < 90 else None
    b, c, d, x, val = find(r, t)
    sg = lambda k, t_: (' + ' if k > 0 else ' - ') + (f'{abs(k)}' if abs(k) != 1 or not t_ else '') + t_
    poly = f'x^3{sg(b, "x^2")}{sg(c, "x")}{sg(d, "")}'
    alt = (-x) ** 3 + b * x * x - c * x + d
    return Q(f'What is the remainder when ${poly}$ is divided by (x {"−" if x > 0 else "+"} {abs(x)})?', num(val),
             wrong(r, val, [alt if alt != val else None, -val, d if d != val else None], [2, 4, 3], low=None),
             f'By the remainder theorem, put x = {num(x)}: {"(" if x < 0 else ""}{num(x)}{")" if x < 0 else ""}³ {"+" if b > 0 else "−"} {abs(b)} × {x*x} {"+" if c*x > 0 else "−"} {abs(c*x)} {"+" if d > 0 else "−"} {abs(d)} = {num(val)}.')


@writer(ALG)
def root_relation(r, v):
    def t(r):
        a, b = r.randint(2, 9), r.randint(1, 8)
        return (a, b) if a != b else None
    a, b = find(r, t)
    s, p = a + b, a * b
    if v % 2 == 0:
        val = s * s - 2 * p
        return Q(f'If α and β are the roots of $x^2 - {s}x + {p} = 0$, what is the value of $α^2 + β^2$?', num(val),
                 wrong(r, val, [s * s, s * s + 2 * p, s * s - p], [2, 4]),
                 f'α + β = {s} and αβ = {p}. So $α^2 + β^2 = (α + β)^2 - 2αβ$ = {s*s} − {2*p} = {val}.')
    f = Fr(s, p)
    return Q(f'If α and β are the roots of $x^2 - {s}x + {p} = 0$, what is the value of ${over(1, "α")} + {over(1, "β")}$?', fr(f),
             wrong(r, f, [Fr(p, s), Fr(1, p), Fr(s, 1)], [Fr(1, p), Fr(2, p)], fmt=lambda z: fr(z)),
             f'α + β = {s} and αβ = {p}. So ${over(1, "α")} + {over(1, "β")} = {over("α + β", "αβ")}$ = {m(over(s, p))}' + (f' = {fr(f)}.' if gcd(s, p) > 1 else '.'))
