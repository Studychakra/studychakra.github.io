"""Makes the topic-wise tests of an engineering subject: one test for each topic, all in a folder of its own.

    python3 tools/topics/build.py            writes the tests, the catalog entries and the sitemap
    python3 tools/topics/build.py --check    only checks

Questions are in thermo-*.txt, fluid-*.txt and so on: '## topic', 'Q. ', '* right', '- wrong' (3), '> explanation'. The explanation is long: several
lines with '> ', one for each point or step, for example '> **Step 1:** F = m × a'. A question with numbers has a last line
'= ...': the calculation in Python, which must be true. near(a, b) allows 1%. Names it may use: see CALC. After a build: node tools/rrb-je/check.mjs
Another subject: add its files and a line in SUBJECTS. To add questions later, put them in a file with a new name that comes
after 'first' (thermo-5.txt): each of these files is mixed on its own, so the numbers of the older questions stay.
"""
import json
import math
import random
import sys
import time
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / 'rrb-je'))
import build as rrb  # noqa: E402

SUBJECTS = [dict(
    files='thermo-*.txt', first='thermo-4.txt', section='mechanical', group='thermo-topics', name='Thermodynamics: topic-wise questions', after='thermo', title='Thermodynamics {}: {}', id='thermo-topic-',
    topics=[     # name of the topic, end of the id, short title, what the test is about
        ('Basics: system, pressure, volume and temperature', 'basics', 'system, pressure, volume and temperature', 'kinds of systems, properties, the zeroth law, temperature scales, gauge and absolute pressure, and the gas laws'),
        ('Isochoric, isobaric, isothermal and adiabatic processes', 'processes', 'isochoric, isobaric, isothermal and adiabatic processes', 'constant volume, pressure, temperature, enthalpy and entropy, the polytropic law, and the work and heat of each process'),
        ('Heat, work and internal energy', 'first-law', 'heat, work and internal energy', 'kinds of work, signs, the first law, cycles and internal energy'),
        ('Enthalpy, specific heats and throttling', 'enthalpy', 'enthalpy, specific heats and throttling', 'enthalpy, the two specific heats, latent heat, isenthalpic processes and the Joule–Thomson effect'),
        ('Nozzles, turbines and compressors (steady flow)', 'steady-flow', 'nozzles, turbines and compressors', 'the steady flow energy equation, nozzles, turbines, compressors, pumps and heat exchangers'),
        ('Second law and Carnot cycle', 'second-law', 'second law and Carnot cycle', 'heat engines, refrigerators and heat pumps, the Carnot cycle and its limits'),
        ('Entropy', 'entropy', 'entropy', 'entropy generation, the increase of entropy, change of phase, T–s diagrams and entropy changes of gases and solids'),
        ('Available energy and thermodynamic relations', 'exergy', 'available energy and thermodynamic relations', 'exergy, irreversibility, Gibbs and Helmholtz functions, Maxwell relations and the Clapeyron equation'),
        ('Steam and pure substances', 'steam', 'steam and pure substances', 'phase rule, triple and critical point, dryness fraction, steam tables and the Mollier diagram'),
        ('Ideal gases, real gases and mixtures', 'gases', 'ideal gases, real gases and mixtures', 'compressibility factor, van der Waals equation, partial pressures and mixtures'),
        ('Gas power cycles: Otto, Diesel, Dual and Brayton', 'gas-cycles', 'Otto, Diesel, Dual and Brayton cycles', 'efficiency, compression and cut-off ratio, mean effective pressure, regeneration and intercooling'),
        ('Steam power cycles: Rankine, reheat and regeneration', 'steam-cycles', 'Rankine cycle, reheat and regeneration', 'efficiency, steam and heat rate, condenser, feed water heating and combined plants'),
    ]), dict(
    files='fluid-*.txt', first='fluid-3.txt', section='mechanical', group='fluid-topics', name='Fluid Mechanics: topic-wise questions', after='fluid', title='Fluid Mechanics {}: {}', id='fluid-topic-',
    topics=[
        ('Fluid properties', 'properties', 'fluid properties', 'density, viscosity, kinds of fluids, surface tension, capillarity, bulk modulus and vapour pressure'),
        ('Pressure and manometers', 'pressure', 'pressure and manometers', "Pascal's law, pressure at a depth, gauges, manometers and liquids in moving vessels"),
        ('Forces on surfaces, buoyancy and floating', 'buoyancy', 'forces on surfaces, buoyancy and floating', 'total force, centre of pressure, upthrust, metacentre and stability'),
        ('Fluid kinematics', 'kinematics', 'fluid kinematics', 'kinds of flow, streamlines, continuity, acceleration, velocity potential, stream function and vortex flow'),
        ("Bernoulli's equation and flow measurement", 'bernoulli', "Bernoulli's equation and flow measurement", 'heads, venturimeter, orifice, Pitot tube, momentum and force of jets'),
        ('Flow through pipes', 'pipes', 'flow through pipes', 'friction, minor losses, pipes in series and parallel, siphon, water hammer and power'),
        ('Laminar flow, turbulent flow and boundary layer', 'boundary-layer', 'laminar flow, turbulent flow and boundary layer', 'Reynolds number, velocity profiles, friction factor, boundary layer, separation, drag and lift'),
        ('Notches, weirs and open channels', 'channels', 'notches, weirs and open channels', 'discharge of notches, Froude number, critical depth, hydraulic jump and the most economical section'),
        ('Dimensional analysis and model laws', 'dimensions', 'dimensional analysis and model laws', "dimensions, Buckingham's theorem, dimensionless numbers, similarity and models"),
        ('Hydraulic turbines', 'turbines', 'hydraulic turbines', 'Pelton, Francis and Kaplan turbines, draft tube, efficiencies, specific speed and governing'),
        ('Pumps', 'pumps', 'centrifugal and reciprocating pumps', 'priming, cavitation, head, power, similar pumps, slip, air vessels and other hydraulic machines'),
    ]), dict(
    files='som-*.txt', first='som-3.txt', section='mechanical', group='som-topics', name='Strength of Materials: topic-wise questions', after='som', title='Strength of Materials {}: {}', id='som-topic-',
    topics=[
        ('Simple stress and strain', 'stress-strain', 'simple stress and strain', "Hooke's law, elongation of bars, tapering bars, own weight, shear and factor of safety"),
        ('Elastic constants and volumetric strain', 'elastic-constants', 'elastic constants and volumetric strain', "Poisson's ratio, E, G and K, their relations, and change of volume"),
        ('Temperature stress, compound bars and strain energy', 'thermal-energy', 'temperature stress, compound bars and strain energy', 'heated bars, composite bars, resilience, sudden loads and impact'),
        ('Mechanical properties and testing of materials', 'testing', 'mechanical properties and testing', 'stress–strain diagram, ductility, hardness, creep, fatigue and the usual tests'),
        ('Shear force and bending moment', 'sfd-bmd', 'shear force and bending moment', 'reactions, diagrams, cantilevers, simply supported and fixed beams, and contraflexure'),
        ('Bending stress and shear stress in beams', 'bending', 'bending stress and shear stress in beams', 'bending equation, section modulus, second moment of area and shear stress in sections'),
        ('Deflection of beams', 'deflection', 'deflection of beams', 'slope and deflection formulas, moment area method, stiffness and propped beams'),
        ("Principal stresses, Mohr's circle and theories of failure", 'principal', "principal stresses, Mohr's circle and theories of failure", "stresses on inclined planes, Mohr's circle, combined bending and torsion, and theories of failure"),
        ('Torsion of shafts and springs', 'torsion', 'torsion of shafts and springs', 'torsion equation, power, hollow shafts, helical and leaf springs'),
        ('Columns and struts', 'columns', 'columns and struts', "Euler's and Rankine's formulas, effective length, slenderness ratio and eccentric loads"),
        ('Thin and thick cylinders', 'cylinders', 'thin and thick cylinders', "hoop and longitudinal stress, spheres, strains, Lame's equations and compound cylinders"),
    ]), dict(
    files='heat-*.txt', first='heat-2.txt', section='mechanical', group='heat-topics', name='Heat Transfer: topic-wise questions', after='heat', title='Heat Transfer {}: {}', id='heat-topic-',
    topics=[
        ('Modes of heat transfer and thermal conductivity', 'modes', 'modes and thermal conductivity', "conduction, convection, radiation, Fourier's and Newton's laws, and conductivity of materials"),
        ('Conduction through walls, pipes and spheres', 'conduction', 'conduction through walls, pipes and spheres', 'thermal resistance, composite walls, critical radius, heat generation and overall coefficient'),
        ('Fins and unsteady conduction', 'fins', 'fins and unsteady conduction', 'fin efficiency and effectiveness, lumped capacity method, Biot and Fourier numbers'),
        ('Convection', 'convection', 'convection', 'dimensionless numbers, boundary layer, forced and free convection, and flow in tubes'),
        ('Boiling and condensation', 'boiling', 'boiling and condensation', 'boiling curve, burnout point, filmwise and dropwise condensation'),
        ('Laws of radiation and surface properties', 'radiation', 'laws of radiation', "black, grey and real bodies, laws of Stefan–Boltzmann, Wien, Planck and Kirchhoff"),
        ('Radiation exchange and shape factors', 'shape-factor', 'radiation exchange and shape factors', 'shape factors, parallel plates, enclosures and radiation shields'),
        ('Heat exchangers', 'exchangers', 'heat exchangers', 'types, LMTD, effectiveness, NTU and fouling'),
    ]), dict(
    files='tom-*.txt', first='tom-3.txt', section='mechanical', group='tom-topics', name='Theory of Machines: topic-wise questions', after='tom', title='Theory of Machines {}: {}', id='tom-topic-',
    topics=[
        ('Mechanisms and inversions', 'mechanisms', 'mechanisms and inversions', 'links, pairs, degrees of freedom, Grashof\'s law, the four-bar chain, slider crank inversions, quick return and special mechanisms'),
        ('Velocity and acceleration of mechanisms', 'velocity', 'velocity and acceleration', 'instantaneous centres, relative velocity, Coriolis acceleration, motion of the piston and Klein\'s construction'),
        ('Friction, clutches and brakes', 'friction', 'friction, clutches and brakes', 'laws of friction, screw threads, plate, cone and centrifugal clutches, band and block brakes, and dynamometers'),
        ('Belt, rope and chain drives', 'belts', 'belt, rope and chain drives', 'speed ratio, slip and creep, belt tensions, power, centrifugal tension, V-belts, ropes and chains'),
        ('Gears', 'gears', 'gears', 'kinds of gears, module, pitch and tooth parts, law of gearing, involute teeth, contact ratio, interference, helical and worm gears'),
        ('Gear trains', 'gear-trains', 'gear trains', 'simple, compound, reverted and epicyclic trains, the differential, and torques in gear trains'),
        ('Cams and followers', 'cams', 'cams and followers', 'base and prime circle, pressure angle, kinds of followers, follower motions, undercutting and jump'),
        ('Flywheel and turning moment', 'flywheel', 'flywheel and turning moment', 'fluctuation of speed and energy, turning moment diagram, size of a flywheel and punching machines'),
        ('Governors', 'governors', 'governors', 'Watt, Porter, Proell and Hartnell governors, height, sensitiveness, stability, hunting, effort and power'),
        ('Balancing and gyroscopic couple', 'balancing', 'balancing and gyroscopic couple', 'balancing of rotating and reciprocating masses, locomotives, in-line engines, and gyroscopic effects on ships, aeroplanes and vehicles'),
        ('Vibrations and whirling', 'vibrations', 'vibrations and whirling', 'natural frequency, damping, resonance, vibration isolation, whirling speed and torsional vibration'),
    ]), dict(
    files='md-*.txt', first='md-2.txt', section='mechanical', group='md-topics', name='Machine Design: topic-wise questions', after='design', title='Machine Design {}: {}', id='md-topic-',
    topics=[
        ('Design basics, materials and factor of safety', 'basics', 'design basics, materials and factor of safety', 'factor of safety, materials and their names, fits and tolerances, preferred numbers and theories of failure'),
        ('Stress concentration and fatigue', 'fatigue', 'stress concentration and fatigue', 'stress concentration factor, notch sensitivity, endurance limit, Soderberg, Goodman and Gerber, and Miner\'s rule'),
        ('Riveted joints', 'rivets', 'riveted joints', 'kinds of joints, pitch and margin, tearing, shearing and crushing strength, efficiency, boiler joints and eccentric loads'),
        ('Welded joints', 'welds', 'welded joints', 'fillet and butt welds, throat, strength, eccentric loads, weld symbols and defects'),
        ('Bolts and power screws', 'bolts', 'bolts and power screws', 'thread forms, strength classes, initial tension, gaskets, locking, and efficiency of power screws'),
        ('Shafts, keys, couplings and cotter joints', 'shafts', 'shafts, keys, couplings and cotter joints', 'torque and equivalent moments, kinds of keys, rigid and flexible couplings, cotter and knuckle joints'),
        ('Journal bearings and lubrication', 'journal-bearings', 'journal bearings and lubrication', 'bearing pressure, film lubrication, Stribeck curve, Sommerfeld number, oils and bearing materials'),
        ('Rolling bearings', 'rolling-bearings', 'rolling bearings', 'kinds of ball and roller bearings, bearing numbers, load rating, life, equivalent load and mounting'),
        ('Gear design and springs', 'gears-springs', 'gear design and springs', 'Lewis equation, tooth forces and failures, helical springs, spring index, Wahl factor and leaf springs'),
    ]), dict(
    files='prod-*.txt', first='prod-19.txt', section='mechanical', group='prod-topics', name='Production Engineering: topic-wise questions', after='manufacturing', title='Production {}: {}', id='prod-topic-',
    topics=[     # material science first, then manufacturing. One file for each topic: prod-01.txt is topic 1
        ('Crystal structure and defects', 'crystals', 'crystal structure and defects', 'unit cells, packing, Miller indices, dislocations, grains and recrystallisation'),
        ('Mechanical properties, strengthening and failure', 'properties', 'properties, strengthening and failure of metals', 'strength, ductility, hardness tests, creep, fatigue, fracture and ways of strengthening'),
        ('Phase diagrams and the iron–carbon diagram', 'iron-carbon', 'phase diagrams and the iron–carbon diagram', 'phase rule, lever rule, eutectic and eutectoid, ferrite, austenite, cementite and pearlite'),
        ('Heat treatment of steel', 'heat-treatment', 'heat treatment of steel', 'TTT diagram, annealing, normalising, hardening, tempering, case hardening and hardenability'),
        ('Steels and cast irons', 'steels', 'steels and cast irons', 'alloying elements, tool and stainless steels, designations, and the kinds of cast iron'),
        ('Non-ferrous metals, polymers, ceramics and composites', 'non-ferrous', 'non-ferrous metals, polymers, ceramics and composites', 'copper, aluminium and bearing alloys, plastics, ceramics, composites and corrosion'),
        ('Casting: patterns, sand and moulds', 'moulding', 'casting: patterns, sand and moulds', 'pattern materials and allowances, moulding sand, its tests, cores and moulding methods'),
        ('Casting: gating, solidification and special methods', 'casting', 'casting: gating, solidification and special methods', "gating ratio, risers, Chvorinov's rule, die, investment and centrifugal casting, furnaces and defects"),
        ('Gas and arc welding', 'welding', 'gas and arc welding', 'flames, polarity, electrodes, heat input, MIG, TIG and submerged arc welding'),
        ('Resistance and other welding, brazing and weld defects', 'joining', 'resistance and other welding, brazing and defects', 'spot and seam welding, thermit, friction, laser and electron beam welding, soldering, brazing and inspection'),
        ('Rolling, forging, extrusion and drawing', 'forming', 'rolling, forging, extrusion and drawing', 'hot and cold working, draft, bite, forces, defects and products of the bulk forming processes'),
        ('Sheet metal work', 'sheet-metal', 'sheet metal work', 'clearance, punching and blanking force, shear, bending, spring back, deep drawing and dies'),
        ('Metal cutting: tool angles, chips and forces', 'cutting', 'metal cutting: tool angles, chips and forces', "tool signature, orthogonal cutting, shear angle, chip thickness ratio, Merchant's circle and power"),
        ('Tool life, tool materials and cutting fluids', 'tool-life', 'tool life, tool materials and cutting fluids', "Taylor's equation, wear, machinability, economics, carbide, ceramic, CBN and diamond tools"),
        ('Lathe, drilling, shaping and milling', 'machine-tools', 'lathe, drilling, shaping and milling', 'operations, work holding, taper turning, thread cutting, machining time, indexing and milling methods'),
        ('Grinding, finishing, gear cutting, jigs and fixtures', 'grinding', 'grinding, finishing, gear cutting, jigs and fixtures', 'wheel marking, honing, lapping, hobbing, shaping of gears, 3-2-1 location and clamping'),
        ('Non-traditional machining and powder metallurgy', 'non-traditional', 'non-traditional machining and powder metallurgy', 'EDM, ECM, USM, AJM, LBM, EBM, their uses and limits, and parts made from metal powder'),
        ('Limits, fits and gauges', 'limits-fits', 'limits, fits and gauges', 'tolerance, deviation, hole and shaft basis, clearance and interference, IT grades and plug gauges'),
        ('Measuring instruments and surface finish', 'metrology', 'measuring instruments and surface finish', 'vernier, micrometer, comparators, sine bar, slip gauges, thread and gear measurement, and roughness'),
    ]), dict(
    files='cad-*.txt', first='cad-09.txt', section='mechanical', group='cad-topics', name='CAD, CAM, CIM and CNC: topic-wise questions', after='prod-topics', title='CAD/CAM {}: {}', id='cad-topic-',
    topics=[
        ('CAD and computer graphics', 'graphics', 'CAD and computer graphics', 'the design process, hardware and software of CAD, raster display, line and circle algorithms and data exchange'),
        ('Transformations and geometric modelling', 'modelling', 'transformations and geometric modelling', 'translation, rotation, scaling, homogeneous coordinates, curves, wireframe, surface and solid models'),
        ('NC, CNC and DNC machines', 'cnc', 'NC, CNC and DNC machines', 'parts of the machines, axes, open and closed loop, point-to-point and contouring control, and interpolation'),
        ('CNC part programming', 'programming', 'CNC part programming', 'G and M codes, absolute and incremental positions, feeds and speeds, arcs, cutter compensation, canned cycles and APT'),
        ('Drives, feedback and tooling of CNC machines', 'drives', 'drives, feedback and tooling of CNC machines', 'stepper and servo motors, ball screws, basic length unit, encoders, tool changers and adaptive control'),
        ('CAM, process planning and group technology', 'capp', 'CAM, process planning and group technology', 'variant and generative CAPP, part families, coding systems and manufacturing cells'),
        ('FMS and CIM', 'fms-cim', 'FMS and CIM', 'parts and layouts of flexible systems, automation, MRP, networks and computer integrated manufacturing'),
        ('Industrial robots and automated handling', 'robots', 'industrial robots and automated handling', 'joints, configurations, degrees of freedom, grippers, sensors, programming, AGV and AS/RS'),
        ('3D printing and Industry 4.0', '3d-printing', '3D printing and Industry 4.0', 'SLA, SLS, FDM, LOM and other processes, STL files, slicing, reverse engineering, IoT and digital twins'),
    ]), dict(
    files='ie-*.txt', first='ie-12.txt', section='mechanical', group='ie-topics', name='Industrial Engineering: topic-wise questions', after='industrial', title='Industrial Engineering {}: {}', id='ie-topic-',
    topics=[
        ('Plant location, layout and material handling', 'layout', 'plant location, layout and material handling', 'types of production, factors of location, kinds of layout, flow and handling equipment'),
        ('Work study and method study', 'method-study', 'work study and method study', 'steps, charts and their symbols, therbligs, motion economy, SIMO chart and productivity'),
        ('Work measurement and wage incentives', 'time-study', 'work measurement and wage incentives', 'time study, rating, allowances, standard time, work sampling, PMTS, and incentive plans'),
        ('Inventory control', 'inventory', 'inventory control', 'economic order quantity, production lots, reorder level, safety stock, ABC and other analyses'),
        ('PERT and CPM', 'pert-cpm', 'PERT and CPM', 'networks, critical path, floats, expected time, variance, probability and crashing'),
        ('Linear programming', 'linear-programming', 'linear programming', 'formulation, graphical method, simplex method, special cases and duality'),
        ('Transportation, assignment and sequencing', 'transportation', 'transportation, assignment and sequencing', "first solutions, optimality test, degeneracy, Hungarian method and Johnson's rule"),
        ('Queuing theory', 'queuing', 'queuing theory', 'arrivals and service, Kendall notation, the M/M/1 model, lengths of queues, waiting times and costs'),
        ('Forecasting, production planning and line balancing', 'planning', 'forecasting, production planning and line balancing', 'moving average, exponential smoothing, routing, loading, MRP, Gantt chart, cycle time and balance delay'),
        ('Quality control and reliability', 'quality', 'quality control and reliability', 'control charts, sampling plans, process capability, TQM, six sigma, kaizen, and reliability of systems'),
        ('Break-even analysis, cost and depreciation', 'cost', 'break-even analysis, cost and depreciation', 'fixed and variable cost, margin of safety, elements of cost, depreciation, interest and replacement'),
        ('Management, maintenance and safety', 'management', 'management, maintenance and safety', 'functions and forms of organisation, motivation, maintenance, lean manufacturing, safety and labour laws'),
    ])]


