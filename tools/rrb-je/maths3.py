"""Mathematics, part 3: geometry, mensuration, trigonometry, statistics."""
import math
from kit import *

GEO = 'Geometry'
MEN = 'Mensuration'
TRI = 'Trigonometry'
STA = 'Statistics'

TRIPLES = [(3, 4, 5), (5, 12, 13), (8, 15, 17), (7, 24, 25), (20, 21, 29), (12, 35, 37), (9, 40, 41)]
cm = lambda z: num(z) + ' cm'
cm2 = lambda z: num(z) + ' cm²'
cm3 = lambda z: num(z) + ' cm³'
metre = lambda z: num(z) + ' m'
deg = lambda z: num(z) + '°'


def lx(a, b, x='x'):
    """(3x + 5) without brackets"""
    return f'{"" if a == 1 else a}{x}' + (f' + {b}' if b > 0 else f' − {-b}' if b < 0 else '')


def surd(k, n, unit=''):
    """k root n as an option"""
    k = Fr(k)
    s = '' if k == 1 else frac(k)
    return m(f'{s}\\sqrt{{{n}}}') + (' ' + unit if unit else '')


# ---------------------------------------------------------------- geometry
@writer(GEO)
def tangent_quad(r, v):
    def t(r):
        a, b, c = r.choice(TRIPLES)
        k = r.choice([1, 2, 3, 4, 5, 6])
        if r.random() < .5:
            a, b = b, a
        return (a * k, b * k, c * k) if 15 <= c * k <= 65 and a * k >= 6 and b * k >= 8 else None
    R, T, D = find(r, t)
    if v % 2 == 0:
        return Q(f'From a point A, which is {D} cm away from the centre O of a circle of radius {R} cm, two tangents AB and AC are drawn to the circle. What is the area of the quadrilateral ABOC?', cm2(R * T),
                 wrong(r, R * T, [Fr(R * T, 2), R * D, 2 * (R + T) * 2, R * T + 24], [12, 20, 30], fmt=cm2),
                 f'A tangent makes a right angle with the radius at B, so AB = $\\sqrt{{{D}^2 - {R}^2}}$ = {T} cm. The quadrilateral has two equal right triangles, each of area ½ × {R} × {T}. Total area = {R} × {T} = {R*T} cm².')
    return Q(f'Two tangents PA and PB are drawn from a point P to a circle with centre O and radius {R} cm. If OP = {D} cm, what is the perimeter of the quadrilateral PAOB?', cm(2 * (R + T)),
             wrong(r, 2 * (R + T), [R + T, R + T + D, 2 * (R + D), 2 * (R + T) + 4], [2, 6, 8], fmt=cm),
             f'PA = PB = $\\sqrt{{{D}^2 - {R}^2}}$ = {T} cm, and OA = OB = {R} cm. Perimeter = 2 × {T} + 2 × {R} = {2*(R+T)} cm.')


