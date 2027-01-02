#!/usr/bin/env python3
"""Makes rrb-je-cbt1-2026-analysis.html: what the six shifts of October 2026 asked. Only counts and types in our own words.

    python3 tools/rrb-je/analysis.py

The head, the menu and the foot come from railway-calendar-2027.html. The counts of the chapters are PATTERN in build.py.
The other numbers were counted by reading the 600 questions; the questions themselves are private and not in this repository.
"""
import json
import re
import time
from html import escape

import build as b

FILE = 'rrb-je-cbt1-2026-analysis.html'
TITLE = 'RRB JE CBT 1 of 2026: what was asked'
DESC = 'Topic weight, repeated question types and the toughest shift of the RRB JE CBT 1 of October 2026, with a plan for 70 marks.'
SHIFTS = ['27 Oct, shift 1', '27 Oct, shift 2', '27 Oct, shift 3', '28 Oct, shift 1', '28 Oct, shift 2', '28 Oct, shift 3']

# A type of question and the shifts (1 to 6) in which it came.
MATHS = [
    ('A sum divided into three parts, when a half of one, a fourth of the next and an eighth of the last are equal', '123456'),
    ('Share of the profit in a partnership', '123456'),
    ('Compound interest for one year, added every half-year', '12345'),
    ('One pipe fills and another empties the tank', '12456'),
    ('Two discounts one after the other', '13456'),
    ('Cost price and selling price are exchanged: find the loss', '1234'),
    ('Cost of production and selling price both go up: find the profit', '1234'),
    ('Simple interest: the amounts after two different times are known', '1234'),
    ('Average of a class from the averages of boys and girls', '1234'),
    ('Three equations with x, y and z', '3456'),
    ('Variance, standard deviation or mean deviation', '3456'),
    ('Population of a town after three yearly changes', '135'),
    ('Income and spending both rise: what happens to the savings', '135'),
    ('A part of a number plus a fixed number gives the number itself', '246'),
    ('Boat going with and against the stream', '345'),
    ('Equilateral triangle with the circle in it or around it', '236'),
    ('Monthly instalments of a loan', '15'),
    ('Simple interest between two dates', '56'),
]
REASONING = [
    'One letter, number or pair is related to another in a certain way: find the matching one',
    'Number series and letter series with a gap',
    'Vowels and consonants of a word are changed or put in order, then letters are counted',
    'Row of letters, numbers and symbols: count those with a certain neighbour (two questions)',
    'Family relation written in a code such as A + B, and one family question in plain words',
    'A walk with right and left turns: how far and in which direction',
    'People with different marks or heights: find the order',
    'Two statements: which one is enough for the answer',
    'Signs such as + and × stand for each other',
    'People in a circle, in a row, on floors or on days of the week',
]
SCIENCE = [
    ('Acids, bases, litmus, pH and neutralisation', '23456'),
    ('Warm air, winds, clouds and the heat of the Sun', '23456'),
    ('Reactivity of metals, refining and rusting', '12346'),
    ('Atomic mass, mass number, isotopes and isobars', '12346'),
    ('Force, mass and acceleration', '1236'),
    ('Work done by a force', '1245'),
    ('Symbols and formulas of elements and compounds', '2456'),
    ('Plant tissues: meristem, xylem and others', '1235'),
    ('Bending of light in air, water and glass', '1235'),
    ('Groups of living things: ferns, fungi, gymnosperms and others', '1456'),
    ('Pregnancy, childbirth and the monthly cycle', '1236'),
    ('Signs in the lens and mirror formula', '124'),
    ('Magnetic field and force of a current', '345'),
    ('Resistance of a wire, length and thickness', '256'),
    ('Graphs of motion', '156'),
    ('Nerves and the brain', '146'),
    ('Useful salts and bases: caustic soda, baking soda, bleaching powder, plaster of Paris', '145'),
    ('Substances that do not rot', '236'),
]
# long questions in maths, maths types found in no other shift, situation questions in science, words in the paper
HARD = [(3, 12, 7, 4682), (2, 15, 7, 4536), (0, 12, 8, 4701), (2, 12, 8, 4673), (4, 16, 9, 4760), (4, 18, 12, 4601)]
PLAN = [('General science', 27, 23, 4), ('Mathematics', 25, 22, 3), ('Reasoning', 23, 21, 2), ('General awareness', 11, 8, 3)]

