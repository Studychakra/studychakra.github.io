// The practice tools of the English course: tense machine, "My sentence", revision and the certificate of a level.
import { $, $$, url, icon, esc, store, shuffle, share, toast, fmtDate } from './core.js';
import { canSay, canHear, chime } from './english-say.js';
import { hearOn } from './english-mic.js';
import * as C from './english-core.js';
import { me } from './account.js';
import { e, lang, T, mean, ic, mark, star, save, tier, ROOF, frame, page, go, left, progress, live, round, confetti, voiceBox } from './english-ui.js';

const li = C.LANGS[lang], any = n => Math.floor(Math.random() * n);

// The end of a round of questions
function over(title, right, total, again, label) {
  const ok = right / total >= C.PASS / 100; progress(1); if (right === total) confetti(); chime(ok ? 'win' : 'right');
  $('#st').innerHTML = `<section class="en-end"><div class="en-big">${star(ok)}</div><h2 tabindex="-1">${title}</h2><p>${T.score(right, total)}</p></section>`;
  left(`<a class="btn line sm" href="english.html">${T.course}</a>`); go(label, again); $('#st h2').focus({ preventScroll: true }); live($('#st .en-end').textContent);
}

// ---------- tense machine ----------
export async function tense(app) {
  const M = await import('./english-tense.js'), s = { i: 3, v: 0, t: 1, a: 0, k: '+' }, PART = { s: 0, h: 1, n: 2, v: 3, o: 4 }, EN = ['Past', 'Present', 'Future'], KIND = ['Simple', 'Continuous', 'Perfect', 'Perfect continuous'];
  document.title = 'Tense machine | English from zero | Study Chakra'; page({ title: T.tense, lead: T.tmLead, tone: 'leaf' });
  const radio = (name, list, on) => list.map(([v, t], i) => `<label><input type="radio" name="${name}" value="${v}"${i === on ? ' checked' : ''}><span>${t}</span></label>`).join('');
  $('#st').innerHTML = `<div class="en-tm"><section class="en-out" id="out" aria-live="polite"></section>
<div class="en-set"><div class="en-grid" role="group" aria-label="${T.when}"><span></span>${M.TIMES.map((t, i) => `<b>${T.times[i]}<small lang="en">${EN[i]}</small></b>`).join('')}${M.ASPECTS.map((_, a) => `<b>${T.kinds[a]}<small lang="en">${KIND[a]}</small></b>${M.TIMES.map((_, t) => `<button type="button" data-t="${t}" data-a="${a}" lang="en"></button>`).join('')}`).join('')}</div>
<fieldset class="seg"><legend>${T.who}</legend>${radio('i', M.SUBJECTS.map((x, i) => [i, `<b lang="en">${x[0]}</b>`]), s.i)}</fieldset>
<fieldset class="seg"><legend>${T.act}</legend>${radio('v', M.VERBS.map((x, i) => [i, `<b lang="en">${x.v[0]}</b>`]), s.v)}</fieldset>
<fieldset class="seg"><legend>${T.sign}</legend>${radio('k', [['+', T.signs[0]], ['-', T.signs[1]], ['?', T.signs[2]]], 0)}</fieldset></div></div>
<a class="en-callcard en-game" href="#play" id="play"><span class="en-ring">${ic('play')}</span><span><b>${T.tmPlay}</b><small>${T.tmPlayP}</small></span></a>`;
  const draw = () => {
    const x = M.make(s.i, s.v, M.TIMES[s.t], s.a, s.k), ask = s.k === '?';
    $('#out').innerHTML = `<p class="en-tname" lang="en">${M.nameOf(M.TIMES[s.t], s.a)}</p><p class="en-parts">${x.parts.map(([k, w], i) => `<span class="pt ${k}"><b lang="en">${esc(w)}${i === x.parts.length - 1 ? ask ? '?' : '.' : ''}</b><small>${T.parts[PART[k]]}</small></span>`).join(' ')}</p><p class="en-mean">${esc(lang === 'hi' ? x.hi : x.or)}</p><p class="en-rule">${T.rule}: <b lang="en">${esc(M.rule(M.TIMES[s.t], s.a, s.k))}</b></p>${canSay ? `<button type="button" class="en-hear" data-say="${esc(x.en)}">${ic('say')}<span>${T.listen}</span></button>` : ''}`;
    $$('.en-grid button').forEach(b => { const t = +b.dataset.t, a = +b.dataset.a; b.textContent = M.make(s.i, s.v, M.TIMES[t], a, '+').parts.filter(p => p[0] === 'h' || p[0] === 'v').map(p => p[1]).join(' '); b.setAttribute('aria-pressed', t === s.t && a === s.a); });
  };
  $('.en-grid').onclick = ev => { const b = ev.target.closest('button'); if (b) { s.t = +b.dataset.t; s.a = +b.dataset.a; chime('tap'); draw(); } };
  $$('.en-set input').forEach(r => r.onchange = () => { s[r.name] = r.name === 'k' ? r.value : +r.value; chime('tap'); draw(); }); draw();

  // The game: the meaning is given, and only the verb differs between the four sentences
  const game = () => {
    frame({ title: T.tmPlay, sub: T.tense, back: url('english.html', { do: 'tense' }), tone: 'leaf' }); const most = C.levelOpen(e, 3, app.owner) ? 4 : 2, list = [], used = new Set();
    while (list.length < 10) {
      const i = any(6), v = any(M.VERBS.length), t = any(3), a = any(most), k = '++-?'[any(4)], id = [v, t, a].join(); if (used.has(id)) continue; used.add(id);
      const right = M.make(i, v, M.TIMES[t], a, k), rest = right.parts.find(p => p[0] === 'o')?.[1] || '', wrong = new Set();
      for (const [t2, a2] of shuffle(M.TIMES.flatMap((_, x) => [0, 1, 2, 3].slice(0, most).map(y => [x, y])))) {
        const o = M.make(i, v, M.TIMES[t2], a2, k).parts.filter(p => p[0] !== 'o').map(p => p[1]).join(' ') + (rest ? ` ${rest}` : '') + (k === '?' ? '?' : '.');
        if (o !== right.en && wrong.size < 3) wrong.add(o);
      }
      const o = shuffle([right.en, ...wrong]); list.push({ q: T.pick(lang === 'hi' ? right.hi : right.or), o, a: o.indexOf(right.en), why: `${M.nameOf(M.TIMES[t], a)}: ${M.rule(M.TIMES[t], a, k)}`, redo: () => ({}) });
    }
    round(list, (r, n) => over(T.roundT, r, n, game, T.more10));
  };
  $('#play').onclick = ev => { ev.preventDefault(); game(); }; if (location.hash === '#play') game();
}