def near(a, b, off=.01):
    return abs(a - b) <= off * max(abs(b), 1e-9)


CALC = dict(near=near, ln=math.log, sqrt=math.sqrt, pi=math.pi, abs=abs, log10=math.log10, exp=math.exp, sin=math.sin, cos=math.cos, tan=math.tan, rad=math.radians, max=max, min=min, sum=sum, round=round, __builtins__={})


def read(f):
    """The questions of one file, and how many calculations were done."""
    out, topic, q = [], '', None
    for n, line in enumerate(f.read_text('utf-8').split('\n'), 1):
        at, text = f'{f.name}:{n}', line[2:].strip()
        if line.startswith('## '):
            topic = line[3:].strip()
        elif line.startswith('Q. '):
            q = dict(k=at, c=topic, q=line[3:].strip(), r=[], w=[], x=[], sum=False)
            out.append(q)
        elif line[:2] in ('* ', '- ', '> '):
            q[{'*': 'r', '-': 'w', '>': 'x'}[line[0]]].append(text)
        elif line.startswith('= '):
            assert eval(text, CALC) is True, f'{at}: the calculation is wrong: {text}'
            q['sum'] = True
        else:
            assert not line.strip(), f'{at}: a line in the wrong place'
    for q in out:
        assert len(q['r']) == 1 and len(q['w']) == 3 and q['x'], f"{q['k']}: needs one right option, three wrong ones and an explanation"
        q['r'], q['x'] = q['r'][0], '\n'.join(q['x'])
    return out