@writer(GEO)
def equal_sided_circles(r, v):
    R = r.choice([8, 12, 14, 16, 18, 20, 22, 24, 28, 30, 32, 34, 36])
    k = v % 3
    if k == 0:
        return Q(f'An equilateral triangle is inscribed in a circle of radius {R} cm. What is the radius of the circle inscribed in this triangle?', cm(R // 2),
                 wrong(r, R // 2, [R // 2 + 2, R // 2 - 1, R * 2 // 3], [1, 2, 3], fmt=cm),
                 f'In an equilateral triangle, inradius : circumradius = 1 : 2. So the inradius = {R} ÷ 2 = {R//2} cm.')
    if k == 1:
        h = Fr(3 * R, 2)
        return Q(f'The circumradius of an equilateral triangle is {R} cm. What is the height of the triangle?', cm(h),
                 wrong(r, h, [2 * R, R, h + 3, h - 3], [2, 4], fmt=cm),
                 f'In an equilateral triangle the centroid and the circumcentre are the same point, and it divides the height in the ratio 2 : 1. So the circumradius is $\\frac{{2}}{{3}}$ of the height. Height = {R} × $\\frac{{3}}{{2}}$ = {num(h)} cm.')
    s = r.choice([6, 12, 18, 24, 30, 36])
    i = Fr(s, 6)
    return Q(f'The side of an equilateral triangle is {s} cm. What is the radius of its inscribed circle?', surd(i, 3, 'cm'),
             [surd(2 * i, 3, 'cm'), surd(3 * i, 3, 'cm'), surd(i + 1, 3, 'cm') if i + 1 not in (2 * i, 3 * i) else surd(4 * i, 3, 'cm')],
             f'Inradius = $\\frac{{\\text{{side}}}}{{2\\sqrt{{3}}}}$ = $\\frac{{{s}}}{{2\\sqrt{{3}}}}$ = {surd(i, 3)} cm.')


@writer(GEO)
def circle_from_area(r, v):
    k = r.choice([3, 6, 9, 12, 15, 18, 21]) if v % 2 == 0 else r.choice([1, 2, 4, 5, 7, 8, 10])
    s = 2 * k                                   # side; area = k*k*root3
    d = Fr(4 * k, 3)                            # diameter of the circumcircle in root 3
    f = lambda c: surd(c, 3)
    return Q(f'The area of an equilateral triangle is ${"" if k == 1 else k*k}\\sqrt{{3}}$ cm². What is the {"diameter" if v % 2 == 0 else "radius"} (in cm) of its circumcircle?', f(d if v % 2 == 0 else d / 2),
             [f(d / 2 if v % 2 == 0 else d), f(d * Fr(3, 2) if v % 2 == 0 else d * Fr(3, 4)), f(d / 4)],
             f'Area = $\\frac{{\\sqrt{{3}}}}{{4}} a^2$ = ${"" if k == 1 else k*k}\\sqrt{{3}}$, so $a^2$ = {4*k*k} and a = {s} cm. Circumradius = $\\frac{{{s}}}{{\\sqrt{{3}}}}$ = {f(d/2)} cm' + ('.' if v % 2 else f', and the diameter = {f(d)} cm.'))


@writer(GEO)
def parallel_chords(r, v):
    def t(r):
        R = r.choice([25, 50, 65, 17, 10, 13, 26, 34, 15, 20, 30, 29, 37, 41, 85])
        L = [x for x in range(3, R) if isqrt(R * R - x * x) ** 2 == R * R - x * x]
        if len(L) < 2:
            return None
        a, b = r.sample(L, 2)                    # half chords
        da, db = isqrt(R * R - a * a), isqrt(R * R - b * b)
        return (R, a, b, da, db) if a < b and abs(da - db) > 1 else None
    R, a, b, da, db = find(r, t)
    same = v % 2 == 0
    val = da - db if same else da + db
    return Q(f'PQ and RS are two parallel chords on {"the same side" if same else "opposite sides"} of the centre of a circle of radius {R} cm. If PQ = {2*a} cm and RS = {2*b} cm, what is the distance between the two chords?', cm(val),
             wrong(r, val, [da + db if same else da - db, da, db, val + 2], [1, 3], fmt=cm),
             f'The perpendicular from the centre bisects a chord. Distance of PQ from the centre = $\\sqrt{{{R}^2 - {a}^2}}$ = {da} cm, and distance of RS = $\\sqrt{{{R}^2 - {b}^2}}$ = {db} cm. The chords are on {"the same side" if same else "opposite sides"}, so the distance = {da} {"−" if same else "+"} {db} = {val} cm.')


@writer(GEO)
def cut_by_line(r, v):
    alt = v % 2 == 0
    def t(r):
        a, c = r.sample([2, 3, 4, 5, 6, 7], 2)
        b, d = r.choice([-15, -12, -10, -8, -5, 5, 8, 10, 12, 15, 20]), r.choice([-15, -12, -10, -8, -5, 5, 8, 10, 12, 15, 20])
        x = Fr(d - b, a - c) if alt else Fr(180 - b - d, a + c)
        if x.denominator != 1 or not 6 <= x <= 40:
            return None
        A, C = a * x + b, c * x + d
        return (a, b, c, d, int(x), int(A), int(C)) if 25 < A < 155 and 25 < C < 155 and A != 90 else None
    a, b, c, d, x, A, C = find(r, t)
    other = '∠EFS' if alt else '∠EFR'
    return Q(f'Two parallel lines PQ and RS are cut by a transversal at E and F respectively. P and R are on the left side of the transversal. If ∠PEF = ({lx(a, b)})° and {other} = ({lx(c, d)})°, what is the measure of ∠PEF?', deg(A),
             wrong(r, A, [180 - A, x, A + 10, A - 5], [5, 8, 12], fmt=deg),
             (f'∠PEF and ∠EFS are alternate angles, so they are equal: {lx(a, b)} = {lx(c, d)}.' if alt else f'∠PEF and ∠EFR are interior angles on the same side of the transversal, so their sum is 180°: {lx(a, b)} + {lx(c, d)} = 180.') +
             f' This gives x = {x}. So ∠PEF = {a} × {x} {"+" if b > 0 else "−"} {abs(b)} = {A}°.')


@writer(GEO)
def touching_circles(r, v):
    ext = v % 2 == 0
    def t(r):
        a, b = r.randint(3, 19), r.randint(2, 15)
        return (a, b) if a - b >= 3 and a < 3 * b + 3 else None
    a, b = find(r, t)
    S, D = a * a + b * b, a + b if ext else a - b
    small = v % 4 < 2
    val = b if small else a
    how = (f'R + r = {D}', f'2Rr = {D}² − {S} = {D*D-S}, so (R − r)² = {S} − {D*D-S} = {(a-b)**2} and R − r = {a-b}') if ext else (f'R − r = {D}', f'2Rr = {S} − {D}² = {S-D*D}, so (R + r)² = {S} + {S-D*D} = {(a+b)**2} and R + r = {a+b}')
    return Q(f'Two circles touch each other {"externally" if ext else "internally"}. The sum of their areas is {S}π cm² and the distance between their centres is {D} cm. What is the radius of the {"smaller" if small else "larger"} circle?', cm(val),
             wrong(r, val, [a if small else b, val + 2, val - 1, val + 1], [1, 3], fmt=cm),
             f'Let the radii be R and r. Then R² + r² = {S} and {how[0]}. {how[1]}. So R = {a} cm and r = {b} cm.')


@writer(GEO)
def parallelogram(r, v):
    def t(r):
        a, c = r.sample([2, 3, 4, 5, 6, 7], 2)
        b, d = r.randint(-12, 20), r.randint(-12, 30)
        if b == 0 or d == 0:
            return None
        x = Fr(d - b, a - c)
        if x.denominator != 1 or not 4 <= x <= 30:
            return None
        A = a * x + b
        return (a, b, c, d, int(x), int(A)) if 30 < A < 150 and abs(A - 90) > 3 else None
    a, b, c, d, x, A = find(r, t)
    return Q(f'ABCD is a parallelogram in which ∠A = ({lx(a, b)})° and ∠C = ({lx(c, d)})°. What is the value of ∠B?', deg(180 - A),
             wrong(r, 180 - A, [A, 180 - A + 10, 180 - A - 10], [5, 8, 12], fmt=deg),
             f'Opposite angles of a parallelogram are equal: {lx(a, b)} = {lx(c, d)}, so x = {x} and ∠A = {A}°. Adjacent angles add up to 180°, so ∠B = 180° − {A}° = {180-A}°.')


@writer(GEO)
def similar_triangles(r, v):
    def t(r):
        p, q = r.sample(range(3, 14), 2)
        k, s = r.choice([4, 5, 6, 7, 8]), r.randint(2, 6)
        return (p, q, k, s) if gcd(p, q) == 1 and p * s < p * k / 2 else None
    p, q, k, s = find(r, t)
    P1, P2, BC, QR = p * k, q * k, p * s, q * s
    if v % 2 == 0:
        return Q(f'The perimeters of two similar triangles ABC and PQR are {P1} cm and {P2} cm respectively. If BC = {BC} cm, what is the length of QR?', cm(QR),
                 wrong(r, QR, [BC + P2 - P1 if BC + P2 - P1 > 0 else None, Fr(BC * P1, P2) if Fr(BC * P1, P2).denominator == 1 else None, QR + 3, QR - 2], [1, 4, 5], fmt=cm),
                 f'In similar triangles the sides are in the same ratio as the perimeters. QR = {BC} × $\\frac{{{P2}}}{{{P1}}}$ = {QR} cm.')
    a1, a2 = p * p * k, q * q * k
    return Q(f'The areas of two similar triangles ABC and DEF are {a1} cm² and {a2} cm² respectively. If AB = {BC} cm, what is the length of DE?', cm(QR),
             wrong(r, QR, [Fr(BC * a2, a1) if Fr(BC * a2, a1).denominator == 1 else None, QR + 3, QR - 2], [1, 4, 5], fmt=cm),
             f'The ratio of the areas is the square of the ratio of the sides: $\\frac{{{a2}}}{{{a1}}}$ = $\\left(\\frac{{{q}}}{{{p}}}\\right)^2$. So DE = {BC} × $\\frac{{{q}}}{{{p}}}$ = {QR} cm.')


@writer(GEO)
def four_angles(r, v):
    def t(r):
        a = [r.randint(1, 6) for _ in range(4)]
        b = [r.choice([-12, -8, -6, -5, -3, 2, 4, 5, 6, 8, 10, 12, 15]) for _ in range(4)]
        x = Fr(360 - sum(b), sum(a))
        if x.denominator != 1 or not 10 <= x <= 45 or len(set(a)) < 3:
            return None
        A = [int(p * x + q) for p, q in zip(a, b)]
        return (a, b, int(x), A) if min(A) > 20 and max(A) < 170 and len(set(A)) == 4 else None
    a, b, x, A = find(r, t)
    i = r.randrange(4)
    return Q(f'The angles of a quadrilateral ABCD are ∠A = ({lx(a[0], b[0])})°, ∠B = ({lx(a[1], b[1])})°, ∠C = ({lx(a[2], b[2])})° and ∠D = ({lx(a[3], b[3])})°. What is the measure of ∠{"ABCD"[i]}?', deg(A[i]),
             wrong(r, A[i], [A[j] for j in range(4) if j != i], [5, 10], fmt=deg),
             f'The four angles add up to 360°: {sum(a)}x {"+" if sum(b) >= 0 else "−"} {abs(sum(b))} = 360, so x = {x}. Then ∠{"ABCD"[i]} = {A[i]}°.')


@writer(GEO)
def point_between(r, v):
    def t(r):
        a, b, c = r.randint(38, 75), r.randint(15, 45), r.randint(15, 50)
        g = a + b - c
        return (a, b, c, g) if 25 < g < 120 and g not in (a, b, c) and 180 - a - b > 20 else None
    a, b, c, g = find(r, t)
    return Q(f'AB is parallel to CD. A transversal PQ cuts AB at E and CD at F, and ∠PEB = {a}°. G is a point between AB and CD such that ∠BEG = {b}° and ∠GFE = {c}°. What is the measure of ∠EGF?', deg(g),
             wrong(r, g, [a + b, 180 - a - b, g + 9, g - 9], [4, 6, 11], fmt=deg),
             f'∠BEF = 180° − {a}° = {180-a}°, so ∠GEF = {180-a}° − {b}° = {180-a-b}°. In triangle EFG, ∠EGF = 180° − {180-a-b}° − {c}° = {g}°.')


@writer(GEO)
def chord_distance(r, v):
    k = v % 3
    if k == 2:
        R, h, n, tail, val = r.choice([(13, 11, 48, '√3 = 1.7', Fr(68, 10)), (14, 11, 75, '√3 = 1.7', Fr(85, 10)), (8, 4, 48, '√3 = 1.7', Fr(68, 10)), (10, 5, 75, '√3 = 1.7', Fr(85, 10)), (9, 7, 32, '√2 = 1.4', Fr(56, 10)), (9, 3, 72, '√2 = 1.4', Fr(84, 10)), (11, 7, 72, '√2 = 1.4', Fr(84, 10))])
        return Q(f'The radius of a circle is {R} cm and the length of one of its chords is {2*h} cm. How far is the chord from the centre? (Use {tail}.)', cm(val),
                 wrong(r, val, [R - h if R - h != val else None, val + Fr(7, 5), val - Fr(7, 5)], [Fr(6, 5), 2], fmt=cm),
                 f'Half of the chord is {h} cm. Distance = $\\sqrt{{{R}^2 - {h}^2}} = \\sqrt{{{n}}} = {root(n)}$ = {num(val)} cm.')
    a, b, c = r.choice(TRIPLES)
    q = r.choice([x for x in (1, 2, 3, 4, 5) if 10 <= c * x <= 52])
    if r.random() < .5:
        a, b = b, a
    a, b, c = a * q, b * q, c * q
    if k == 0:
        return Q(f'A chord of a circle is {2*a} cm long and its distance from the centre is {b} cm. What is the radius of the circle?', cm(c),
                 wrong(r, c, [a + b, c + 2, c - 1], [1, 3, 4], fmt=cm),
                 f'The perpendicular from the centre bisects the chord, so half of it is {a} cm. Radius = $\\sqrt{{{a}^2 + {b}^2}}$ = {c} cm.')
    return Q(f'A chord is drawn at a distance of {b} cm from the centre of a circle of radius {c} cm. What is the length of the chord?', cm(2 * a),
             wrong(r, 2 * a, [a, 2 * b if b != a else None, 2 * a + 4, 2 * a - 4], [2, 6], fmt=cm),
             f'Half of the chord = $\\sqrt{{{c}^2 - {b}^2}}$ = {a} cm. So the chord is 2 × {a} = {2*a} cm long.')


@writer(GEO)
def polygon_angle(r, v):
    if v % 2 == 0:
        n = r.choice([8, 9, 10, 12, 15, 18, 20, 24, 30, 36])
        e = Fr(360, n)
        k = Fr(n - 2, 2)
        if k.denominator == 1 and r.random() < .5:
            return Q(f'In a regular polygon, each interior angle is {num(k)} times each exterior angle. How many sides does the polygon have?', num(n),
                     wrong(r, n, [n - 2, n + 2, int(k)], [1, 3]),
                     f'Let the exterior angle be x. Then x + {num(k)}x = 180°, so x = {num(e)}°. Number of sides = 360 ÷ {num(e)} = {n}.')
        return Q(f'Each interior angle of a regular polygon is {num(180-e)}°. How many sides does the polygon have?', num(n),
                 wrong(r, n, [n - 2, n + 2], [1, 3, 4]),
                 f'Each exterior angle = 180° − {num(180-e)}° = {num(e)}°. Number of sides = 360 ÷ {num(e)} = {n}.')
    n = r.choice([7, 8, 9, 10, 11, 12, 14, 15])
    d = n * (n - 3) // 2
    return Q(f'A polygon has {d} diagonals. What is the sum of its interior angles?', num((n - 2) * 180) + '°',
             wrong(r, (n - 2) * 180, [n * 180, (n - 1) * 180, (n - 3) * 180], [180], fmt=deg),
             f'Number of diagonals = $\\frac{{n(n - 3)}}{{2}}$ = {d}, so n = {n}. Sum of the interior angles = ({n} − 2) × 180° = {num((n-2)*180)}°.')


@writer(GEO)
def four_on_circle(r, v):
    def t(r):
        a, c = r.choice([2, 3, 4, 5]), r.choice([2, 3, 4, 5, 6])
        b, d = r.choice([-10, -6, 4, 5, 8, 10, 15, 20]), r.choice([-12, -5, 4, 6, 10, 12, 15])
        x = Fr(180 - b - d, a + c)
        if x.denominator != 1:
            return None
        A = int(a * x + b)
        return (a, b, c, d, int(x), A) if 40 < A < 140 and abs(A - 90) > 4 and a != c else None
    a, b, c, d, x, A = find(r, t)
    return Q(f'ABCD is a cyclic quadrilateral. If ∠A = ({lx(a, b)})° and ∠C = ({lx(c, d)})°, what is the measure of ∠{"A" if v % 2 == 0 else "C"}?', deg(A if v % 2 == 0 else 180 - A),
             wrong(r, A if v % 2 == 0 else 180 - A, [180 - A if v % 2 == 0 else A, x, A + 7], [5, 9, 12], fmt=deg),
             f'Opposite angles of a cyclic quadrilateral add up to 180°: {lx(a, b)} + {lx(c, d)} = 180, so x = {x}. Then ∠A = {A}° and ∠C = {180-A}°.')


@writer(GEO)
def bisectors_meet(r, v):
    A = r.randrange(32, 117, 2)
    if A == 60:
        A = 64
    if v % 2 == 0:
        val = 90 + A // 2
        return Q(f'In triangle ABC, the bisectors of ∠B and ∠C meet at I. If ∠A = {A}°, what is the measure of ∠BIC?', deg(val),
                 wrong(r, val, [180 - A, 90 - A // 2, 90 + A if 90 + A < 180 else None, val + 10], [5, 8], fmt=deg),
                 f'∠B + ∠C = 180° − {A}° = {180-A}°, and half of it is {90-A//2}°. In triangle BIC, ∠BIC = 180° − {90-A//2}° = {val}°. (The rule is 90° + half of ∠A.)')
    val = 90 - A // 2
    return Q(f'The sides AB and AC of a triangle ABC are extended to D and E. The bisectors of ∠CBD and ∠BCE meet at O. If ∠A = {A}°, what is the measure of ∠BOC?', deg(val),
             wrong(r, val, [90 + A // 2, 180 - A, val + 10], [5, 8], fmt=deg),
             f'∠CBD + ∠BCE = 360° − (∠B + ∠C) = 360° − {180-A}° = {180+A}°, and half of it is {90+A//2}°. In triangle BOC, ∠BOC = 180° − {90+A//2}° = {val}°.')


@writer(GEO)
def circles_of_right_triangle(r, v):
    a, b, c = r.choice(TRIPLES[:5])
    k = r.choice([x for x in (1, 2, 3, 4, 5) if 10 <= c * x <= 60])
    a, b, c = a * k, b * k, c * k
    i = (a + b - c) // 2
    if v % 2 == 0:
        return Q(f'The two sides that form the right angle of a triangle are {a} cm and {b} cm long. What is the radius of the circle inscribed in the triangle?', cm(i),
                 wrong(r, i, [Fr(c, 2), i + 1, i + 2, 2 * i], [1, 3], fmt=cm),
                 f'Hypotenuse = $\\sqrt{{{a}^2 + {b}^2}}$ = {c} cm. Inradius = $\\frac{{{a} + {b} - {c}}}{{2}}$ = {i} cm.')
    return Q(f'The sides of a triangle are {a} cm, {b} cm and {c} cm. What is the radius of its circumcircle?', cm(Fr(c, 2)),
             wrong(r, Fr(c, 2), [i, Fr(a, 2), Fr(b, 2), c], [1, 2], fmt=cm),
             f'{a}² + {b}² = {c}², so this is a right triangle. The hypotenuse is the diameter of the circumcircle. Radius = {c} ÷ 2 = {num(Fr(c,2))} cm.')


@writer(GEO)
def square_in_square(r, v):
    a, b = r.choice([(1, 4), (1, 9), (3, 7), (7, 13), (1, 19), (9, 11), (1, 3), (2, 3)])
    p = Fr((a * a + b * b) * 100, (a + b) ** 2)
    w = [f'{x} : {y}' for x, y in [(a + 1, b + 1), (a, b + 1), (a + 1, b + 2), (a + 2, b)] if gcd(x, y) == 1 and (x, y) != (a, b)]
    return Q(f'The points M, N, X and T lie on the sides PQ, QR, RS and SP of a square PQRS. MNXT is also a square and its area is {num(p)}% of the area of PQRS. If XR is longer than MQ, what is the ratio MQ : XR?', f'{a} : {b}',
             (w + [f'{a} : {b+2}', f'{a+2} : {b+4}', '5 : 13'])[:3],
             f'Let MQ = a and XR = b. The four corner triangles are equal, so QN = b and the side of PQRS is a + b. Then $\\frac{{a^2 + b^2}}{{(a + b)^2}}$ = {num(p)}%. With a : b = {a} : {b} this is $\\frac{{{a*a} + {b*b}}}{{{(a+b)**2}}}$ = {num(p)}%, which fits.')


# ---------------------------------------------------------------- mensuration
CONES = [(7, 24, 25), (21, 20, 29), (21, 28, 35), (28, 21, 35), (35, 12, 37), (14, 48, 50), (42, 40, 58), (28, 45, 53), (42, 56, 70)]


@writer(MEN)
def tent(r, v):
    def t(r):
        a, h, l = r.choice(CONES)
        w = r.choice([4, 5, 6, 8, 10, 11, 12, 15, 16, 20, 22])
        L = Fr(22 * a * l, 7 * w)
        return (a, h, l, w, int(L)) if L.denominator == 1 and 60 <= L <= 900 else None
    a, h, l, w, L = find(r, t)
    if v % 2 == 0:
        return Q(f'How many metres of cloth {w} m wide will be needed to make a conical tent whose base radius is {a} m and height is {h} m? (Use π = $\\frac{{22}}{{7}}$.)', metre(L),
                 wrong(r, L, [Fr(22 * a * h, 7 * w) if Fr(22 * a * h, 7 * w).denominator == 1 else None, L + 11, L - 11, 2 * L], [5, 20, 15], fmt=metre),
                 f'Slant height = $\\sqrt{{{a}^2 + {h}^2}}$ = {l} m. Cloth needed = πrl = $\\frac{{22}}{{7}}$ × {a} × {l} = {num(22*a*l//7)} m². Length = {num(22*a*l//7)} ÷ {w} = {num(L)} m.')
    c = r.choice([25, 30, 40, 50, 60, 75, 80])
    return Q(f'A conical tent has a base radius of {a} m and a height of {h} m. It is made from canvas {w} m wide that costs {rs(c)} per metre of length. What is the cost of the canvas? (Use π = $\\frac{{22}}{{7}}$.)', rs(L * c),
             wrong(r, L * c, [L * c * 2, (L + 10) * c, (L - 10) * c], [5 * c, 20 * c], fmt=rs),
             f'Slant height = $\\sqrt{{{a}^2 + {h}^2}}$ = {l} m. Canvas = $\\frac{{22}}{{7}}$ × {a} × {l} = {num(22*a*l//7)} m², so its length is {num(22*a*l//7)} ÷ {w} = {num(L)} m. Cost = {num(L)} × {rs(c)} = {rs(L*c)}.')


@writer(MEN)
def hexagon(r, v):
    k = v % 3
    if k == 0:
        s = r.choice([14, 16, 18, 22, 26, 28, 32, 34, 36])
        K = 3 * s * s // 2
        val = sum(map(int, str(K)))
        return Q(f'ABCDEF is a regular hexagon with CD = {s} cm. If its area is $k\\sqrt{{3}}$ cm², what is the sum of the digits of k?', num(val),
                 wrong(r, val, [val + 3, val - 3, val + 6], [2, 4, 5]),
                 f'Area of a regular hexagon = $\\frac{{3\\sqrt{{3}}}}{{2}} a^2$ = $\\frac{{3\\sqrt{{3}}}}{{2}}$ × {s*s} = ${K}\\sqrt{{3}}$ cm². So k = {K}, and the sum of its digits is {val}.')
    if k == 1:
        s = Fr(r.choice([3, 5, 7, 9, 11, 13]), 2)
        A = Fr(3, 2) * s * s * Fr(1732, 1000)
        f = lambda z: dec(z, 2) + ' m²'
        return Q(f'What is the area of a regular hexagon whose perimeter is {num(6*s)} m? (Use √3 = 1.732 and round off to two decimal places.)', f(A),
                 wrong(r, A, [A / 6, A * 2, A + Fr(3, 2)], [1, 2, Fr(5, 2)], fmt=f),
                 f'Side = {num(6*s)} ÷ 6 = {num(s)} m. Area = $\\frac{{3\\sqrt{{3}}}}{{2}}$ × {num(s)}² = {num(Fr(3,2)*s*s)} × 1.732 = {dec(A)} m².')
    R = r.choice([4, 6, 8, 10, 12, 14, 16, 20])
    K = 3 * R * R // 2
    return Q(f'A regular hexagon is inscribed in a circle of radius {R} cm. What is the area of the hexagon?', surd(K, 3, 'cm²'),
             [surd(K * 2, 3, 'cm²'), surd(Fr(K, 2), 3, 'cm²'), surd(K + R, 3, 'cm²')],
             f'The side of a regular hexagon is equal to the radius of its circumcircle, {R} cm. Area = $\\frac{{3\\sqrt{{3}}}}{{2}}$ × {R}² = {surd(K, 3)} cm².')


@writer(MEN)
def by_diagonal(r, v):
    d, a, b = r.randrange(24, 90, 2), r.randint(12, 45), r.randint(9, 40)
    while a == b:
        b = r.randint(9, 40)
    A = d * (a + b) // 2
    if v % 2 == 0:
        return Q(f'One diagonal of a quadrilateral is {d} cm long, and the perpendiculars drawn to it from the other two vertices are {a} cm and {b} cm. What is the area of the quadrilateral?', cm2(A),
                 wrong(r, A, [d * (a + b), A + 100, A - 100], [50, 10, 20], fmt=cm2),
                 f'Area = ½ × diagonal × sum of the perpendiculars = ½ × {d} × ({a} + {b}) = {num(A)} cm².')
    return Q(f'The area of a field in the shape of a quadrilateral is {num(A)} m². The perpendiculars drawn to one diagonal from the other two corners are {a} m and {b} m. How long is this diagonal?', metre(d),
             wrong(r, d, [d // 2, d + 4, d - 4, 2 * d], [2, 6], fmt=metre),
             f'Area = ½ × diagonal × ({a} + {b}). So the diagonal = 2 × {num(A)} ÷ {a+b} = {d} m.')


@writer(MEN)
def box_edges(r, v):
    a, b, c = r.choice([(2, 3, 5), (3, 4, 5), (4, 5, 6), (1, 2, 3), (2, 3, 4), (5, 6, 7), (3, 5, 7), (2, 5, 7), (4, 5, 7)])
    k = r.randint(3, 9)
    S = 2 * (a * b + b * c + c * a) * k * k
    if v % 2 == 0:
        i = r.choice([0, 2])
        val = (a, b, c)[i] * k
        return Q(f'The edges of a closed rectangular box are in the ratio {a} : {b} : {c}. If its total surface area is {num(S)} cm², what is the length of the {"smallest" if i == 0 else "longest"} edge?', cm(val),
                 wrong(r, val, [k if k != val else None, b * k, val + 4, val - 3], [2, 5], fmt=cm),
                 f'Let the edges be {lx(a,0,"k")}, {lx(b,0,"k")} and {lx(c,0,"k")}. Surface area = 2({a*b} + {b*c} + {c*a})k² = {2*(a*b+b*c+c*a)}k² = {num(S)}, so k² = {k*k} and k = {k}. The edge = {(a,b,c)[i]} × {k} = {val} cm.')
    V = a * b * c * k ** 3
    return Q(f'The length, breadth and height of a cuboid are in the ratio {c} : {b} : {a} and its total surface area is {num(S)} cm². What is its volume?', cm3(V),
             wrong(r, V, [a * b * c * k * k, V + 2 * a * b * c * 10, V - a * b * c * 10 if V > a * b * c * 10 else None], [a * b * c * 5, a * b * c * 8], fmt=cm3),
             f'Let the edges be {lx(c,0,"k")}, {lx(b,0,"k")} and {lx(a,0,"k")}. Surface area = {2*(a*b+b*c+c*a)}k² = {num(S)}, so k = {k}. Volume = {c*k} × {b*k} × {a*k} = {num(V)} cm³.')


@writer(MEN)
def path_round(r, v):
    if v % 2 == 0:
        s, w = r.randint(16, 60), r.choice([Fr(3, 2), 2, Fr(5, 2), 3, Fr(7, 2), 4])
        P = (s + 2 * w) ** 2 - s * s
        T = (s + 2 * w) ** 2
        return Q(f'A square park is surrounded by a path of uniform width {num(w)} m. If the area of the path is {num(P)} m², what is the area of the park including the path?', f'{num(T)} m²',
                 wrong(r, T, [s * s, (s + w) ** 2 if Fr((s + w) ** 2).denominator == 1 else None, (s + 2 * w + 1) ** 2, (s + 2 * w - 1) ** 2, (s + 2 * w + 2) ** 2], [64, 100], fmt=lambda z: num(z) + ' m²'),
                 f'Let the side of the park be s. Area of the path = 4 × {num(w)} × (s + {num(w)}) = {num(P)}, so s = {s} m. The outer side = {s} + 2 × {num(w)} = {num(s+2*w)} m, and the area = {num(s+2*w)}² = {num(T)} m².')
    def t(r):
        l, b, w, c = r.randrange(40, 120, 5), r.randrange(25, 80, 5), r.choice([2, Fr(5, 2), 3]), r.choice([40, 50, 60, 80, 120])
        P = (l + 2 * w) * (b + 2 * w) - l * b
        return (l, b, w, c, P) if l > b and Fr(P).denominator == 1 else None
    l, b, w, c, P = find(r, t)
    inner = l * b - (l - 2 * w) * (b - 2 * w)
    return Q(f'A rectangular garden is {l} m long and {b} m wide. A path {num(w)} m wide runs all around it on the outside. What is the cost of paving the path at {rs(c)} per square metre?', rs(P * c),
             wrong(r, P * c, [inner * c, P * c / 2, P * c + 1000], [20 * c, 10 * c], fmt=rs),
             f'Outer rectangle: {num(l+2*w)} m × {num(b+2*w)} m. Area of the path = {num((l+2*w)*(b+2*w))} − {num(l*b)} = {num(P)} m². Cost = {num(P)} × {rs(c)} = {rs(P*c)}.')


@writer(MEN)
def rhombus(r, v):
    a, b, c = r.choice(TRIPLES[:5])
    k = r.choice([x for x in range(1, 12) if 10 <= c * x <= 80])
    a, b, c = a * k, b * k, c * k                # half diagonals and side
    if v % 2 == 0:
        return Q(f'The diagonals of a field in the shape of a rhombus are {2*a} m and {2*b} m long. What is the perimeter of the field?', metre(4 * c),
                 wrong(r, 4 * c, [2 * c, 2 * (a + b), 4 * c + 8, 4 * c - 12], [4, 10], fmt=metre),
                 f'The diagonals bisect each other at right angles. Side = $\\sqrt{{{a}^2 + {b}^2}}$ = {c} m. Perimeter = 4 × {c} = {4*c} m.')
    return Q(f'The perimeter of a rhombus is {4*c} cm and one of its diagonals is {2*a} cm long. What is its area?', cm2(2 * a * b),
             wrong(r, 2 * a * b, [4 * a * b, a * b, 2 * a * c if c != b else None], [12, 20, 24], fmt=cm2),
             f'Side = {4*c} ÷ 4 = {c} cm. Half of the other diagonal = $\\sqrt{{{c}^2 - {a}^2}}$ = {b} cm, so this diagonal is {2*b} cm. Area = ½ × {2*a} × {2*b} = {num(2*a*b)} cm².')


@writer(MEN)
def diagonal_of_square(r, v):
    s = r.choice([7, 8, 9, 11, 12, 13, 14, 15, 16, 18])
    if v % 2 == 0:
        return Q(f'The diagonal of a square is {s}√2 cm long. What is the perimeter of the square?', cm(4 * s),
                 wrong(r, 4 * s, [2 * s, 8 * s, 4 * s + 4], [4, 6, 8], fmt=cm),
                 f'Diagonal = side × √2, so the side is {s} cm. Perimeter = 4 × {s} = {4*s} cm.')
    return Q(f'The diagonal of a square plot is {2*s} m long. What is the area of the plot?', f'{2*s*s} m²',
             wrong(r, 2 * s * s, [4 * s * s, s * s, 2 * s * s + 20], [10, 16, 24], fmt=lambda z: num(z) + ' m²'),
             f'Area of a square = ½ × (diagonal)² = ½ × {2*s}² = {2*s*s} m².')


@writer(MEN)
def three_faces(r, v):
    def t(r):
        a, b, c = sorted(r.sample(range(4, 19), 3))
        return (a, b, c)
    a, b, c = find(r, t)
    V = a * b * c
    return Q(f'The areas of three adjacent faces of a {["cuboid", "rectangular box"][v % 2]} are {b*c} cm², {c*a} cm² and {a*b} cm². What is its volume?', cm3(V),
             wrong(r, V, [a * b + b * c + c * a, V + 60, V - 60, 2 * V], [40, 80, 100], fmt=cm3),
             f'The product of the three areas is (length × breadth × height)². Volume = $\\sqrt{{{b*c} \\times {c*a} \\times {a*b}}}$ = {num(V)} cm³. (The edges are {a} cm, {b} cm and {c} cm.)')


@writer(MEN)
def sector(r, v):
    if v % 2 == 0:
        def t(r):
            R, A = r.choice([6, 8, 9, 10, 12, 14, 15]), r.choice([45, 60, 72, 90, 120, 135, 150, 80, 40])
            f = Fr(R * R * (360 - A), 360)
            return (R, A, f)
        R, A, f = find(r, t)
        s = lambda z: m(frac(z) + 'π') + ' cm²' if Fr(z).denominator == 1 else m(over(str(Fr(z).numerator) + 'π', Fr(z).denominator)) + ' cm²'
        o = [Fr(R * R * A, 360), f + Fr(2, f.denominator), f - Fr(3, f.denominator), f + Fr(5, f.denominator)]
        return Q(f'A circle has a radius of {R} cm. What is the difference between the area of the circle and the area of its sector with an angle of {A}° at the centre?', s(f),
                 wrong(r, f, o, [1, 2], fmt=s),
                 f'Area of the circle = {R*R}π cm². The sector is $\\frac{{{A}}}{{360}}$ = {fr(A, 360)} of the circle, so the rest is {fr(360-A, 360)}. Difference = {R*R}π × {fr(360-A, 360)} = {s(f)}.')
    def t(r):
        R, A = r.choice([7, 14, 21, 28, 35, 42]), r.choice([30, 45, 60, 72, 90, 120, 135, 150])
        L = Fr(2 * 22 * R * A, 7 * 360)
        return (R, A, L) if (L * 2).denominator == 1 else None
    R, A, L = find(r, t)
    P = L + 2 * R
    return Q(f'A sector of a circle of radius {R} cm has an angle of {A}° at the centre. What is the perimeter of the sector? (Use π = $\\frac{{22}}{{7}}$.)', cm(P),
             wrong(r, P, [L, L + R, P + 4], [3, 5, 7], fmt=cm),
             f'Length of the arc = $\\frac{{{A}}}{{360}}$ × 2 × $\\frac{{22}}{{7}}$ × {R} = {num(L)} cm. Perimeter = arc + two radii = {num(L)} + {2*R} = {num(P)} cm.')


@writer(MEN)
def open_box(r, v):
    def t(r):
        L, B, H, k = r.randint(16, 50), r.randint(12, 40), r.randint(8, 30), r.choice([1, 1, 2, Fr(1, 2)])
        return (L, B, H, k) if L > B > H > 4 * k else None
    L, B, H, k = find(r, t)
    inner = (L - 2 * k) * (B - 2 * k) * (H - k)
    W = L * B * H - inner
    closed = L * B * H - (L - 2 * k) * (B - 2 * k) * (H - 2 * k)
    if Fr(W).denominator != 1:
        return open_box(r, v)
    return Q(f'An open rectangular box (without a lid) is made of wood {num(k)} cm thick. Its outer length, breadth and height are {L} cm, {B} cm and {H} cm. What is the volume of the wood used?', cm3(W),
             wrong(r, W, [closed if Fr(closed).denominator == 1 else None, W + 30, W - 24], [20, 40, 50], fmt=cm3),
             f'Inner length = {num(L-2*k)} cm, inner breadth = {num(B-2*k)} cm and inner height = {num(H-k)} cm (only the bottom has wood). Volume of wood = {L} × {B} × {H} − {num(L-2*k)} × {num(B-2*k)} × {num(H-k)} = {num(L*B*H)} − {num(inner)} = {num(W)} cm³.')


@writer(MEN)
def cylinder(r, v):
    if v % 2 == 0:
        def t(r):
            R, h = r.choice([Fr(7, 2), 5, 6, 7, 8, 9, 10, 12, 14, 21]), r.randint(6, 36)
            S = Fr(44, 7) * R * (R + h)
            return (R, h, S) if S.denominator == 1 else None
        R, h, S = find(r, t)
        return Q(f'The total surface area of a solid cylinder is {num(S)} cm² and the diameter of its base is {num(2*R)} cm. What is its height? (Use π = $\\frac{{22}}{{7}}$.)', cm(h),
                 wrong(r, h, [h + R if Fr(h + R).denominator == 1 else None, h + 2, h - 1], [1, 3, 4], fmt=cm),
                 f'Radius r = {num(R)} cm. Total surface area = 2πr(r + h), so {num(S)} = $\\frac{{44}}{{7}}$ × {num(R)} × ({num(R)} + h). This gives {num(R)} + h = {num(R+h)} and h = {h} cm.')
    R, h = r.choice([7, 14, 21, 5, 6, 8, 9, 10]), r.choice([14, 21, 28, 35, 42])
    V, C = Fr(22, 7) * R * R * h, Fr(44, 7) * R * h
    return Q(f'The curved surface area of a cylinder is {num(C)} cm² and its volume is {num(V)} cm³. What is the radius of its base?', cm(R),
             wrong(r, R, [2 * R, h, Fr(R, 2)], [1, 2, 3], fmt=cm),
             f'Volume ÷ curved surface area = $\\frac{{πr^2h}}{{2πrh}} = \\frac{{r}}{{2}}$. So r = 2 × {num(V)} ÷ {num(C)} = {R} cm.')


@writer(MEN)
def rectangle_ratio(r, v):
    a, b = r.choice([(3, 2), (4, 3), (5, 3), (5, 4), (7, 5), (7, 4), (8, 5), (9, 7)])
    k = r.randint(4, 14)
    if v % 2 == 0:
        return Q(f'The length and the breadth of a rectangle are in the ratio {a} : {b}. If its perimeter is {2*(a+b)*k} cm, what is its area?', cm2(a * b * k * k),
                 wrong(r, a * b * k * k, [a * b * (k + 1) ** 2, a * b * (k - 1) ** 2, 4 * a * b * k * k], [10, 20, 24], fmt=cm2),
                 f'Let the sides be {a}k and {b}k. Then 2({a}k + {b}k) = {2*(a+b)*k}, so k = {k}. Area = {a*k} × {b*k} = {num(a*b*k*k)} cm².')
    return Q(f'The ratio of the length to the breadth of a rectangle is {a} : {b}. If the length is {a*k} cm, what is the area of the rectangle?', cm2(a * b * k * k),
             wrong(r, a * b * k * k, [2 * (a + b) * k, a * b * k * k + 2 * a * k, a * b * k * k // 2], [12, 20, 30], fmt=cm2),
             f'Breadth = {a*k} × $\\frac{{{b}}}{{{a}}}$ = {b*k} cm. Area = {a*k} × {b*k} = {num(a*b*k*k)} cm².')


@writer(MEN)
def sphere_to_two(r, v):
    def t(r):
        R, a, b, q = r.choice([6, 9, 12, 15]), r.choice([3, 4, 5, 6, 8, 9]), r.choice([2, 3, 4, 5, 6]), r.choice([2, 3])
        # 4/3 R^3 = 1/3 a^2 q h + b^2 h
        h = Fr(4 * R ** 3, a * a * q + 3 * b * b)
        H = q * h
        return (R, a, b, q, h, H) if 20 < H < 120 and a != b and abs(H - int(H) - Fr(1, 2)) > Fr(1, 20) else None
    R, a, b, q, h, H = find(r, t)
    n = int(rnd(H))
    word = {2: 'twice', 3: 'three times'}[q]
    return Q(f'A solid sphere of radius {R} cm is melted and made into a cone and a cylinder. The base radius of the cone is {a} cm and that of the cylinder is {b} cm. If the height of the cone is {word} the height of the cylinder, what is the height of the cone to the nearest centimetre?', cm(n),
             wrong(r, n, [int(rnd(h)), n + 5, n - 4], [3, 6, 7], fmt=cm),
             f'Let the height of the cylinder be h, so the cone is {q}h high. $\\frac{{4}}{{3}}π \\times {R}^3 = \\frac{{1}}{{3}}π \\times {a}^2 \\times {q}h + π \\times {b}^2 \\times h$. So {num(4*R**3)} = ({a*a*q} + {3*b*b})h and h = {dec(h)} cm. The cone is {q}h ≈ {n} cm high.')


@writer(MEN)
def same_perimeter(r, v):
    if v % 2 == 0:
        R = r.choice([7, 14, 21, 28, 35])
        s = Fr(11 * R, 7)
        return Q(f'The perimeter of a square is equal to the circumference of a circle of radius {R} cm. What is the area of the square? (Use π = $\\frac{{22}}{{7}}$.)', cm2(s * s),
                 wrong(r, s * s, [Fr(22 * R * R, 7), s * s + 44, 4 * s], [25, 36, 50], fmt=cm2),
                 f'Circumference = 2 × $\\frac{{22}}{{7}}$ × {R} = {num(4*s)} cm. Side of the square = {num(4*s)} ÷ 4 = {num(s)} cm. Area = {num(s)}² = {num(s*s)} cm².')
    s = r.randint(12, 29)
    return Q(f'The perimeter of a square is {4*s} m. What is its area?', f'{num(s*s)} m²',
             wrong(r, s * s, [(s + 1) ** 2, (s - 1) ** 2, 4 * s * 2], [10, 21], fmt=lambda z: num(z) + ' m²'),
             f'Side = {4*s} ÷ 4 = {s} m. Area = {s}² = {s*s} m².')


@writer(MEN)
def cube_cut(r, v):
    n = [2, 2, 3, 4][v % 4]
    a = r.choice([x for x in range(8, 31) if x % n == 0 and x != 14])
    T = 6 * a * a * n
    if v % 2 == 0:
        return Q(f'A cube of side {a} cm is cut into {n**3} equal smaller cubes. What is the total surface area of all the smaller cubes?', cm2(T),
                 wrong(r, T, [6 * a * a, 6 * a * a * n ** 2 if n == 2 else 6 * a * a * (n + 1), T + 60, T - 48], [24, 36, 72], fmt=cm2),
                 f'Side of a small cube = {a} ÷ {n} = {a//n} cm. Total surface area = {n**3} × 6 × {a//n}² = {num(T)} cm².')
    inc = T - 6 * a * a
    return Q(f'A solid cube of side {a} cm is cut into {n**3} equal cubes. By how much is the total surface area of the small cubes more than that of the big cube?', cm2(inc),
             wrong(r, inc, [T if T != inc else None, inc // 2, inc + 48], [24, 36, 60], fmt=cm2),
             f'Big cube: 6 × {a}² = {num(6*a*a)} cm². Small cubes: {n**3} × 6 × {a//n}² = {num(T)} cm². The increase is {num(T)} − {num(6*a*a)} = {num(inc)} cm².')


@writer(MEN)
def melted_spheres(r, v):
    a, b, c, R = r.choice([(3, 4, 5, 6), (9, 12, 15, 18), (1, 6, 8, 9), (2, 12, 16, 18), (7, 14, 17, 20), (12, 16, 20, 24), (4, 17, 22, 25), (15, 20, 25, 30)])
    if v % 2 == 0:
        val = 4 * R * R
        return Q(f'Three metal spheres of radii {a} cm, {b} cm and {c} cm are melted to form a single solid sphere. What is the surface area of the new sphere?', f'{num(val)}π cm²',
                 wrong(r, val, [4 * (a * a + b * b + c * c), val + 12, val - 16, R * R], [20, 24, 32], fmt=lambda z: num(z) + 'π cm²'),
                 f'R³ = {a}³ + {b}³ + {c}³ = {num(a**3)} + {num(b**3)} + {num(c**3)} = {num(R**3)}, so R = {R} cm. Surface area = 4π × {R}² = {num(val)}π cm².')
    return Q(f'Three solid balls of radii {a} cm, {b} cm and {c} cm are melted and made into one solid ball. What is the diameter of the new ball?', cm(2 * R),
             wrong(r, 2 * R, [R, a + b + c, 2 * R + 2], [1, 3, 4], fmt=cm),
             f'The volume does not change: R³ = {a}³ + {b}³ + {c}³ = {num(R**3)}, so R = {R} cm and the diameter is {2*R} cm.')


@writer(MEN)
def hollow_ball(r, v):
    if v % 2 == 0:
        k, n = r.choice([(2, 3), (4, 5), (3, 4), (5, 6), (1, 2)])
        o = lambda z: f'$\\sqrt[3]{{{z}}}$ : 1'
        return Q(f'The volume of metal in a hollow sphere is {"equal to" if k == 1 else {2: "twice", 3: "three times", 4: "four times", 5: "five times"}[k]} the volume of the hollow part. What is the ratio of the outer radius to the inner radius?', o(n),
                 [o(k) if k > 1 else '2 : 1', f'$\\sqrt{{{n}}}$ : 1', f'{n} : 1' if k > 1 else '$2\\sqrt[3]{2}$ : 1'],
                 f'Let the radii be R and r. Then R³ − r³ = {"" if k == 1 else k}r³, so R³ = {n}r³ and R : r = {o(n)}.')
    def t(r):
        R, q = r.choice([7, 14, 21, Fr(21, 2)]), r.choice([1, 2, 3, 4, 7])
        i = R - q
        V = Fr(88, 21) * (R ** 3 - i ** 3)
        return (R, i, q, V) if V.denominator == 1 and i > 2 and R - i <= 7 and Fr(R).denominator == 1 else None
    try:
        R, i, q, V = find(r, t, tries=3000)
    except ValueError:
        return hollow_ball(r, 0)
    return Q(f'The outer and inner diameters of a hollow metal ball are {2*R} cm and {2*i} cm. What is the volume of the metal in it? (Use π = $\\frac{{22}}{{7}}$.)', cm3(V),
             wrong(r, V, [V + 88, V - 44, Fr(88, 21) * q ** 3 if (Fr(88, 21) * q ** 3).denominator == 1 else None], [22, 66, 100], fmt=cm3),
             f'Outer radius = {R} cm and inner radius = {i} cm. Volume of metal = $\\frac{{4}}{{3}} \\times \\frac{{22}}{{7}}$ × ({num(R**3)} − {num(i**3)}) = {num(V)} cm³.')


@writer(MEN)
def turning_wheel(r, v):
    def t(r):
        d, n = r.choice([35, 42, 49, 56, 63, 70, 77, 84, 91, 98]), r.choice([200, 250, 300, 400, 500, 600, 750, 800, 1000])
        D = Fr(22 * d * n, 7 * 100)
        return (d, n, D) if D.denominator == 1 and D % 10 == 0 else None
    d, n, D = find(r, t)
    km = Fr(D, 1000)
    if v % 2 == 0:
        return Q(f'The diameter of a wheel is {d} cm. How many revolutions will it make to cover a distance of {num(km)} km? (Use π = $\\frac{{22}}{{7}}$.)', num(n),
                 wrong(r, n, [2 * n, n // 2, n + 50], [25, 100, 40]),
                 f'In one revolution the wheel covers $\\frac{{22}}{{7}}$ × {d} = {num(Fr(22*d,7))} cm. {num(km)} km = {num(D*100)} cm. Revolutions = {num(D*100)} ÷ {num(Fr(22*d,7))} = {num(n)}.')
    return Q(f'A wheel makes {num(n)} revolutions to cover {num(km)} km. What is the radius of the wheel? (Use π = $\\frac{{22}}{{7}}$.)', cm(Fr(d, 2)),
             wrong(r, Fr(d, 2), [d, Fr(d, 2) + 7, Fr(d, 2) - Fr(7, 2)], [Fr(7, 2), 3], fmt=cm),
             f'Distance in one revolution = {num(D*100)} cm ÷ {num(n)} = {num(Fr(22*d,7))} cm = 2πr. So r = {num(Fr(22*d,7))} × $\\frac{{7}}{{44}}$ = {num(Fr(d,2))} cm.')


@writer(MEN)
def road_roller(r, v):
    def t(r):
        d, L, n = r.choice([70, 84, 98, 105, 112, 126, 140]), r.choice([100, 120, 125, 150, 200]), r.choice([200, 250, 300, 400, 500, 600, 750])
        A = Fr(22 * d * L * n, 7 * 10000)
        return (d, L, n, A) if A.denominator == 1 else None
    d, L, n, A = find(r, t)
    return Q(f'A road roller is {num(Fr(L,100))} m long and its diameter is {d} cm. It takes {n} complete revolutions to level a playground. What is the area of the playground? (Use π = $\\frac{{22}}{{7}}$.)', f'{num(A)} m²',
             wrong(r, A, [A / 2, 2 * A, A + 44, A - 66], [22, 50, 88], fmt=lambda z: num(z) + ' m²'),
             f'Area in one revolution = curved surface = πdL = $\\frac{{22}}{{7}}$ × {num(Fr(d,100))} × {num(Fr(L,100))} = {num(Fr(22*d*L,70000))} m². In {n} revolutions = {num(A)} m².')


@writer(MEN)
def wire_bent(r, v):
    R = r.choice([7, 14, 21, 28, 35, 42, 56])
    C = 44 * R // 7
    s = Fr(C, 4)
    if v % 2 == 0:
        return Q(f'A wire bent in the form of a square encloses an area of {num(s*s)} cm². If the same wire is bent into a circle, what will be the area of the circle? (Use π = $\\frac{{22}}{{7}}$.)', cm2(22 * R * R // 7),
                 wrong(r, 22 * R * R // 7, [s * s, C * 4, 22 * R * R // 7 + 44], [22, 66, 88], fmt=cm2),
                 f'Side = {num(s)} cm, so the length of the wire is 4 × {num(s)} = {num(C)} cm. 2πr = {num(C)} gives r = {R} cm. Area = $\\frac{{22}}{{7}}$ × {R}² = {num(22*R*R//7)} cm².')
    a, b = r.choice([(6, 5), (7, 4), (5, 3), (8, 3), (9, 2)])
    u = Fr(C, 2 * (a + b))
    if u.denominator != 1:
        a, b = 6, 5
        u = Fr(C, 22)
    return Q(f'A circular wire of radius {R} cm is cut and bent into a rectangle whose sides are in the ratio {a} : {b}. What is the smaller side of the rectangle? (Use π = $\\frac{{22}}{{7}}$.)', cm(b * u),
             wrong(r, b * u, [a * u, 2 * b * u, b * u + 4], [2, 3, 6], fmt=cm),
             f'Length of the wire = 2 × $\\frac{{22}}{{7}}$ × {R} = {num(C)} cm. So 2({a}k + {b}k) = {num(C)} and k = {num(u)}. The smaller side = {b} × {num(u)} = {num(b*u)} cm.')


@writer(MEN)
def trapezium(r, v):
    def t(r):
        a, b, h = r.randint(8, 40), r.randint(5, 30), r.randint(6, 30)
        return (a, b, h) if a - b >= 3 and (a + b) * h % 2 == 0 else None
    a, b, h = find(r, t)
    A = (a + b) * h // 2
    if v % 2 == 0:
        return Q(f'The area of a trapezium is {num(A)} cm² and the distance between its parallel sides is {h} cm. If one parallel side is {a-b} cm longer than the other, what is the length of the longer side?', cm(a),
                 wrong(r, a, [b, a + 2, a - 1, a + b], [1, 3, 4], fmt=cm),
                 f'Sum of the parallel sides = 2 × {num(A)} ÷ {h} = {a+b} cm. Their difference is {a-b} cm. Longer side = ({a+b} + {a-b}) ÷ 2 = {a} cm.')
    return Q(f'The parallel sides of a trapezium are {a} m and {b} m and its area is {num(A)} m². What is the distance between the parallel sides?', metre(h),
             wrong(r, h, [2 * h, Fr(h, 2), h + 2], [1, 3, 4], fmt=metre),
             f'Area = ½ × (sum of the parallel sides) × distance. Distance = 2 × {num(A)} ÷ ({a} + {b}) = {h} m.')


@writer(MEN)
def four_walls(r, v):
    l, b, h = r.randint(8, 20), r.randint(5, 12), r.choice([3, 4, 5])
    while b >= l:
        b = r.randint(5, 12)
    W = 2 * (l + b) * h
    gap = r.choice([6, 8, 10, 12, 15])
    c = r.choice([15, 20, 25, 30, 40])
    return Q(f'A hall is {l} m long, {b} m wide and {h} m high. Its doors and windows cover {gap} m². What is the cost of painting its four walls at {rs(c)} per square metre?', rs((W - gap) * c),
             wrong(r, (W - gap) * c, [W * c, (W + l * b - gap) * c, (W // 2 - gap) * c], [10 * c, 20 * c], fmt=rs),
             f'Area of the four walls = 2 × ({l} + {b}) × {h} = {W} m². Without doors and windows it is {W} − {gap} = {W-gap} m². Cost = {W-gap} × {rs(c)} = {rs((W-gap)*c)}.')


@writer(MEN)
def pipe_to_tank(r, v):
    def t(r):
        d, s = r.choice([7, 14, 21, 28]), r.choice([2, 3, 4, 5, 6, 8, 10])       # cm, km/h
        L, B, H = r.choice([11, 22, 33, 44, 50, 55]), r.choice([7, 14, 20, 21, 28]), r.choice([1, 2, 3, Fr(3, 2)])
        flow = Fr(22, 7) * Fr(d, 200) ** 2 * s * 1000           # m3 in an hour
        T = L * B * H / flow
        return (d, s, L, B, H, flow, T) if T.denominator == 1 and 2 <= T <= 30 and L > B else None
    d, s, L, B, H, flow, T = find(r, t)
    return Q(f'Water flows at {s} km/h through a round pipe with an inner diameter of {d} cm into a rectangular tank {L} m long and {B} m wide. In how many hours will the water in the tank rise by {num(H)} m? (Use π = $\\frac{{22}}{{7}}$.)', f'{num(T)} hours',
             wrong(r, T, [T / 2 if (T / 2).denominator == 1 else None, 2 * T, T + 1, T - 1], [2, 3], fmt=lambda z: num(z) + ' hours'),
             f'Water from the pipe in one hour = $\\frac{{22}}{{7}}$ × {num(Fr(d,200))}² × {num(s*1000)} = {num(flow)} m³. Water needed = {L} × {B} × {num(H)} = {num(L*B*H)} m³. Time = {num(L*B*H)} ÷ {num(flow)} = {num(T)} hours.')


@writer(MEN)
def well_and_platform(r, v):
    def t(r):
        d, h = r.choice([7, 14, Fr(7, 2), 4, 6]), r.choice([10, 12, 15, 16, 20, 21, 22, 24])
        L, B = r.choice([11, 20, 22, 24, 28, 33, 44]), r.choice([7, 10, 11, 14, 16, 20, 21])
        V = Fr(22, 7) * Fr(d, 2) ** 2 * h
        H = V / (L * B)
        return (d, h, L, B, V, H) if (H * 4).denominator == 1 and Fr(1, 2) <= H <= 5 and L > B else None
    d, h, L, B, V, H = find(r, t)
    return Q(f'A well of diameter {num(d)} m is dug {h} m deep. The earth taken out is spread evenly to form a platform {L} m long and {B} m wide. What is the height of the platform? (Use π = $\\frac{{22}}{{7}}$.)', metre(H),
             wrong(r, H, [4 * H, H + Fr(1, 2), H - Fr(1, 4), 2 * H], [Fr(1, 4), 1], fmt=metre),
             f'Volume of earth = $\\frac{{22}}{{7}}$ × {num(Fr(d,2))}² × {h} = {num(V)} m³. Height of the platform = {num(V)} ÷ ({L} × {B}) = {num(H)} m.')


@writer(MEN)
def longest_rod(r, v):
    a, b, c, d = r.choice([(12, 9, 8, 17), (12, 4, 3, 13), (6, 3, 2, 7), (8, 4, 1, 9), (7, 4, 4, 9), (9, 6, 2, 11), (7, 6, 6, 11), (10, 10, 5, 15), (14, 5, 2, 15), (12, 8, 9, 17), (16, 12, 15, 25), (12, 6, 4, 14), (14, 8, 8, 18)])
    a, b, c = sorted((a, b, c), reverse=True)
    return Q(f'What is the length of the longest pole that can be kept in a room {a} m long, {b} m wide and {c} m high?', metre(d),
             wrong(r, d, [a + b - c if a + b - c != d else None, d + 1, d - 1], [2, 3], fmt=metre),
             f'The longest pole lies along the diagonal of the room: $\\sqrt{{{a}^2 + {b}^2 + {c}^2}} = \\sqrt{{{a*a+b*b+c*c}}}$ = {d} m.')


@writer(MEN)
def volume_change(r, v):
    def t(r):
        p, q = r.choice([10, 20, 30, 40, 50]), r.choice([10, 20, 25, 30, 40, 50])
        up = r.random() < .6
        f = (Fr(100 + p, 100) if up else Fr(100 - p, 100)) ** 2 * (Fr(100 - q, 100) if up else Fr(100 + q, 100))
        c = (f - 1) * 100
        return (p, q, up, f, c) if c != 0 and (c * 10).denominator == 1 and abs(c) > 2 else None
    p, q, up, f, c = find(r, t)
    say = lambda z: f'{"Increases" if z > 0 else "Decreases"} by {num(abs(z))}%'
    simple = Fr((p - q) if up else (q - p))
    body = ['cylinder', 'cone'][v % 2]
    o = [say(-c)]
    for z in [simple, c + 5, c - 5, c + 8, c + 2]:
        if z != 0 and say(z) not in o and say(z) != say(c):
            o.append(say(z))
    return Q(f'The radius of a {body} is {"increased" if up else "decreased"} by {p}% and its height is {"decreased" if up else "increased"} by {q}%. What happens to its volume?', say(c), o[:3],
             f'Volume depends on r²h. New volume = ({num(Fr(100+p,100) if up else Fr(100-p,100))})² × {num(Fr(100-q,100) if up else Fr(100+q,100))} = {num(f)} times the old volume. So it {"increases" if c > 0 else "decreases"} by {num(abs(c))}%.')


@writer(MEN)
def half_ball(r, v):
    R = r.choice([7, 14, 21, Fr(21, 2), Fr(7, 2)])
    S = Fr(66, 7) * R * R
    V = Fr(44, 21) * R ** 3
    if v % 2 == 0:
        return Q(f'The radius of a solid hemisphere is {num(R)} cm. What is its total surface area? (Use π = $\\frac{{22}}{{7}}$.)', cm2(S),
                 wrong(r, S, [S * Fr(2, 3), S * Fr(4, 3), S + 77], [44, 66, 22], fmt=cm2),
                 f'Total surface area = curved part 2πr² + flat part πr² = 3πr² = 3 × $\\frac{{22}}{{7}}$ × {num(R)}² = {num(S)} cm².')
    R = r.choice([21, Fr(21, 2)])
    S, V = Fr(66, 7) * R * R, Fr(44, 21) * R ** 3
    return Q(f'The total surface area of a solid hemisphere is {num(S)} cm². What is its volume? (Use π = $\\frac{{22}}{{7}}$.)', cm3(V),
             wrong(r, V, [2 * V, V / 2, V + 462], [154, 231, 77], fmt=cm3),
             f'3πr² = {num(S)}, so r² = {num(R*R)} and r = {num(R)} cm. Volume = $\\frac{{2}}{{3}}πr^3$ = {num(V)} cm³.')


@writer(MEN)
def three_sides(r, v):
    a, b, c, A = r.choice([(13, 14, 15, 84), (26, 28, 30, 336), (17, 25, 26, 204), (17, 25, 28, 210), (10, 13, 13, 60), (13, 20, 21, 126), (9, 10, 17, 36), (15, 28, 41, 126), (25, 39, 40, 468), (11, 13, 20, 66), (29, 25, 36, 360), (25, 34, 39, 420), (20, 37, 51, 306)])
    k = r.choice([1, 1, 2])
    a, b, c, A = a * k, b * k, c * k, A * k * k
    s = (a + b + c) // 2
    assert isqrt(s * (s - a) * (s - b) * (s - c)) == A
    if v % 2 == 0:
        return Q(f'The sides of a triangular plot are {a} m, {b} m and {c} m. What is its area?', f'{num(A)} m²',
                 wrong(r, A, [A + 12, A - 12, a * b // 2 if a * b // 2 != A else None], [6, 18, 24], fmt=lambda z: num(z) + ' m²'),
                 f's = ({a} + {b} + {c}) ÷ 2 = {s}. Area = $\\sqrt{{{s} \\times {s-a} \\times {s-b} \\times {s-c}}}$ = {num(A)} m².')
    h = Fr(2 * A, c)
    return Q(f'The sides of a triangle are {a} cm, {b} cm and {c} cm. What is the length of the perpendicular drawn to the longest side from the opposite vertex?', cm(Fr(2 * A, max(a, b, c))) if (Fr(2 * A, max(a, b, c)) * 100).denominator == 1 else dec(Fr(2 * A, max(a, b, c))) + ' cm',
             wrong(r, Fr(2 * A, max(a, b, c)), [Fr(A, max(a, b, c)), Fr(2 * A, max(a, b, c)) + 1, Fr(2 * A, max(a, b, c)) - 1], [2, 3], fmt=lambda z: cm(z) if (z * 100).denominator == 1 else dec(z) + ' cm'),
             f's = {s}, and the area = $\\sqrt{{{s} \\times {s-a} \\times {s-b} \\times {s-c}}}$ = {num(A)} cm². Perpendicular = 2 × {num(A)} ÷ {max(a,b,c)} = {dec(Fr(2*A, max(a,b,c)))} cm.')


@writer(MEN)
def nine_diagonals(r, v):
    s = r.choice([4, 6, 10, 12, 14, 16, 18, 20])
    K = 3 * s * s // 2
    return Q(f'A regular polygon has 9 diagonals and each of its sides is {s} cm long. What is its area?', surd(K, 3, 'cm²'),
             [surd(Fr(K * 2, 3), 3, 'cm²'), surd(K + 2 * s, 3, 'cm²'), surd(K - s, 3, 'cm²')],
             f'Number of diagonals = $\\frac{{n(n - 3)}}{{2}}$ = 9 gives n = 6, a hexagon. Area = $\\frac{{3\\sqrt{{3}}}}{{2}}$ × {s}² = {surd(K, 3)} cm².')


# ---------------------------------------------------------------- trigonometry
@writer(TRI)
def sin_and_cos_line(r, v):
    """a sin A + cos A = root b . sin A, find tan A (came in two of the six shifts)."""
    a = r.randint(5, 16)
    if v % 2 == 0:
        k = r.choice([2, 3, 4])
        n = a - k
        f = lambda z: m('-' + over(1, z))
        return Q(f'If {a} sin A + cos A = √{k*k} sin A, what is the value of tan A?', f(n), [f(a + k), m(over(1, n)), f(n + 1)],
                 f'√{k*k} = {k}, so cos A = {k} sin A − {a} sin A = −{n} sin A. Divide by cos A: 1 = −{n} tan A, and tan A = {f(n)}.')
    b = r.choice([2, 3, 5, 6, 7, 10, 11])
    d = a * a - b
    f = lambda s1, s2, d_: m(over(f'{s1}{a} {s2} \\sqrt{{{b}}}', d_))
    return Q(f'If {a} sin A + cos A = √{b} sin A, what is the value of tan A?', f('-', '-', d), [f('', '-', d), f('-', '-', a * a + b), f('-', '+', d)],
             f'cos A = (√{b} − {a}) sin A, so tan A = ${over(1, f"{chr(92)}sqrt{{{b}}} - {a}")}$. Multiply above and below by (√{b} + {a}): tan A = ${over(f"{chr(92)}sqrt{{{b}}} + {a}", f"{b} - {a*a}")}$ = {f("-", "-", d)}.')


@writer(TRI)
def sec_and_tan(r, v):
    k = v % 3
    if k == 0:
        K, t2, ans, exp = r.choice([(Fr(5, 3), '1/3', '±√3', (1, 3)), (Fr(7), '3', '±√3', (3, 1))])
        t_ = Fr(*exp)
        return Q(f'If sec² α + tan² α = {fr(K) if K.denominator > 1 else num(K)}, what is the value of tan 2α?', '$±\\sqrt{3}$', ['$±\\frac{1}{\\sqrt{3}}$', '±1', '0'],
                 f'sec² α = 1 + tan² α, so 1 + 2 tan² α = {fr(K) if K.denominator > 1 else num(K)} and tan² α = {fr(t_) if t_.denominator > 1 else num(t_)}. Then tan α = {"$±" + over(1, chr(92) + "sqrt{3}") + "$" if t_ < 1 else "$±" + chr(92) + "sqrt{3}$"} and tan 2α = $\\frac{{2\\tan α}}{{1 - \\tan^2 α}}$ = $±\\sqrt{{3}}$.')
    a, b = r.choice([(3, 2), (5, 2), (4, 1), (5, 3), (3, 1), (2, 1), (7, 2), (4, 3), (5, 1)])
    p = Fr(a, b)
    s, c = Fr(a * a - b * b, a * a + b * b), Fr(2 * a * b, a * a + b * b)
    if k == 1:
        return Q(f'If sec θ + tan θ = {fr(p)}, what is the value of sin θ?', fr(s), wrong(r, s, [c, Fr(a * a - b * b, 2 * a * b), 1 - s], [Fr(1, a * a + b * b)], fmt=lambda z: fr(z)),
                 f'(sec θ + tan θ)(sec θ − tan θ) = 1, so sec θ − tan θ = {fr(1/p)}. Adding, sec θ = {fr((p+1/p)/2)}; subtracting, tan θ = {fr((p-1/p)/2)}. So sin θ = tan θ ÷ sec θ = {fr(s)}.')
    return Q(f'If sec θ + tan θ = {fr(p)}, what is the value of sec θ?', fr(1 / c), wrong(r, 1 / c, [(p - 1 / p) / 2, 1 / p, p - 1 if p != 1 else None], [Fr(1, 2 * a * b), Fr(1, 2)], fmt=lambda z: fr(z)),
             f'(sec θ + tan θ)(sec θ − tan θ) = 1, so sec θ − tan θ = {fr(1/p)}. Adding the two, 2 sec θ = {fr(p+1/p)} and sec θ = {fr(1/c)}.')


@writer(TRI)
def always_one(r, v):
    a = r.choice([25, 35, 40, 50, 65, 70, 75, 20])
    k, c = r.randint(2, 9), r.randint(2, 9)
    if v % 2 == 0:
        return Q(f'Find the value of $\\frac{{{k}}}{{\\cos^2 {a}°}} - {k}\\tan^2 {a}° + {c}$.', num(k + c), wrong(r, k + c, [c, k, 1 + c], [1, 2, 3]),
                 f'$\\frac{{1}}{{\\cos^2 θ}} = \\sec^2 θ$ and $\\sec^2 θ - \\tan^2 θ = 1$ for every angle. So the value is {k} × 1 + {c} = {k+c}.')
    return Q(f'Find the value of $\\frac{{{k}}}{{\\sin^2 {a}°}} - {k}\\cot^2 {a}° - {c}$.', num(k - c), wrong(r, k - c, [k, -c, k + c, 1 - c], [1, 2], low=None),
             f'$\\frac{{1}}{{\\sin^2 θ}} = \\cosec^2 θ$ and $\\cosec^2 θ - \\cot^2 θ = 1$. So the value is {k} × 1 − {c} = {num(k-c)}.')


@writer(TRI)
def cosec_and_cot(r, v):
    a, b = r.choice([(2, 1), (4, 1), (5, 1), (3, 2), (5, 2), (4, 3), (5, 3), (7, 1), (7, 3)])
    p = Fr(a, b)
    s, c = Fr(2 * a * b, a * a + b * b), Fr(a * a - b * b, a * a + b * b)
    val, other, word = (s, c, 'sin A') if v % 2 == 0 else (c, s, 'cos A')
    return Q(f'If cosec A + cot A = {fr(p) if b > 1 else a}, what is the value of {word}?', fr(val), wrong(r, val, [other, 1 / p, Fr(a * b, a * a + b * b)], [Fr(1, a * a + b * b), Fr(2, a * a + b * b)], fmt=lambda z: fr(z)),
             f'(cosec A + cot A)(cosec A − cot A) = 1, so cosec A − cot A = {fr(1/p)}. Adding, 2 cosec A = {fr(p+1/p)}, so sin A = {fr(s)}.' + ('' if v % 2 == 0 else f' Subtracting, 2 cot A = {fr(p-1/p)}. Then cos A = cot A × sin A = {fr(c)}.'))


@writer(TRI)
def squares_expand(r, v):
    c = r.choice([0, 2, 3, 4, 5, 6])
    if v % 2 == 0:
        return Q(f'What is the value of (sin θ + cosec θ)² + (cos θ + sec θ)² − tan² θ − cot² θ{f" − {c}" if c else ""}?', num(7 - c), wrong(r, 7 - c, [5 - c, 9 - c, 3 - c], [1, 2], low=None),
                 f'Expanding: sin² θ + cosec² θ + 2 + cos² θ + sec² θ + 2 − tan² θ − cot² θ. Here sin² θ + cos² θ = 1, cosec² θ − cot² θ = 1 and sec² θ − tan² θ = 1. So the value is 1 + 1 + 1 + 4 = 7' + (f', and 7 − {c} = {num(7-c)}.' if c else '.'))
    return Q(f'What is the value of (sin θ − cosec θ)² + (cos θ − sec θ)² − tan² θ − cot² θ + {c+2}?', num(c + 1), wrong(r, c + 1, [c + 9, c + 3, c + 5], [1, 2], low=None),
             f'Expanding: sin² θ + cos² θ + (cosec² θ − cot² θ) + (sec² θ − tan² θ) − 2 − 2 = 1 + 1 + 1 − 4 = −1. Then −1 + {c+2} = {c+1}.')


@writer(TRI)
def double_angle(r, v):
    x = r.choice([5, 10, 20, 25, 35, 40]) if v % 2 == 0 else 15
    a = 180 - x
    b = 180 - 4 * x
    if x == 15:
        return Q(f'Find the value of $\\frac{{2\\cos^2 {a}° - 2\\sin^2 {a}°}}{{\\sin 120°}}$.', '2', ['1', '$\\frac{1}{2}$', '$\\sqrt{3}$'],
                 f'The numerator is 2 cos (2 × {a}°) = 2 cos 330° = √3, and sin 120° = $\\frac{{\\sqrt{{3}}}}{{2}}$. The value is 2.')
    th = 90 - 2 * x
    return Q(f'Find the value of $\\frac{{2\\cos^2 {a}° - 2\\sin^2 {a}°}}{{\\sin {b}°}}$.', f'sec {th}°', [f'cosec {th}°', f'cos {th}°', f'sin {th}°'],
             f'cos² θ − sin² θ = cos 2θ, so the numerator is 2 cos {2*a}° = 2 cos {2*x}°. Also sin {b}° = sin {4*x}° = 2 sin {2*x}° cos {2*x}°. The value is $\\frac{{1}}{{\\sin {2*x}°}}$ = cosec {2*x}° = sec {th}°.')


@writer(TRI)
def fourth_powers(r, v):
    k, c = r.randint(2, 6), r.randint(1, 9)
    if v % 2 == 0:
        return Q(f'Find the value of {k}[sin⁴ A − cos⁴ A + 1] cosec² A + {c}.', num(2 * k + c), wrong(r, 2 * k + c, [k + c, c, 2 * k], [1, 2, 3]),
                 f'sin⁴ A − cos⁴ A = (sin² A − cos² A)(sin² A + cos² A) = sin² A − cos² A = 2 sin² A − 1. Adding 1 gives 2 sin² A, and 2 sin² A × cosec² A = 2. So the value is {k} × 2 + {c} = {2*k+c}.')
    return Q(f'Find the value of {k}[cos⁴ A − sin⁴ A + 1] sec² A − {c}.', num(2 * k - c), wrong(r, 2 * k - c, [k - c, 2 * k, -c], [1, 2, 3], low=None),
             f'cos⁴ A − sin⁴ A = cos² A − sin² A = 2 cos² A − 1. Adding 1 gives 2 cos² A, and 2 cos² A × sec² A = 2. So the value is {k} × 2 − {c} = {num(2*k-c)}.')


@writer(TRI)
def shadow(r, v):
    h = r.choice([6, 8, 9, 12, 15, 18, 20, 24, 30])
    k = v % 3
    if k == 0:
        a, b, A = r.choice([(f'{h}√3', f'{h}', 60), (f'{h}', f'{h}√3', 30)])
        return Q(f'A vertical pole {a} m high casts a shadow {b} m long on level ground. What is the angle of elevation of the sun?', f'{A}°', [f'{x}°' for x in (30, 45, 60, 75) if x != A][:3],
                 f'tan θ = height ÷ shadow = {"√3" if A == 60 else "$" + over(1, chr(92) + "sqrt{3}") + "$"}, so θ = {A}°.')
    if k == 1:
        return Q(f'When the angle of elevation of the sun changes from 30° to 60°, the shadow of a tower becomes {2*h} m shorter. What is the height of the tower?', f'{h}√3 m', [f'{2*h}√3 m', f'{h} m', f'{2*h} m'],
                 f'If the height is H, the shadows are H√3 and $\\frac{{H}}{{\\sqrt{{3}}}}$. Their difference = $\\frac{{2H}}{{\\sqrt{{3}}}}$ = {2*h}, so H = {h}√3 m.')
    return Q(f'A ladder leans against a wall and makes an angle of 60° with the ground. If the foot of the ladder is {h} m away from the wall, how long is the ladder?', f'{2*h} m', [f'{h}√3 m', f'{h} m', f'{3*h} m'],
             f'cos 60° = {h} ÷ length = ½, so the length is 2 × {h} = {2*h} m.')


@writer(TRI)
def towers(r, v):
    k = v % 3
    d = r.choice([20, 24, 30, 36, 40, 48, 50, 60])
    if k == 0:
        return Q(f'From a point on the ground, the angle of elevation of the top of a tower is 30°. After walking {d} m straight towards the tower, the angle becomes 60°. What is the height of the tower?', f'{d//2}√3 m', [f'{d}√3 m', f'{d//2} m', f'{d} m'],
                 f'Let the height be h. The two distances from the tower are h√3 and $\\frac{{h}}{{\\sqrt{{3}}}}$. Their difference = $\\frac{{2h}}{{\\sqrt{{3}}}}$ = {d}, so h = {d//2}√3 m.')
    if k == 1:
        a, b = d, 3 * d
        return Q(f'Two towers stand on level ground. Their heights are {a} m and {b} m, and the distance between them is {2*d}√3 m. What is the angle of elevation of the top of the taller tower as seen from the top of the shorter one?', '30°', ['45°', '60°', '75°'],
                 f'The difference of the heights is {b} − {a} = {2*d} m. tan θ = ${over(2*d, f"{2*d}{chr(92)}sqrt{{3}}")}$ = $\\frac{{1}}{{\\sqrt{{3}}}}$, so θ = 30°.')
    return Q(f'From the top of a building {d} m high, the angles of depression of the top and the foot of a lamp post are 30° and 60°. What is the height of the lamp post?', f'{num(Fr(2*d,3),2)} m', wrong(r, Fr(2 * d, 3), [Fr(d, 3), Fr(d, 2), Fr(3 * d, 4)], [2, 4], fmt=lambda z: num(z, 2) + ' m'),
             f'Distance between them = $\\frac{{{d}}}{{\\tan 60°}}$ = $\\frac{{{d}}}{{\\sqrt{{3}}}}$ m. The top of the post is this distance × tan 30° = $\\frac{{{d}}}{{3}}$ m lower than the top of the building. Height = {d} − $\\frac{{{d}}}{{3}}$ = {num(Fr(2*d,3),2)} m.')


@writer(TRI)
def value_from_ratio(r, v):
    def t(r):
        a, b = r.choice([(3, 4), (4, 3), (5, 12), (8, 15), (2, 3), (4, 5), (5, 7), (7, 4)])
        p, q, s, u = (r.randint(1, 7) for _ in range(4))
        den = s * a - u * b
        if den == 0 or (p, q) == (s, u):
            return None
        f = Fr(p * a + q * b, den)
        return (a, b, p, q, s, u, f) if f.denominator <= 12 and 0 < f < 30 else None
    a, b, p, q, s, u, f = find(r, t)
    c = lambda k, t_: ('' if k == 1 else str(k)) + t_
    lead = f'If tan A = {fr(a, b)}' if v % 2 == 0 else f'If {b} tan A = {a}'
    return Q(f'{lead}, what is the value of $\\frac{{{c(p, chr(92) + "sin A")} + {c(q, chr(92) + "cos A")}}}{{{c(s, chr(92) + "sin A")} - {c(u, chr(92) + "cos A")}}}$?', fr(f),
             wrong(r, f, [Fr(p * b + q * a, s * b - u * a) if s * b - u * a > 0 else None, 1 / f, f + 1], [Fr(1, f.denominator), 2], fmt=lambda z: fr(z)),
             f'Divide the numerator and the denominator by cos A: $\\frac{{{c(p, chr(92) + "tan A")} + {q}}}{{{c(s, chr(92) + "tan A")} - {u}}}$. Put tan A = {fr(a, b)}: $\\frac{{{p*a} + {q*b}}}{{{s*a} - {u*b}}}$ = {fr(f)}.')


@writer(TRI)
def standard_values(r, v):
    T = [('sin² 30°', Fr(1, 4)), ('sin² 60°', Fr(3, 4)), ('cos² 45°', Fr(1, 2)), ('tan² 60°', Fr(3)), ('cos² 30°', Fr(3, 4)), ('sec² 45°', Fr(2)), ('cosec² 30°', Fr(4)), ('tan² 45°', Fr(1)), ('cot² 30°', Fr(3)), ('sec² 30°', Fr(4, 3)), ('tan² 30°', Fr(1, 3)), ('cos 60°', Fr(1, 2)), ('sin 30°', Fr(1, 2))]
    def t(r):
        p = r.sample(T, 3)
        c = [r.randint(1, 6) for _ in range(3)]
        val = c[0] * p[0][1] + c[1] * p[1][1] - c[2] * p[2][1]
        return (p, c, val) if val > 0 and val.denominator <= 4 and all((a * b[1]).denominator <= 2 for a, b in zip(c, p)) else None
    p, c, val = find(r, t)
    g = lambda a, b: ('' if a == 1 else f'{a} ') + b
    return Q(f'What is the value of {g(c[0], p[0][0])} + {g(c[1], p[1][0])} − {g(c[2], p[2][0])}?', fr(val), wrong(r, val, [c[0] * p[0][1] + c[1] * p[1][1] + c[2] * p[2][1], val + 1, val - 1], [Fr(1, 2), 2], fmt=lambda z: fr(z)),
             f'{p[0][0]} = {fr(p[0][1])}, {p[1][0]} = {fr(p[1][1])} and {p[2][0]} = {fr(p[2][1])}. So the value is {fr(c[0]*p[0][1])} + {fr(c[1]*p[1][1])} − {fr(c[2]*p[2][1])} = {fr(val)}.')


@writer(TRI)
def sum_of_sin_cos(r, v):
    a, b, c = r.choice([(3, 4, 5), (5, 12, 13), (8, 15, 17), (7, 24, 25)])
    if v % 2 == 0:
        s = Fr(a + b, c)
        val = Fr(a * b, c * c)
        return Q(f'If sin θ + cos θ = {fr(s)}, what is the value of sin θ cos θ?', fr(val), wrong(r, val, [2 * val, s * s - 1 if s * s - 1 != 2 * val else None, Fr(a, c), s / 2], [Fr(1, c * c)], fmt=lambda z: fr(z)),
                 f'Square both sides: 1 + 2 sin θ cos θ = {fr(s*s)}. So 2 sin θ cos θ = {fr(s*s-1)} and sin θ cos θ = {fr(val)}.')
    k = r.choice([2, 3, 4])
    return Q(f'If sin θ + sin² θ = 1, what is the value of {k}(cos² θ + cos⁴ θ)?', num(k), wrong(r, k, [2 * k, k + 1, 0 if k > 3 else None], [1, 3]),
             f'sin θ = 1 − sin² θ = cos² θ. So cos⁴ θ = sin² θ, and cos² θ + cos⁴ θ = sin θ + sin² θ = 1. The value is {k} × 1 = {k}.')


@writer(TRI)
def complementary(r, v):
    def t(r):
        a, c = r.sample([1, 2, 3, 4, 5], 2)
        b, d = r.choice([5, 6, 8, 9, 10, 12, 15, 18, 20]), r.choice([-10, -6, -5, 5, 6, 8, 10, 12, 15])
        x = Fr(90 - b - d, a + c)
        return (a, b, c, d, int(x)) if x.denominator == 1 and 5 <= x <= 25 and 0 < c * x + d < 90 else None
    a, b, c, d, x = find(r, t)
    f, g = [('sin', 'cos'), ('tan', 'cot'), ('sec', 'cosec')][v % 3]
    return Q(f'If {f} ({lx(a, b)})° = {g} ({lx(c, d)})° and both angles are acute, what is the value of x?', num(x), wrong(r, x, [Fr(180 - b - d, a + c) if Fr(180 - b - d, a + c).denominator == 1 else None, x + 2, x - 2, x + 3], [1, 4]),
             f'{f} A = {g} B when A + B = 90°. So {lx(a, b)} + {lx(c, d)} = 90, which gives {a+c}x = {90-b-d} and x = {x}.')


@writer(TRI)
def sum_of_squares(r, v):
    d = [5, 10, 15, 9, 6, 3, 1][v % 7] if v < 7 else r.choice([5, 10, 15, 9, 6, 3, 1])
    n = 90 // d
    val = Fr(n + 1, 2)
    fn = ['sin²', 'sin²'][v % 2]
    return Q(f'What is the value of sin² {d}° + sin² {2*d}° + sin² {3*d}° + … + sin² 90°?', num(val), wrong(r, val, [Fr(n, 2), val + 1, Fr(n + 2, 2)], [Fr(1, 2), 1]),
             f'sin² (90° − θ) = cos² θ, so the terms pair up as sin² {d}° + sin² {90-d}° = 1 and so on. Of the {n} terms, sin² 90° = 1 is alone and the other {n-1} terms add up to {num(Fr(n-1,2))}. The total is {num(val)}.')


S_, C_ = math.sin, math.cos
IDENT = [
    (r'\frac{3\cos x (1 - \sin^2 x)}{\cosec^3 x}', lambda x: 3 * C_(x) ** 3 * S_(x) ** 3,
     [('3 sin³ x cos³ x', lambda x: 3 * S_(x) ** 3 * C_(x) ** 3), ('3 sin³ x cot³ x', lambda x: 3 * C_(x) ** 3), ('3 cos³ x sec³ x', lambda x: 3.0), ('3 cos³ x tan x', lambda x: 3 * C_(x) ** 2 * S_(x))],
     '1 − sin² x = cos² x, so the numerator is 3 cos³ x. Dividing by cosec³ x is the same as multiplying by sin³ x. The result is 3 sin³ x cos³ x.'),
    (r'\frac{\sin θ}{1 + \cos θ} + \frac{1 + \cos θ}{\sin θ}', lambda x: S_(x) / (1 + C_(x)) + (1 + C_(x)) / S_(x),
     [('2 cosec θ', lambda x: 2 / S_(x)), ('2 sec θ', lambda x: 2 / C_(x)), ('2 sin θ', lambda x: 2 * S_(x)), ('2 cot θ', lambda x: 2 * C_(x) / S_(x))],
     'The sum is $\\frac{\\sin^2 θ + (1 + \\cos θ)^2}{\\sin θ (1 + \\cos θ)}$ = $\\frac{2 + 2\\cos θ}{\\sin θ (1 + \\cos θ)}$ = $\\frac{2}{\\sin θ}$ = 2 cosec θ.'),
    (r'\sqrt{\frac{1 + \sin A}{1 - \sin A}}', lambda x: math.sqrt((1 + S_(x)) / (1 - S_(x))),
     [('sec A + tan A', lambda x: (1 + S_(x)) / C_(x)), ('sec A − tan A', lambda x: (1 - S_(x)) / C_(x)), ('cosec A + cot A', lambda x: (1 + C_(x)) / S_(x)), ('cosec A − cot A', lambda x: (1 - C_(x)) / S_(x))],
     'Multiply above and below by (1 + sin A): $\\sqrt{\\frac{(1 + \\sin A)^2}{\\cos^2 A}}$ = $\\frac{1 + \\sin A}{\\cos A}$ = sec A + tan A (A is an acute angle).'),
    (r'\frac{\cos A}{1 - \tan A} + \frac{\sin A}{1 - \cot A}', lambda x: C_(x) / (1 - S_(x) / C_(x)) + S_(x) / (1 - C_(x) / S_(x)),
     [('sin A + cos A', lambda x: S_(x) + C_(x)), ('sin A − cos A', lambda x: S_(x) - C_(x)), ('cos A − sin A', lambda x: C_(x) - S_(x)), ('1 + sin A cos A', lambda x: 1 + S_(x) * C_(x))],
     'The first term is $\\frac{\\cos^2 A}{\\cos A - \\sin A}$ and the second is $\\frac{\\sin^2 A}{\\sin A - \\cos A}$. Together they give $\\frac{\\cos^2 A - \\sin^2 A}{\\cos A - \\sin A}$ = sin A + cos A.'),
    (r'\frac{1 - \tan^2 θ}{1 + \tan^2 θ}', lambda x: (1 - math.tan(x) ** 2) / (1 + math.tan(x) ** 2),
     [('cos 2θ', lambda x: C_(2 * x)), ('sin 2θ', lambda x: S_(2 * x)), ('tan 2θ', lambda x: math.tan(2 * x)), ('sec 2θ', lambda x: 1 / C_(2 * x))],
     '1 + tan² θ = sec² θ. Multiplying above and below by cos² θ gives cos² θ − sin² θ, which is cos 2θ.'),
    (r'(\tan A + \cot A)\sin A', lambda x: (S_(x) / C_(x) + C_(x) / S_(x)) * S_(x),
     [('sec A', lambda x: 1 / C_(x)), ('cosec A', lambda x: 1 / S_(x)), ('cos A', lambda x: C_(x)), ('sin A cos A', lambda x: S_(x) * C_(x))],
     'tan A + cot A = $\\frac{\\sin^2 A + \\cos^2 A}{\\sin A \\cos A}$ = $\\frac{1}{\\sin A \\cos A}$. Multiplying by sin A gives $\\frac{1}{\\cos A}$ = sec A.'),
    (r'\frac{\sin 2θ}{1 + \cos 2θ}', lambda x: S_(2 * x) / (1 + C_(2 * x)),
     [('tan θ', lambda x: math.tan(x)), ('cot θ', lambda x: 1 / math.tan(x)), ('sin θ', lambda x: S_(x)), ('2 tan θ', lambda x: 2 * math.tan(x))],
     'sin 2θ = 2 sin θ cos θ and 1 + cos 2θ = 2 cos² θ. Dividing, we get $\\frac{\\sin θ}{\\cos θ}$ = tan θ.'),
    (r'\sin^2 θ - 2\sin θ \cos θ + \cos^2 θ', lambda x: (S_(x) - C_(x)) ** 2,
     [('1 − sin 2θ', lambda x: 1 - S_(2 * x)), ('1 + sin 2θ', lambda x: 1 + S_(2 * x)), ('1 − cos 2θ', lambda x: 1 - C_(2 * x)), ('cos² θ', lambda x: C_(x) ** 2)],
     'sin² θ + cos² θ = 1 and 2 sin θ cos θ = sin 2θ. So the expression is 1 − sin 2θ.'),
]
for tex, f_, o_, _ in IDENT:                       # the first option is right and the others are not
    same = [all(abs(f_(x) - g(x)) < 1e-9 for x in (.3, .5, .7, 1.1)) for _, g in o_]
    assert same == [True, False, False, False], (tex, same)


@writer(TRI)
def same_as(r, v):
    tex, _, o, why = IDENT[v % len(IDENT)]
    return Q(f'Which of these is equal to ${tex}${" when A is an acute angle" if "sqrt" in tex else ""}?', o[0][0], [x[0] for x in o[1:]], why)


# ---------------------------------------------------------------- statistics
def table(head, rows):
    return '\n'.join(['|' + '|'.join(f'**{h}**' for h in head) + '|'] + ['|' + '|'.join(str(c) for c in row) + '|' for row in rows])


@writer(STA)
def three_averages(r, v):
    def t(r):
        M, d = r.randint(30, 90), r.randint(3, 15)
        md, mo = M - d, M - 3 * d
        return (M, md, mo, d) if mo > 8 else None
    M, md, mo, d = find(r, t)
    k = v % 3
    rule = 'Mode = 3 × Median − 2 × Mean'
    if k == 0:
        return Q(f'In a moderately skewed distribution, the sum of the mean, the median and the mode is {M+md+mo}. If the mean is {d} more than the median, what is the mode? (Use the empirical relation.)', num(mo),
                 wrong(r, mo, [md, M, mo + 5, mo - 5], [3, 4]),
                 f'Let the mean be M. Median = M − {d}. By the empirical relation, {rule} = 3(M − {d}) − 2M = M − {3*d}. The sum is 3M − {4*d} = {M+md+mo}, so M = {M} and the mode = {M} − {3*d} = {mo}.')
    if k == 1:
        return Q(f'In a moderately skewed distribution, the median is {md}. The difference between the mean and the mode is {3*d}, and the mean is greater than the mode. What is the mean? (Use the empirical relation.)', num(M),
                 wrong(r, M, [mo, md + 3 * d if md + 3 * d != M else None, M + 2, M - 1], [1, 3]),
                 f'By the empirical relation, Mean − Mode = 3(Mean − Median). So {3*d} = 3(Mean − {md}), which gives Mean = {md} + {d} = {M}.')
    return Q(f'The mean and the median of a moderately skewed distribution are {M} and {md}. What is its mode, according to the empirical relation?', num(mo),
             wrong(r, mo, [3 * M - 2 * md, 2 * md - M, mo + 4], [2, 3, 5]),
             f'{rule} = 3 × {md} − 2 × {M} = {3*md} − {2*M} = {mo}.')


@writer(STA)
def frequency_from_mean(r, v):
    def t(r):
        start = r.choice([0, 10, 20, 30, 40])
        h = 10 if v % 2 == 0 else r.choice([10, 20])
        f = [r.randint(6, 48) for _ in range(5)]
        i = r.choice([1, 2, 3, 4]) if v % 2 else 4
        mid = [start + h * j + Fr(h, 2) for j in range(5)]
        M = Fr(r.randint(start + h, start + 4 * h))
        rest = sum(a * (b - M) for j, (a, b) in enumerate(zip(f, mid)) if j != i)
        if mid[i] == M:
            return None
        x = -rest / (mid[i] - M)
        return (start, h, f, i, mid, M, int(x)) if x.denominator == 1 and 5 <= x <= 50 else None
    start, h, f, i, mid, M, x = find(r, t)
    f[i] = x
    rows = [(f'{start+h*j}–{start+h*(j+1)}', 'x' if j == i else f[j]) for j in range(5)]
    S0 = sum(a for j, a in enumerate(f) if j != i)
    S1 = sum(a * b for j, (a, b) in enumerate(zip(f, mid)) if j != i)
    return Q(f'The mean of the following data is {num(M)}. What is the value of x?\n\n' + table(('Class', 'Frequency'), rows), num(x),
             wrong(r, x, [x + 3, x - 2, x + 5], [1, 4, 6]),
             f'Use the middle value of each class. Sum of frequencies = {S0} + x and sum of (frequency × middle value) = {num(S1)} + {num(mid[i])}x. So {num(S1)} + {num(mid[i])}x = {num(M)}({S0} + x), which gives x = {x}.')


@writer(STA)
def frequency_from_mode(r, v):
    def t(r):
        h = r.choice([10, 15, 20])
        n = r.choice([5, 6])
        f = [r.randint(5, 20) for _ in range(n)]
        i = r.randint(1, n - 2)
        f[i] = r.randint(22, 36)
        l = h * i
        mo = l + Fr(f[i] - f[i - 1], 2 * f[i] - f[i - 1] - f[i + 1]) * h
        return (h, n, f, i, l, mo) if mo.denominator == 1 and f[i - 1] != f[i + 1] else None
    h, n, f, i, l, mo = find(r, t)
    x = f[i - 1]
    rows = [(f'{h*j}–{h*(j+1)}', 'f' if j == i - 1 else f[j]) for j in range(n)]
    return Q(f'The table shows the ages of the people who visited a health camp. If the mode of the data is {num(mo)} years, what is the value of f?\n\n' + table(('Age (in years)', 'Number of people'), rows), num(x),
             wrong(r, x, [f[i + 1], x + 2, x - 2], [1, 3, 4]),
             f'The modal class is {l}–{l+h}. Mode = $l + \\frac{{f_1 - f_0}}{{2f_1 - f_0 - f_2}} \\times h$, so {num(mo)} = {l} + $\\frac{{{f[i]} - f}}{{{2*f[i]} - f - {f[i+1]}}}$ × {h}. Solving, f = {x}.')


@writer(STA)
def standard_deviation(r, v):
    if v % 2 == 0:
        a, d, n = r.randint(4, 30), r.choice([2, 3, 4, 5, 6]), 5
        L = [a + d * i for i in range(n)]
    else:
        L = find(r, lambda r: (lambda L: (L,) if sum(L) % 5 == 0 and len(set(L)) == 5 and max(L) - min(L) > 8 else None)([r.randint(4, 40) for _ in range(5)]))[0]
    M = Fr(sum(L), 5)
    var = sum((x - M) ** 2 for x in L) / 5
    sd = sqrt(var)
    f = lambda z: dec(float(z))
    return Q(f'What is the standard deviation of the five numbers {", ".join(map(str, L[:-1]))} and {L[-1]}? (Round off to two decimal places.)', f(sd),
             wrong(r, sd, [sqrt(var * 5 / 4), sd + 1.5, sd - 1.1], [0.85, 2], fmt=f),
             f'Mean = {num(M)}. Squares of the differences from the mean: {", ".join(num((x-M)**2) for x in L)}. Their sum is {num(var*5)}, so the variance = {num(var*5)} ÷ 5 = {num(var)}. Standard deviation = $\\sqrt{{{num(var)}}}$ = {f(sd)}.')


@writer(STA)
def variance(r, v):
    if v % 2 == 0:
        a, d, n = r.randint(3, 25), r.choice([2, 3, 4, 5, 6]), r.choice([5, 7])
        L = [a + d * i for i in range(n)]
    else:
        L = find(r, lambda r: (lambda L: (L,) if sum(L) % 6 == 0 and len(set(L)) >= 5 and (Fr(sum((x - Fr(sum(L), 6)) ** 2 for x in L), 6) * 10).denominator == 1 else None)([r.randint(3, 30) for _ in range(6)]))[0]
    n = len(L)
    M = Fr(sum(L), n)
    var = sum((x - M) ** 2 for x in L) / n
    return Q(f'What is the variance of the data {", ".join(map(str, L))}?', num(var),
             wrong(r, var, [var * n / (n - 1) if (var * n / (n - 1) * 100).denominator == 1 else None, var + 4, var - 2 if var > 2 else None, M], [3, 6]),
             f'Mean = {num(M)}. Squares of the differences from the mean: {", ".join(num((x-M)**2) for x in L)}. Variance = {num(var*n)} ÷ {n} = {num(var)}.')


@writer(STA)
def mean_deviation(r, v):
    n = r.choice([8, 10])
    L = find(r, lambda r: (lambda L: (L,) if sum(L) % n == 0 and len(set(L)) == n and (Fr(sum(abs(x - Fr(sum(L), n)) for x in L), n) * 10).denominator == 1 else None)([r.randint(38, 72) for _ in range(n)]))[0]
    M = Fr(sum(L), n)
    md = sum(abs(x - M) for x in L) / n
    return Q(f'Find the mean deviation from the mean for the following data.\n\n{", ".join(map(str, L))}', num(md),
             wrong(r, md, [md + 1, md - Fr(7, 10), md + Fr(2, 5)], [Fr(1, 2), Fr(3, 2)]),
             f'Mean = {num(M*n)} ÷ {n} = {num(M)}. The differences from the mean, without sign, are {", ".join(num(abs(x-M)) for x in L)}. Their sum is {num(md*n)}. Mean deviation = {num(md*n)} ÷ {n} = {num(md)}.')


@writer(STA)
def class_median(r, v):
    def t(r):
        h = r.choice([5, 10, 10, 20])
        s = r.choice([0, 0, 10, 20])
        k = r.choice([4, 5])
        f = [r.randint(4, 24) for _ in range(k)]
        N = sum(f)
        cf = 0
        for i, x in enumerate(f):
            if cf + x >= Fr(N, 2):
                break
            cf += x
        md = s + h * i + (Fr(N, 2) - cf) / f[i] * h
        return (h, s, k, f, N, i, cf, md) if (md * 2).denominator == 1 and 0 < i < k - 1 + (k == 4) and (Fr(N, 2) - cf) != f[i] else None
    h, s, k, f, N, i, cf, md = find(r, t)
    if v % 2 == 0:
        body = f'For grouped data with the classes {", ".join(f"{s+h*j}–{s+h*(j+1)}" for j in range(k))} and the frequencies {", ".join(map(str, f))} respectively, what is the median?'
    else:
        body = 'What is the median of the following data?\n\n' + table(('Class', 'Frequency'), [(f'{s+h*j}–{s+h*(j+1)}', f[j]) for j in range(k)])
    return Q(body, num(md), wrong(r, md, [md + 1, md - 1, s + h * i + Fr(h, 2)], [2, Fr(3, 2)]),
             f'N = {N}, so N ÷ 2 = {num(Fr(N,2))}. This falls in the class {s+h*i}–{s+h*(i+1)}, and the cumulative frequency before it is {cf}. Median = {s+h*i} + $\\frac{{{num(Fr(N,2))} - {cf}}}{{{f[i]}}}$ × {h} = {num(md)}.')


@writer(STA)
def class_mode(r, v):
    def t(r):
        h = 5000
        n = r.choice([5, 6])
        f = [r.randint(5, 22) for _ in range(n)]
        i = r.randint(1, n - 2)
        f[i] = r.randint(25, 38)
        mo = h * i + Fr(f[i] - f[i - 1], 2 * f[i] - f[i - 1] - f[i + 1]) * h
        return (h, n, f, i, mo)
    h, n, f, i, mo = find(r, t)
    x = int(rnd(mo))
    return Q(f'A survey of the monthly income of the households in a village gave the result below. What is the modal income, to the nearest rupee?\n\n' + table(('Income (in ₹)', 'Households'), [(f'{inr(h*j)}–{inr(h*(j+1))}', f[j]) for j in range(n)]), rs(x),
             wrong(r, x, [h * i + h // 2, x + 112, x - 95], [150, 240], fmt=rs),
             f'The modal class is {rs(h*i)}–{rs(h*(i+1))} with {f[i]} households. Mode = $l + \\frac{{f_1 - f_0}}{{2f_1 - f_0 - f_2}} \\times h$ = {inr(h*i)} + $\\frac{{{f[i]} - {f[i-1]}}}{{{2*f[i]} - {f[i-1]} - {f[i+1]}}}$ × {inr(h)} = {rs(x)}.')


@writer(STA)
def two_groups(r, v):
    def t(r):
        a = r.choice([10, 15, 20, 22, 24, 25, 30])
        b = r.choice([20, 25, 26, 28, 30, 35, 40])
        m1, m2 = r.randint(50, 80), r.randint(50, 80)
        v1, v2 = r.randint(3, 20), r.randint(3, 20)
        N = a + b
        M = Fr(a * m1 + b * m2, N)
        V = Fr(a * v1 + b * v2, N) + Fr(a * b * (m1 - m2) ** 2, N * N)
        return (a, b, m1, m2, v1, v2, M, V) if (V * 10).denominator == 1 and M.denominator == 1 and 3 <= abs(m1 - m2) <= 10 and v1 != v2 and a != b else None
    a, b, m1, m2, v1, v2, M, V = find(r, t)
    only = Fr(a * v1 + b * v2, a + b)
    return Q(f'A class has two sections. Section A has {a} students with a mean score of {m1} and a variance of {v1}. Section B has {b} students with a mean score of {m2} and a variance of {v2}. What is the variance of the scores of the whole class?', num(V),
             wrong(r, V, [only if (only * 100).denominator == 1 else None, Fr(v1 + v2, 2), v1 + v2], [2, 3, 1]),
             f'Combined mean = ({a} × {m1} + {b} × {m2}) ÷ {a+b} = {num(M)}. Combined variance = $\\frac{{{a}({v1} + {num(abs(m1-M))}^2) + {b}({v2} + {num(abs(m2-M))}^2)}}{{{a+b}}}$ = {num(V)}.')


@writer(STA)
def change_all(r, v):
    sd, k, c = r.randint(3, 12), r.choice([2, 3, 4, 5]), r.randint(2, 9)
    if v % 2 == 0:
        return Q(f'The variance of a set of numbers is {sd*sd}. Each number is multiplied by {k} and then {c} is added to it. What is the variance of the new set?', num(k * k * sd * sd),
                 wrong(r, k * k * sd * sd, [k * sd * sd, k * k * sd * sd + c, sd * sd, k * sd * sd + c], [10, 20]),
                 f'Adding the same number to every value does not change the variance. Multiplying by {k} makes it {k}² = {k*k} times as large. New variance = {k*k} × {sd*sd} = {num(k*k*sd*sd)}.')
    return Q(f'The standard deviation of a set of numbers is {sd}. If {c} is added to each number and the result is multiplied by {k}, what will the new standard deviation be?', num(k * sd),
             wrong(r, k * sd, [k * (sd + c), k * sd + c, sd, k * k * sd], [1, 2]),
             f'Adding the same number to every value does not change the standard deviation. Multiplying every value by {k} multiplies it by {k}: {k} × {sd} = {k*sd}.')