// ---------- my sentence ----------
const nice = t => t[0].toUpperCase() + t.slice(1), flat = s => s.toLowerCase().replace(/’/g, "'").replace(/[.?!,]/g, '').replace(/\s+/g, ' ').trim();
export async function check(app) {
  const [K, M, A] = await Promise.all([import('./english-check.js'), import('./english-tense.js'), import('./english-any.js')]); let dict = { s: {}, w: {} }; app.get('words').then(d => { dict = d; }).catch(() => { });
  document.title = 'My sentence | English from zero | Study Chakra'; page({ title: T.mine, lead: T.mineLead });
  const own = { or: ['ମୁଁ କାଲି ପୁରୀ ଯିବି', 'ମୋତେ ପାଣି ଦରକାର', 'ତୁମେ କ’ଣ କରୁଛ?', 'ଆଜି ବହୁତ ଗରମ ହେଉଛି'], hi: ['मैं कल बाज़ार गया था', 'मुझे अंग्रेज़ी सीखनी है', 'तुम क्या कर रहे हो?', 'mujhe bhook lagi hai'] }[lang], slips = ['He go to school.', 'I am agree with you.', 'She did not went there.', 'What you are doing?', 'I am working here since two years.', 'One of my friend is a doctor.', 'He can speaks English.', 'we discussed about the matter'];
  const TRY = [...shuffle(own).slice(0, 2), ...shuffle(slips).slice(0, 1)], gt = (from, to, text) => url('https://translate.google.com/', { sl: from, tl: to, text, op: 'translate' });
  $('#st').innerHTML = `<form class="en-form"><label class="field"><span>${T.box}</span><textarea rows="2" maxlength="300" autocapitalize="off" autocorrect="off" spellcheck="false"></textarea></label><div class="row"><button class="btn">${T.any.go}</button>${canHear ? `<button type="button" class="btn line" id="mic">${ic('mic')}<span>${T.mic}</span></button>` : ''}</div>${A.speakBox(lang)}<p class="en-try"><span>${T.tryOne}</span>${TRY.map(t => `<button type="button" class="tap"${/^[ -~]+$/.test(t) ? ' lang="en"' : ''}>${esc(t)}</button>`).join('')}</p></form><div id="res" role="status"></div>${voiceBox()}`;
  const box = $('textarea'), base = w => [w, w.replace(/ies$/, 'y'), w.replace(/es$/, ''), w.replace(/s$/, ''), w.replace(/ied$/, 'y'), w.replace(/ed$/, ''), w.replace(/d$/, ''), w.replace(/ing$/, ''), w.replace(/ing$/, 'e'), w.replace(/ly$/, '')].find(x => dict.w[x]);
  let made; const machine = t => { if (!made) { made = {}; M.SUBJECTS.forEach((_, i) => M.VERBS.forEach((_, v) => M.TIMES.forEach(t => [0, 1, 2, 3].forEach(a => ['+', '-', '?'].forEach(k => [true, false].forEach(b => { const x = M.make(i, v, t, a, k, b); made[flat(x.en)] ||= [x.or, x.hi]; })))))); } return made[t]; };
  // "from": the Hindi of a translation. Then only the words are shown whose meaning is in it, because a word like "leave" has several.
  const meaning = (s, from = '') => {
    const whole = !from && (dict.s[flat(s)] || machine(flat(s))), in2 = from.split(/[\s।?!,.]+/).filter(Boolean), same = m => !from || m[1].split(/[\s,()/]+/).some(a => a.length > 1 && in2.some(b => b.slice(0, 2) === a.slice(0, 2))); if (whole) return `<h3>${T.mean}</h3><p class="en-mean">${esc(whole[li])}</p>`;
    const list = [...new Set(flat(s).split(' '))].filter(w => !/^(a|an|the|is|am|are|was|were|be|been|do|does|did|not|to|of)$/.test(w)).map(w => [w, dict.w[base(w)]]).filter(x => x[1] && same(x[1])).map(([w, m]) => [w === 'i' ? 'I' : w, m[li]]).slice(0, 12);
    return list.length ? `<h3>${T.wordsIn}</h3><p class="en-gloss">${list.map(([w, m]) => `<span><b lang="en">${esc(w)}</b> ${esc(m)}</span>`).join('')}</p>` : '';
  };
  const show = (text, typed) => {
    $('.en-try').hidden = true; const r = K.check(text, typed); if (!r.fixed) return box.focus(); const n = r.found.length, res = $('#res'); chime(n ? 'wrong' : 'right'); store.recordAnswer({ correct: !n }); save();
    res.innerHTML = `<section class="en-res${n ? '' : ' fine'}"><h2>${n ? T.fixed : `${ic('ok')}${T.none}`}</h2><div id="card"></div>${n ? `<h3>${T.bad(n)}</h3><ul class="en-mis">${r.found.map(f => `<li><p class="no">${icon('x')}<span lang="en">${esc(f.from)}</span></p><p class="yes">${ic('ok')}<span lang="en">${esc(f.to)}</span></p><small>${mark(mean(f.or, f.hi))}</small></li>`).join('')}</ul>` : ''}${meaning(r.fixed)}<p><a href="${esc(gt('en', lang, r.fixed))}" target="_blank" rel="noopener">${T.gt}</a></p><p class="hint">${T.note}</p></section>`;
    A.card($('#card'), { en: r.fixed, own: true })(); res.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  };
  // Hindi and Odia, also in English letters, come out in English. An English sentence is checked.
  const run = async (text, typed) => {
    const res = $('#res'); text = text.trim(); if (!text) return box.focus(); if (!A.foreign(text)) return show(text, typed);
    $('.en-try').hidden = true; const r = await A.english(text, res); if (!r) return;
    res.innerHTML = `<section class="en-res"><h2>${T.any.in}</h2><div id="card"></div>${meaning(r.en, r.hindi)}<p class="hint">${T.any.note} <a href="${esc(gt('auto', 'en', text))}" target="_blank" rel="noopener">${T.any.google}</a></p></section>`;
    chime('right'); A.card($('#card'), r)(); res.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  };
  $('form').onsubmit = ev => { ev.preventDefault(); run(box.value, true); }; $$('.en-try .tap').forEach(b => b.onclick = () => { box.value = b.textContent; run(box.value, true); }); box.onfocus = () => { A.warm(); box.onfocus = null; };
  box.onkeydown = ev => { if (ev.key === 'Enter' && !ev.shiftKey && !ev.isComposing) { ev.preventDefault(); run(box.value, true); } };
  if (canHear) $('#mic').onclick = async () => {
    const b = $('#mic'), heard = await hearOn(b, { wait: 12000, lang: A.spokenIn(), label: $('span', b), note: h => { $('#res').innerHTML = h; }, part: t => { box.value = nice(t); } });
    if (heard) { box.value = nice(heard[0]); run(box.value, false); }
  };
}