def collect():
    out = {}
    for s in SUBJECTS:
        files = [(f.name, read(f)) for f in sorted(HERE.glob(s['files']))]
        lost = {q['c'] for _, l in files for q in l} - {t[0] for t in s['topics']}
        assert not lost, f'unknown topics: {lost}'
        for no, (topic, end, short, about) in enumerate(s['topics'], 1):
            l = []
            first = [q for name, part in files if name <= s['first'] for q in part if q['c'] == topic]      # the first files were made together
            for name, part in [('', first)] + [(f' {name}', [q for q in part if q['c'] == topic]) for name, part in files if name > s['first']]:
                rng = random.Random(f'order {s["id"]}{end}{name}')
                rng.shuffle(part)
                l += [dict(q=q['q'], o=o, a=a, x=q['x'], t=topic, k=q['k'], sum=q['sum']) for q, (o, a) in zip(part, rrb.place(part, rng) if part else [])]
            sums = sum(q['sum'] for q in l)
            out[s['id'] + end] = s, dict(
                lang='English', marks=1, secs=45, daily=True, sample=False, origin='original', originNote='written by this website for topic-wise practice. Every calculation was checked by a program.',
                section=s['section'], type='chapter', neg=.25, negText='0.25', id=s['id'] + end, title=s['title'].format(no, short), group=s['group'], topic=topic,
                desc=f'{len(l)} short questions, {sums} of them with a small calculation: {about}.', count=len(l), file=f"content/tests/{s['id']}{end}.json"), l
    return out