CSS = '''
.tw.bars{border:0;border-radius:0}
.wt{border-collapse:collapse;width:100%;max-width:720px;margin:0 0 8px}
.wt caption{text-align:left;font-weight:750;font-size:calc(19px*var(--step));padding:16px 0 4px}.wt caption small{display:block;font-weight:400;color:var(--ink2);font-size:calc(15px*var(--step))}
.wt th{font-weight:500;text-align:left;padding:5px 12px 3px 0;width:46%;line-height:1.3}.wt td{padding:5px 0 3px}
.wt .b{display:flex;align-items:center;gap:8px;white-space:nowrap}.wt .b i{display:block;height:14px;background:var(--blue);border-radius:0 4px 4px 0;flex:none}
.wt .b b{font-weight:650;padding-top:3px}
.dots{border-collapse:collapse;width:100%}.dots th,.dots td{border-bottom:1px solid var(--line);padding:9px 4px 7px}
.dots tbody th{font-weight:500;text-align:left;padding-left:12px;padding-right:10px;line-height:1.3}
.dots thead th{background:var(--sunk);font-size:calc(14.5px*var(--step));font-weight:650;text-align:center;line-height:1.25}.dots thead th:first-child{text-align:left;padding-left:12px;vertical-align:bottom}
.dots td{width:38px;text-align:center}.dots td:nth-child(5),.dots thead tr:nth-child(2) th:nth-child(4){border-left:1px solid var(--line2)}.dots thead tr:first-child th:last-child{border-left:1px solid var(--line2)}
.dots tbody tr:last-child>*{border-bottom:0}
.dots i{display:inline-block;width:16px;height:16px;border-radius:50%;vertical-align:middle}.dots .y{background:var(--blue)}.dots .n{box-shadow:inset 0 0 0 1.5px var(--line2);width:8px;height:8px}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.tb.hard{min-width:0}.hard td{text-align:right;font-variant-numeric:tabular-nums}.hard thead th:not(:first-child){text-align:right}.hard .top{background:var(--haldi-s);font-weight:750}
@media(max-width:600px){.tb.hard th,.tb.hard td{padding:9px 7px}.tb.hard thead th{font-size:calc(14px*var(--step));line-height:1.25;vertical-align:bottom}.wt th{width:54%}.dots td{width:31px;padding-left:1px;padding-right:1px}.dots i.y{width:14px;height:14px}}
'''


def weight(sub, note):
    rows = ''
    for ch, l in sorted(b.PATTERN[sub].items(), key=lambda x: -sum(x[1])):
        lo, hi = min(l), max(l)
        rows += f'<tr><th scope="row">{escape(ch)}</th><td><span class="b"><i style="width:{sum(l) / 6 * 24:.0f}px"></i><b>{lo if lo == hi else f"{lo} to {hi}"}</b></span></td></tr>'
    return f'<table class="wt"><caption>{sub}: {b.SIZE[sub]} questions<small>{note}</small></caption><tbody>{rows}</tbody></table>'


def dots(head, l):
    top = ''.join(f'<th scope="col"><span class="sr">{d}, shift </span>{n}</th>' for d in ('27 October', '28 October') for n in (1, 2, 3))
    rows = ''.join('<tr><th scope="row">' + escape(t) + '</th>' + ''.join('<td><i class="y"></i><span class="sr">yes</span></td>' if str(i) in s else '<td><i class="n"></i><span class="sr">no</span></td>' for i in range(1, 7)) + '</tr>'
                   for t, s in l)
    return (f'<div class="tw"><table class="dots"><thead><tr><th scope="col" rowspan="2">{head}</th><th colspan="3" scope="colgroup">27 Oct</th><th colspan="3" scope="colgroup">28 Oct</th></tr><tr>{top}</tr></thead>'
            f'<tbody>{rows}</tbody></table></div>')


def hard():
    best = [max(r[i] for r in HARD) for i in range(4)]
    rows = ''.join(f'<tr><th scope="row">{n.replace(" Oct", "&nbsp;Oct")}</th>' + ''.join(f'<td{" class=top" if v == best[i] else ""}>{v:,}</td>' for i, v in enumerate(r)) + '</tr>' for n, r in zip(SHIFTS, HARD))
    return ('<div class="tw"><table class="tb hard"><thead><tr><th scope="col">Shift</th><th scope="col">Long maths</th><th scope="col">Maths types of this shift only</th>'
            f'<th scope="col">Science with a situation</th><th scope="col">Words to read</th></tr></thead><tbody>{rows}</tbody></table></div>')