// ---------- revision ----------
export async function revise(app) {
  document.title = 'Revise | English from zero | Study Chakra'; const all = app.index.levels.flatMap(v => v.lessons.map(l => ({ v, l }))), seen = all.filter(x => C.lessonDone(e, x.l.id)), from = id => all.find(x => x.l.id === id), next = C.nextStep(app.index, e);
  if (!seen.length && !e.miss.length) { page({ title: T.rev, lead: T.revNone, tone: 'teal' }); $('#st').innerHTML = `<a class="btn" href="${next?.lesson ? app.lessonUrl(next.lesson.id) : 'english.html'}">${T.goOn}</a>`; return; }
  const load = async x => ({ ...x, L: (await app.get(`level-${x.v.n}`)).lessons.find(l => l.id === x.l.id) });
  const start = async () => {
    const list = [], add = (x, q) => { const key = `${x.l.id}:${q.id}`; if (!list.some(y => y.key === key)) list.push({ ...q, key, where: `english|level-${x.v.n}|${x.l.en}`, redo: () => C.questionById(x.L, q.id, lang) }); };
    for (const k of shuffle(e.miss)) { if (list.length > 5) break; const [id, q] = k.split(':'), x = from(id); if (!x) continue; const y = await load(x), z = C.questionById(y.L, q, lang); if (z) add(y, z); }
    const pool = shuffle(seen); for (let k = 0; list.length < 10 && k < 40 && pool.length; k++) { const x = await load(pool[k % pool.length]); const q = shuffle(C.quizFor(x.L, lang, { hear: canSay }))[0]; if (q) add(x, q); }
    frame({ title: T.rev, sub: T.title, tone: 'teal' }); round(shuffle(list), (r, n) => over(T.roundT, r, n, start, T.more10));
  };
  await start();
}