def save(tests):
    cat_file, changed, today = rrb.ROOT / 'content/catalog.json', 0, time.strftime('%Y-%m-%d')
    cat = json.loads(cat_file.read_text('utf-8'))
    before = rrb.pack(cat)
    for name, (_, t, l) in tests.items():
        f = rrb.ROOT / t['file']
        text = rrb.pack({'questions': [dict(id=f'q{i}', q=q['q'], o=q['o'], a=q['a'], x=q['x'], t=q['t']) for i, q in enumerate(l, 1)]})
        if not f.exists() or f.read_text('utf-8') != text:
            f.write_text(text, 'utf-8')
            changed += 1
    for s in SUBJECTS:
        groups = next(x for x in cat['sections'] if x['id'] == s['section'])
        others = [g for g in groups['groups'] if g['id'] != s['group']]
        at = next(i for i, g in enumerate(others) if g['id'] == s['after']) + 1
        groups['groups'] = others[:at] + [dict(id=s['group'], name=s['name'], topics=[t[0] for t in s['topics']])] + others[at:]
    old = {t['id']: t for t in cat['tests']}
    top = max(t.get('seq', 0) for t in cat['tests'] + cat['materials'] if t['id'] not in tests and t.get('seq', 0) < 1e9)
    for i, (name, (_, t, l)) in enumerate(tests.items()):
        was = old.get(name, {})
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


def main(args):
    tests = collect()
    lists = {n: l for n, (_, _, l) in tests.items()}
    bad, close = rrb.check(lists, [])
    rrb.report(lists)
    for c in sorted((c for c in close if c[1] not in tests), key=lambda c: -c[0]):
        print('CLOSE', *c, sep=' | ')
    for b in bad:
        print('BAD', b)
    print(f"{len(tests)} tests, {sum(map(len, lists.values()))} questions, {sum(q['sum'] for l in lists.values() for q in l)} calculations right, {len(bad)} problems")
    if bad:
        raise SystemExit(1)
    if '--check' not in args:
        save(tests)


if __name__ == '__main__':
    main(sys.argv[1:])