def plan():
    size = b.SIZE
    rows, net = '', 0
    for s, a, r, w in PLAN:
        assert a == r + w
        net += r - w / 3
        rows += f'<tr><th scope="row">{s} ({size[s]})</th><td>{a}</td><td>{r}</td><td>{w}</td><td>{r - w / 3:.1f}</td></tr>'
    t = [sum(p[i] for p in PLAN) for i in (1, 2, 3)]
    assert net >= 69.99, net
    return ('<div class="tw"><table class="tb hard"><thead><tr><th scope="col">Section</th><th scope="col">Try</th><th scope="col">Right</th><th scope="col">Wrong</th><th scope="col">Marks</th></tr></thead>'
            f'<tbody>{rows}<tr><th scope="row">Together (100)</th><td>{t[0]}</td><td>{t[1]}</td><td>{t[2]}</td><td><b>{net:.0f}</b></td></tr></tbody></table></div>')


def test(i, text):
    return f'<a href="test.html?id={i}">{text}</a>'


def body():
    in_other = [30 - r[1] for r in HARD]
    five = lambda s: ', '.join(test(f'rrb-je-cbt1-{s}-{i}', str(i)) for i in range(1, 6))
    mocks = ', '.join(test(f'rrb-je-cbt1-expected-{i}', str(i)) for i in range(1, 7))
    return f'''<div class="page-head"><h1>{TITLE}</h1><p>600 questions of six shifts, sorted by topic and by type, and how to use this for the next exam.</p></div>
<div class="prose wide">
<h2>In short</h2>
<ul>
<li><b>Every shift had the same plan.</b> Mathematics 30, Reasoning 25, General awareness 15, General science 30. The number of questions from a topic hardly changes from shift to shift.</li>
<li><b>More than half of the maths came again.</b> {sum(in_other)} of the 180 maths questions were of a type that was also asked in another shift, with other numbers.</li>
<li><b>Science asks for the reason.</b> About {round(sum(r[2] for r in HARD), -1)} of the 180 science questions begin with a situation, such as a technician, a garden or a moving cart. What you need is the science of Class 9 and 10.</li>
<li><b>Four of the 15 awareness questions are current affairs.</b> They were about events from 3 to 11 months before the exam.</li>
<li><b>28 October, shift 3 was the toughest</b> by our count, and 28 October, shift 2 was close behind. The difference between the shifts is small.</li>
</ul>
<h2>Questions from each topic</h2>
<p>The number says how many questions of the topic came in one paper.</p>
{weight(b.S, 'Atoms and light give the most.')}
{weight(b.M, 'Percentage, profit, interest, ratio, average, work and speed together are more than half.')}
{weight(b.R, 'There was no syllogism, no Venn diagram and no picture question in the six shifts.')}
{weight(b.G, 'Current affairs and geography together are nearly half of the section.')}
<h2>Types that came again and again</h2>
<p>A filled dot means that the type came in this shift.</p>
{dots('Mathematics', MATHS)}
{dots('Ideas in science', SCIENCE)}
<h3>Reasoning: almost the same paper every time</h3>
<p>These ten types came in nearly all the shifts. Learn one sure method for each.</p>
<ul>{''.join(f'<li>{escape(t)}</li>' for t in REASONING)}</ul>
<h3>General awareness: where the questions come from</h3>
<ul>
<li><b>Geography:</b> the parts of the northern plains and their soils, mountain ranges and peaks, rivers, coal, oil and steel plants.</li>
<li><b>History:</b> the European trading companies, the reform societies of the 19th century, the movements led by Mahatma Gandhi.</li>
<li><b>Polity:</b> panchayats, important Articles and amendments, disaster management.</li>
<li><b>Economy:</b> the reforms of 1991, the tools of the Reserve Bank, village programmes from 1980 until today.</li>
<li><b>Current affairs:</b> science and technology, sports with Khelo India, defence, meetings and visits, new places and events in the news.</li>
</ul>
<h2>The toughest shift</h2>
<p>There is no official list of hard and easy shifts. We measured four things in each paper. The highest number of a column is marked.</p>
{hard()}
<p>A long maths question is, by our judgment, one that needs more than about two minutes with a pen. Examples are a race in which one runner stops on the way, the variance of two groups together, or an equation hidden in a long story.</p>
<p>Coaching websites asked candidates after the exam. They called 27 October, shift 1 moderate to difficult, with 72 to 83 good attempts, and shift 2 easy to moderate, with 76 to 86. We found no figures of this kind for 28 October that we could check.</p>
<h3>How to be ready for such a paper</h3>
<ol>
<li><b>Leave the long ones for the end.</b> Even the toughest shift had only four. Read a maths question once; if you do not see the first step in 15 seconds, mark it and go on.</li>
<li><b>Take the sure marks first.</b> Every paper had 11 to 14 short maths questions of one or two steps, such as one discount, the HCF or the area of a square.</li>
<li><b>In science, take the story away.</b> Ask: which law or part of the body is this about? Then answer that question only.</li>
<li><b>Practise new types too.</b> Statistics with variance, three equations, regular hexagons and loan instalments are new for many students, and each of them came in two to four shifts.</li>
</ol>
<h2>A plan for 70 marks</h2>
<p>A right answer gives 1 mark and a wrong one takes away 1/3. One way to reach 70:</p>
{plan()}
<p>Time for 90 minutes: awareness 7, science 20, reasoning 25, maths 33, and 5 to look at the marked questions again.</p>
<h3>Practise it here</h3>
<ol>
<li><b>Weeks 1 to 5: one set a week from each section.</b> Science {five('science')}. Maths {five('maths')}. Reasoning {five('reasoning')}. Awareness {five('awareness')}.</li>
<li><b>In the same weeks: two current affairs tests a week.</b> The <a href="section.html?s=mechanical&amp;g=current-affairs">current affairs folder</a> has ten topics.</li>
<li><b>Weeks 6 to 11: one full mock a week.</b> Mock {mocks}. Sit for the full 90 minutes.</li>
<li><b>After every test:</b> read the explanation of each wrong answer and do the wrong ones again in <a href="practice.html">Practice</a>. The <a href="formulas.html?cards=1">formula cards</a> help with maths and physics.</li>
</ol>
<p>The questions in these tests are new. They follow the topics, the types and the length of the 2026 papers.</p>
<h2>What this is based on</h2>
<p class="note">We read a collection of the answer keys of the six shifts of 27 and 28 October 2026 (CEN 04/2026), question by question. The collection is not from an official railway website. Another sitting on 2 November 2026, for candidates of some centres in Andhra Pradesh, is not included. The topics, the types and the long questions are our own sorting, so another person may count a few differently. This is not an official statement, and the next exam can be different. For planned dates see the <a href="railway-calendar-2027.html">recruitment calendar 2027</a>.</p>
<ul>
<li><a href="https://guidely.in/exams/railway/rrb-je-exam-analysis" target="_blank" rel="noopener">Guidely: good attempts of 27 October</a></li>
<li><a href="https://www.adda247.com/engineering-jobs/rrb-je-shift-2-exam-analysis-2026/" target="_blank" rel="noopener">Adda247: 27 October, shift 2</a></li>
<li><a href="https://testbook.com/news/rrb-je-exam-postponed-2026/" target="_blank" rel="noopener">Testbook: the sitting of 2 November</a></li>
</ul>
</div>
'''