// ---------- certificate ----------
const BAND = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='56' height='28' shape-rendering='crispEdges'%3E%3Cpath fill='%231a1744' d='M0 0h56v28H0z'/%3E%3Cpath fill='%23ffc629' d='M24 2h8v2h4v2h4v2h4v2h4v2h4v4h-4v2h-4v2h-4v2h-4v2h-4v2h-8v-2h-4v-2h-4v-2h-4v-2H8v-2H4v-4h4v-2h4v-2h4V8h4V6h4z'/%3E%3Cpath fill='%23cf2e1e' d='M25 6h6v2h4v2h4v2h4v4h-4v2h-4v2h-4v2h-6v-2h-4v-2h-4v-2h-4v-4h4v-2h4V8h4z'/%3E%3Cpath fill='%23fff' d='M26 10h4v2h4v4h-4v2h-4v-2h-4v-4h4z'/%3E%3C/svg%3E";
const TONES = ['#2338c4', '#0b7650', '#c42a1b', '#8c1d68', '#0a6f83', '#9a6400'];
export async function cert(app, n) {
  const v = app.index.levels[n - 1]; document.title = 'Certificate | English from zero | Study Chakra';
  if (!v || !C.levelPassed(e, n)) { page({ title: v ? T.cert(n) : T.notHere, lead: v ? T.certNo(n) : '', langs: false }); $('#st').innerHTML = `<a class="btn" href="english.html">${T.course}</a>`; return; }
  page({ title: T.cert(n), tone: v.tone, langs: false }); const won = store.state().attempts.filter(a => a.id === `english-level-${n}` && a.score / a.max >= .6).sort((a, b) => b.score - a.score)[0], day = won?.date || store.today();
  $('#st').innerHTML = `<div class="en-cert"><label class="field"><span>${T.name}</span><input id="nm" lang="en" maxlength="40" autocomplete="name" value="${esc(e.name || me()?.name || '')}"></label><canvas id="cv" width="1600" height="1130" role="img"></canvas><div class="row"><button type="button" class="btn" id="dl">${icon('down')}${T.save}</button><button type="button" class="btn line" id="sh">${icon('share')}${T.share}</button></div><p class="hint">${T.certNote}</p></div>`;
  const cv = $('#cv'), x = cv.getContext('2d'), band = new Image(), F = '"Anek Odia", "Anek Devanagari", sans-serif'; band.src = BAND;
  const keep = ev => { e.name = ev.target.value; save(); }; $('#nm').oninput = keep;      // at once: the letters below may take a while to load
  await Promise.all([band.decode?.().catch(() => { }), ...[['800', 'English'], ['600', 'English'], ['700', v.or]].map(([w, t]) => document.fonts.load(`${w} 60px "Anek Odia"`, t).catch(() => { }))]);
  const text = (s, y, size, weight, colour, max = 1180) => { let z = size; do x.font = `${weight} ${z}px ${F}`; while (x.measureText(s).width > max && (z -= 2) > 20); x.fillStyle = colour; x.fillText(s, 800, y); };
  const draw = () => {
    const name = $('#nm').value.trim(); x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = '#fbfbff'; x.fillRect(0, 0, 1600, 1130); x.textAlign = 'center'; x.textBaseline = 'alphabetic';
    const p = x.createPattern(band, 'repeat'); if (p) { x.fillStyle = p; x.save(); x.scale(1.5, 1.5); x.fillRect(0, 0, 1600 / 1.5, 28); x.translate(0, 1088 / 1.5); x.fillRect(0, 0, 1600 / 1.5, 28); x.restore(); }
    // the temple of the course page, lit up to the completed level
    const fill = (d, c) => { x.fillStyle = c; x.fill(new Path2D(d)); }, line = (d, c, w) => { x.strokeStyle = c; x.lineWidth = w; x.stroke(new Path2D(d)); }, at = [800 - 180 * .7, 62, .7], R = ROOF, all = n === app.index.levels.length, top = all ? '#e0a100' : '#c9cae4';
    x.save(); x.translate(at[0], at[1]); x.scale(at[2], at[2]); line(R.pole, top, 2.5); if (all) fill(R.flag, '#cf2e1e'); fill(R.crown, top); line(R.ribs, '#fbfbff', 2);
    app.index.levels.forEach((l, i) => { const on = i < n, k = tier(i, l.lessons.length); fill(k.d, on ? TONES[i] : '#dcddef'); fill(k.eave, on ? '#ffc629' : '#b9bbdb'); for (const [u, w] of k.lamps) { x.save(); x.translate(u, w); x.scale(2 / 3, 2 / 3); fill(R.bowl, on ? '#ffe7a8' : '#c3c5e0'); if (on) fill(R.flame, '#ffb02e'); x.restore(); } });
    fill(R.plinth, '#1a1744'); line(R.wheels, '#ffc629', 1.8); x.restore();
    text('Certificate of completion', 408, 62, 800, '#1a1744'); text('This is to certify that', 470, 30, 400, '#4b4975'); text(name || '…………………………', 582, 96, 800, TONES[n - 1]); x.fillStyle = '#b9bbdb'; x.fillRect(360, 612, 880, 3);
    text(`has completed level ${n} of ${app.index.levels.length} of the course English from zero,`, 680, 34, 400, '#1a1744'); text(`“${v.en}”, and passed the level test with ${e.tests[n]}%.`, 728, 34, 400, '#1a1744'); text(`${v.lessons.length} lessons: ${v.or}`, 800, 34, 600, '#4b4975');
    x.textAlign = 'left'; x.font = `700 36px ${F}`; x.fillStyle = '#1a1744'; x.fillText(fmtDate(day), 170, 975); x.textAlign = 'right'; x.fillText('Study Chakra', 1430, 975); x.font = `400 26px ${F}`; x.fillStyle = '#4b4975'; x.fillText('studychakra.github.io', 1430, 1014); x.textAlign = 'left'; x.fillText('Date', 170, 1014);
    cv.setAttribute('aria-label', `${name}, level ${n}: ${v.en}, ${fmtDate(day)}`);
  };
  draw(); $('#nm').oninput = ev => { keep(ev); draw(); };
  const blob = () => new Promise(ok => cv.toBlob(ok, 'image/png')), file = `english-level-${n}-certificate.png`;
  $('#dl').onclick = async () => { const a = document.createElement('a'); a.href = URL.createObjectURL(await blob()); a.download = file; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); toast('Saved to your downloads.'); };
  $('#sh').onclick = async () => { const f = new File([await blob()], file, { type: 'image/png' }), link = new URL('english.html', location.href).href; if (navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f], title: 'English from zero', text: `I completed level ${n} of English from zero: ${link}` }); } catch { /* closed */ } } else share('English from zero', `I completed level ${n} of English from zero on Study Chakra.`, link); };
}