def main():
    for t, s in MATHS + SCIENCE:
        assert s == ''.join(sorted(set(s))) and len(s) >= 2, t
    page = (b.ROOT / 'railway-calendar-2027.html').read_text('utf-8')
    old_t = re.search(r'<title>(.*?) \| Study Chakra</title>', page)[1]
    old_d = re.search(r'<meta name="description" content="(.*?)">', page)[1]
    page = page.replace(old_d, escape(DESC)).replace(old_t + ' | Study Chakra', escape(TITLE) + ' | Study Chakra')
    a, z = page.index('<main id="main"'), page.index('</main>')
    a = page.index('>', a) + 1
    page = (page[:a] + '\n' + body() + page[z:]).replace('</head>', f'<style>{CSS}</style>\n</head>', 1)
    (b.ROOT / FILE).write_text(page, 'utf-8')

    cat_file = b.ROOT / 'content/catalog.json'
    cat = json.loads(cat_file.read_text('utf-8'))
    was = next((m for m in cat['materials'] if m['id'] == FILE[:-5]), None)
    top = max(x.get('seq', 0) for x in cat['tests'] + cat['materials'] if x.get('seq', 0) < 1e9)
    new = dict(id=FILE[:-5], title=TITLE, url=FILE, added=was['added'] if was else time.strftime('%Y-%m-%d'), origin='original', sample=False, lang='English', section='mechanical', group='rrb-je-cbt1',
               topic='Analysis of the 2026 papers', kind='Exam analysis', desc='Topic weight, repeated types, the toughest shift and a plan for 70 marks', seq=was['seq'] if was else top + 1)
    if was != new:
        cat['materials'] = [m for m in cat['materials'] if m is not was] + [new]
        cat['version'] = b.base36(int(time.time() * 1000))
        cat_file.write_text(b.pack(cat), 'utf-8')
    site = b.ROOT / 'sitemap.xml'
    lines = site.read_text('utf-8').split('\n')
    line = f'<url><loc>https://studychakra.github.io/{FILE}</loc></url>'
    if line not in lines:
        lines.insert(next(i for i, l in enumerate(lines) if 'railway-calendar-2027.html' in l) + 1, line)
        site.write_text('\n'.join(lines), 'utf-8')
    print(FILE, len(page), 'bytes; maths types seen in another shift:', [30 - r[1] for r in HARD])


if __name__ == '__main__':
    main()
