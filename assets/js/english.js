// English from zero: the course page and its lessons. Talks are in english-talk.js, the other tools in english-tools.js.
import { $, $$, params, url, icon, catalog, esc, store, shuffle } from './core.js';
import { hasKey } from './lock.js';
import { say, hush, stop, listen, canSay, canHear, chime } from './english-say.js';
import * as C from './english-core.js';
import { e, main, lang, T, N, mean, ic, mark, lamp, star, stars, save, addStar, pickOne, langSwitch, wireLang, speakOn, frame, page, go, left, progress, live, round, confetti } from './english-ui.js';

const li = C.LANGS[lang], files = {}, LAMPS = l => l.reduce((n, v) => n + v.lessons.length, 0);
const get = f => files[f] ||= fetch(`content/english/${f}.json`).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).catch(x => { delete files[f]; throw x; });
const lessonUrl = id => url('english.html', { l: id }), testUrl = n => url('test.html', { id: `english-level-${n}` });
let app;

// ---------- the course page ----------
// The stepped roof of Konark: one tier for every level, one lamp for every lesson
function temple(next) {
  const W = 360, parts = [], all = app.index.levels, done = all.every(v => C.levelPassed(e, v.n));
  all.forEach((v, i) => {
    const w = 340 - i * 33, x = (W - w) / 2, b = 334 - i * 46, h = 40, n = v.lessons.length, top = Math.ceil(n / 2), gap = (w - 66) / top, passed = C.levelPassed(e, v.n), open = C.levelOpen(e, v.n, app.owner);
    const lamps = v.lessons.map((l, k) => { const r = k < top ? 0 : 1, j = r ? k - top : k, on = C.lessonDone(e, l.id); return `<use href="#${on ? 'd-on' : next?.lesson === l ? 'd-next' : 'd-off'}"${next?.lesson === l ? ' class="next"' : ''} x="${(x + 44 + gap * (j + (r ? .5 : 0)) + gap / 2 - 8).toFixed(1)}" y="${b - h + 4 + r * 17}" width="16" height="16"/>`; }).join('');
    parts.push(`<a href="#level-${v.n}" data-level="${v.n}" aria-label="Level ${v.n}: ${esc(mean(v.or, v.hi))}. ${T.doneN(C.doneIn(v, e), n)}"><g data-tone="${v.tone}" class="tier${passed ? ' full' : open ? ' open' : ''}"><path class="ti" d="M${x + 5} ${b}V${b - h + 7}L${x + 12} ${b - h}H${x + w - 12}L${x + w - 5} ${b - h + 7}V${b}Z"/><path class="ed" d="M${x - 2} ${b + 1}h${w + 4}v4h-${w + 4}z"/><text x="${x + 27}" y="${b - h / 2 + 8}" text-anchor="middle">${v.n}</text>${lamps}</g></a>`);
  });
  const wheel = cx => `<g transform="translate(${cx} 352)"><circle r="9.500"/><path d="M0-9.500V9.500M-9.500 0H9.500M-6.700-6.700L6.700 6.700M6.700-6.700L-6.700 6.700"/></g>`, c = W / 2;
  return `<svg class="temple${done ? ' done' : ''}" viewBox="0 0 ${W} 364" role="group" aria-label="${T.lamps(app.lit, LAMPS(all))}"><defs><symbol id="d-off" viewBox="0 0 24 24"><path fill="#ffffff59" d="M2 14.500h20c-.5 5-4.500 8-10 8s-9.500-3-10-8z"/></symbol><symbol id="d-next" viewBox="0 0 24 24"><path fill="none" stroke="#ffc629" stroke-width="2" d="M12 1.500C15.500 5.500 16.500 8 15.300 10.800A3.700 3.700 0 0 1 8.700 10.800C7.500 8 9.500 5.500 12 1.500z"/><path fill="#fff" d="M2 14.500h20c-.5 5-4.500 8-10 8s-9.500-3-10-8z"/></symbol><symbol id="d-on" viewBox="0 0 24 24"><path fill="#ffb02e" d="M12 0C16 5 17.200 8 15.800 11A4.200 4.200 0 0 1 8.200 11C6.800 8 8 5 12 0z"/><path fill="#fff3c4" d="M12 6c1.600 2.200 1.800 3.500 1.100 4.900a1.300 1.300 0 0 1-2.200 0c-.7-1.400-.5-2.700 1.100-4.900z"/><path fill="#ffe7a8" d="M2 14.500h20c-.5 5-4.500 8-10 8s-9.500-3-10-8z"/></symbol></defs>
<g class="crown"><path class="flag" d="M${c + 1} 5h25l-7 6.500 7 6.500h-25z"/><path class="pole" d="M${c} 4v20"/><path d="M${c - 5} 24h10c6 3 6 9 1 12h-12c-5-3-5-9 1-12z"/><path d="M${c - 20} 42c2-6 38-6 40 0z"/><path d="M${c - 34} 42h68c9 4 9 11 0 15h-68c-9-4-9-11 0-15z"/><path class="rib" d="M${c - 26} 42c-3 5-3 10 0 15M${c - 13} 42c-2 5-2 10 0 15M${c} 42v15M${c + 13} 42c2 5 2 10 0 15M${c + 26} 42c3 5 3 10 0 15"/><path d="M${c - 24} 57h48v7h-48z"/></g>${parts.join('')}<path class="plinth" d="M2 343h356v20H2z"/><g class="wh">${[24, 102, 180, 258, 336].map(wheel).join('')}</g></svg>`;
}

function home() {
  hush(); stop(); document.body.classList.remove('play'); main.className = ''; const { index, owner, c } = app, all = index.levels, next = C.nextStep(index, e), total = LAMPS(all);
  app.lit = all.reduce((n, v) => n + C.doneIn(v, e), 0);
  const books = Object.fromEntries((c?.materials || []).filter(m => /^english-level-\d$/.test(m.id)).map(m => [m.group.slice(6), m])), now = next?.level.n || 0, done = C.levelPassed(e, all.length);
  const button = !next ? '' : next.lesson ? `<a class="btn gold en-go" href="${lessonUrl(next.lesson.id)}">${ic('play')}<span>${app.lit ? T.goOn : T.start}<small>${esc(mean(next.lesson.or, next.lesson.hi))}</small></span></a>` : `<a class="btn gold en-go" href="${testUrl(now)}">${icon('test')}<span>${T.goOn}<small>${T.test(now)}</small></span></a>`;
  const lesson = (l, i, open) => { const on = C.lessonDone(e, l.id), body = `<span class="en-no">${on ? lamp('lit') : N(i + 1)}</span><span class="en-n"><b>${esc(mean(l.or, l.hi))}</b><small lang="en">${esc(l.en)}</small></span>${open ? stars(l.id) : ''}`; return `<li>${open ? `<a href="${lessonUrl(l.id)}"${next?.lesson === l ? ' class="here"' : ''}>${body}</a>` : `<span class="shut">${body}</span>`}</li>`; };
  const level = v => {
    const open = C.levelOpen(e, v.n, owner), n = C.doneIn(v, e), best = e.tests[v.n], pass = C.levelPassed(e, v.n), test = C.testOpen(v, e, owner), b = books[v.n];
    return `<details class="group en-level" id="level-${v.n}" data-tone="${v.tone}"${v.n === now || !now && v.n === all.length ? ' open' : ''}><summary><span class="en-ln${pass ? ' ok' : ''}">${pass ? ic('ok') : open ? v.n : icon('lock')}</span><span><h3>${esc(mean(v.or, v.hi))}</h3><small>Level ${v.n}: ${open ? T.doneN(n, v.lessons.length) : T.nLessons(v.lessons.length)}</small></span>${icon('chev', 'chev')}</summary>
<p class="en-about">${mark(mean(v.ao, v.ah))}</p>${open ? '' : `<p class="en-shut">${icon('lock')}${T.shut(v.n - 1)}</p>`}
<ol class="en-less">${v.lessons.map((l, i) => lesson(l, i, open)).join('')}</ol><ul class="en-less en-extra"><li>${test ? `<a href="${testUrl(v.n)}">` : '<span class="shut">'}<span class="en-no">${test ? icon('test') : icon('lock')}</span><span class="en-n"><b>${T.test(v.n)}</b><small>${best != null ? pass ? T.passed(best) : T.testBest(best) : test ? T.testSub : T.testWait}</small></span>${test ? '</a>' : '</span>'}</li>
${b ? `<li><a href="${url('read.html', { id: b.id })}"><span class="en-no">${icon('pdf')}</span><span class="en-n"><b>${T.book(v.n)}</b><small>${T.bookSub}</small></span></a></li>` : ''}${pass ? `<li><a href="${url('english.html', { do: 'cert', n: v.n })}"><span class="en-no">${ic('cert')}</span><span class="en-n"><b>${T.cert(v.n)}</b><small>${T.certSub}</small></span></a></li>` : ''}</ul></details>`;
  };
  const tool = (k, i, name, text) => `<a href="${url('english.html', { do: k })}"><span class="num">${ic(i)}</span><span><b>${name}</b><small>${text}</small></span></a>`;
  main.innerHTML = `<section class="en-hero"><div class="wrap"><div class="en-intro"><h1>${T.title}</h1><p>${T.lead}</p>${langSwitch()}${button}<p class="en-count">${lamp(app.lit ? 'lit' : '')}<span>${app.lit === total && done ? T.allDone : T.lamps(app.lit, total)}</span></p></div>${temple(next)}</div></section>
<div class="wrap en-home">${owner ? `<p class="hint">${T.owner}</p>` : ''}<section class="en-tools"><h2>${T.tools}</h2><a class="en-callcard" href="${url('english.html', { do: 'talk' })}"><span class="en-ring">${ic('phone')}</span><span><b>${T.talk}</b><small>${T.talkP}</small></span></a><div class="todo" data-tone="teal">${tool('tense', 'clock', T.tense, T.tenseP)}${tool('check', 'pen', T.mine, T.mineP)}${tool('revise', 'again', T.rev, T.revP)}</div></section>
<section class="en-levels"><h2>${T.levels}</h2><p class="mute">${T.levelsP}</p>${all.map(level).join('')}</section></div>`;
  wireLang();
  const show = n => { const d = $(`#level-${n}`); if (d) { d.open = true; d.scrollIntoView(); } };
  $('.temple').onclick = ev => { const a = ev.target.closest('[data-level]'); if (a) { ev.preventDefault(); show(a.dataset.level); } };
  const m = /^#level-(\d)$/.exec(location.hash); if (m) show(m[1]);
}

// ---------- a lesson ----------
const shutPage = v => { page({ title: T.gateT(v.n), tone: v.tone, langs: false }); const next = C.nextStep(app.index, e); $('#st').innerHTML = `<p>${T.gateP(v.n - 1)}</p><a class="btn" href="${next?.lesson ? lessonUrl(next.lesson.id) : next ? testUrl(next.level.n) : 'english.html'}">${T.gateB}</a>`; };
async function lesson(id) {
  const v = app.index.levels.find(x => x.lessons.some(l => l.id === id)); if (!v) { page({ title: T.notHere }); $('#st').innerHTML = `<a class="btn" href="english.html">${T.course}</a>`; return; }
  if (!C.levelOpen(e, v.n, app.owner)) return shutPage(v);
  const L = (await get(`level-${v.n}`)).lessons.find(x => x.id === id), no = v.lessons.findIndex(l => l.id === id) + 1, where = `english|level-${v.n}|${L.en}`, STEP = [learn, play, asking, speaking];
  const title = esc(mean(L.or, L.hi)); document.title = `${L.en} | English from zero | Study Chakra`;
  const open = k => {
    history.replaceState(null, '', `${location.pathname}${location.search}#${k + 1}`);
    frame({ title, sub: `Level ${v.n}, ${T.lesson(no)}`, tone: v.tone, langs: k === 0, steps: `<nav class="en-steps wrap" aria-label="${title}">${T.steps.map((s, i) => `<button type="button"${i === k ? ' aria-current="step"' : ''} data-k="${i}">${i && C.has(e, id, C_STEP[i]) ? star(true) : `<i>${N(i + 1)}</i>`}<span>${s}</span></button>`).join('')}</nav>` });
    $('.en-steps').onclick = ev => { const b = ev.target.closest('button'); if (b) open(+b.dataset.k); };
    $('.en-steps [aria-current]').scrollIntoView({ block: 'nearest', inline: 'center' }); STEP[k]();
  };

  // 1. Learn: read, listen, see the usual mistakes
  const tap = s => /^[A-Za-z][A-Za-z0-9 ,’'.?!-]*$/.test(s) && !/\b(V[1-4]|Level)\b/.test(s) ? `<button type="button" class="tap" data-say="${esc(s)}" lang="en">${esc(s)}</button>` : mark(s);
  const table = t => `<div class="tw"><table class="tb en-tb${t.h.length > 4 ? ' w5' : ''}"><thead><tr>${t.h.map(h => `<th>${mark(C.cell(h, lang))}</th>`).join('')}</tr></thead><tbody>${t.r.map(r => `<tr>${r.map(x => `<td>${Array.isArray(x) ? mark(x[li]) : tap(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  const word = w => `<li><button type="button" data-say="${esc(w[0])}"><b lang="en">${esc(w[0])}</b><small>${esc(w[1 + li])}</small>${w[3] ? `<span lang="en">${{ syn: '= ', ant: '× ' }[L.k] || ''}${L.k === 'spell' ? `<s>${esc(w[3])}</s>` : esc(w[3])}</span>` : ''}${canSay ? ic('say') : ''}</button></li>`;
  function learn() {
    const list = [...L.e.map(x => x[0]), ...L.w.map(w => w[0])], head = (t, all) => `<div class="en-h"><h2>${t}</h2>${all && canSay ? `<button type="button" class="btn line sm" data-all>${ic('play')}<span>${T.all}</span></button>` : ''}</div>${all && canSay ? `<p class="hint">${T.tapS}</p>` : ''}`;
    $('#st').innerHTML = `<article class="en-read"><header><h1>${title}</h1><p lang="en">${esc(L.en)}</p></header>${L.p.map(p => `<p>${mark(p[li])}</p>`).join('')}${L.t.map(table).join('')}
${L.e.length ? `${head(T.examples, true)}<ul class="en-ex">${L.e.map(x => `<li><button type="button" data-say="${esc(x[0])}"><b lang="en">${esc(x[0])}</b><small>${esc(x[1 + li])}</small>${canSay ? ic('say') : ''}</button></li>`).join('')}</ul>` : ''}
${L.w.length ? `${head(T.words, true)}<ul class="en-words${L.k && L.k !== 'syn' && L.k !== 'ant' ? ' wide' : ''}">${L.w.map(word).join('')}</ul>` : ''}
${L.x.length ? `${head(T.wrongs)}<ul class="en-mis">${L.x.map(x => `<li><p class="no">${icon('x')}<span>${mark(C.inLang(x[0], lang))}</span></p><p class="yes">${ic('ok')}<span>${mark(C.inLang(x[1], lang))}</span></p><small>${mark(x[2 + li])}</small></li>`).join('')}</ul>` : ''}</article>`;
    let on = false; const b = $('[data-all]');
    if (b) b.onclick = async () => {
      const label = x => { $('span', b).textContent = x ? T.halt : T.all; }; if (on) { on = false; hush(); return label(false); }
      on = true; label(true); const at = $$('.en-ex [data-say], .en-words [data-say]');
      for (let i = 0; i < list.length && on && b.isConnected; i++) { at[i].scrollIntoView({ block: 'nearest', behavior: 'smooth' }); if (!await speakOn(at[i], list[i])) break; await new Promise(r => setTimeout(r, 350)); }
      on = false; label(false);
    };
    progress(0); go(T.toPlay, () => open(1));
  }

  // The end of a game: a star for 60 % or more
  const ended = (head, k, got, of, next) => {
    const ok = got / of >= C.PASS / 100, fresh = ok && addStar(id, k); hush(); progress(1); chime(ok ? 'star' : 'right');
    $('#st').innerHTML = `<section class="en-end"><div class="en-big">${star(ok || C.has(e, id, k))}</div><h2 tabindex="-1">${head}</h2><p>${T.score(got, of)}. ${ok ? fresh ? T.starGot : '' : T.starNo}</p><button type="button" class="btn line" id="re">${T.again}</button></section>`;
    $('#re').onclick = () => open(C_STEP.indexOf(k)); left(''); go(next[0], next[1]); $('#st h2').focus({ preventScroll: true }); live($('#st .en-end').textContent);
  };

  // 2. Play: build sentences, or match words
  function play() {
    const idx = C.buildable(L);
    if (idx.length < 3) return pairs(0, 0, 0);
    const pick = shuffle(idx).slice(0, 5).sort((a, b) => L.e[a][0].length - L.e[b][0].length); let at = 0, good = 0;
    const next = () => {
      if (at === pick.length) return ended(T.gameT, 'g', good, pick.length, [T.toAsk, () => open(2)]);
      const x = L.e[pick[at]], s = x[0], mark1 = s.match(/[.?!]+$/)?.[0] || '', right = C.chips(s), extra = at > 1 ? C.extraWord(s) : ''; at++;
      let tiles = [...right, ...(extra ? [extra] : [])].map((w, i) => ({ i, w })), line = [], tries = 0, over = false, redAt = -1; const ids = tiles.map(t => t.i).join(); do tiles = shuffle(tiles); while (tiles.map(t => t.i).join() === ids);
      progress((at - 1) / pick.length);
      $('#st').innerHTML = `<section class="en-q"><p class="qno"><span>${N(at)} / ${N(pick.length)}</span>${extra ? `<span>${T.extra}</span>` : ''}</p><h2 class="en-ask" tabindex="-1">${T.build}</h2><p class="en-mean">${esc(x[1 + li])}</p><div class="en-line" role="group" aria-label="${T.line}"></div><div class="en-bank" role="group" aria-label="${T.bank}"></div><div id="after"></div></section>`;
      const draw = focus => {
        $('.en-line').innerHTML = line.map((t, k) => `<button type="button" class="tile${k === redAt ? ' bad' : ''}" data-i="${t.i}" lang="en"${over ? ' disabled' : ''}>${esc(k ? t.w : t.w[0].toUpperCase() + t.w.slice(1))}</button>`).join('') + (line.length ? `<span class="en-stop" aria-hidden="true">${mark1}</span>` : '');
        $('.en-bank').innerHTML = tiles.map(t => { const used = line.includes(t); return `<button type="button" class="tile" data-i="${t.i}" lang="en"${used || over ? ` disabled${used ? ' data-used' : ''}` : ''}>${esc(t.w)}</button>`; }).join('');
        if (!over) go(T.check, test, !line.length); if (focus) ($('.en-bank .tile:not(:disabled)') || $('#go')).focus({ preventScroll: true });
      };
      const done = (ok, html) => { over = true; draw(); $('.en-line').classList.add(ok ? 'ok' : 'miss'); store.recordAnswer({ correct: ok && !tries, where }); save(); $('#after').innerHTML = html; live($('#after').textContent); say(s); go(T.next, next); $('#go').focus({ preventScroll: true }); $('#after').scrollIntoView({ block: 'nearest' }); };
      const test = () => {
        const list = line.map(t => t.w); redAt = -1;
        if (C.rightOrder(s, list)) { chime('right'); good++; return done(true, `<div class="why"><b>${pickOne(T.good)}</b>${mark(s)}</div>`); }
        if (list.length < right.length) { $('#after').innerHTML = `<p class="en-note">${T.more}</p>`; return live(T.more); }
        tries++; chime('wrong');
        if (tries > 1) return done(false, `<div class="why miss"><b>${T.answer}</b>${mark(s)}</div>`);
        // the first word that does not fit into any right order is marked
        const low = a => a.join(' ').replace(/,/g, '').toLowerCase(), all = [...C.orders(s)]; let k = 0; while (k < list.length && all.some(o => `${o} `.startsWith(`${low(list.slice(0, k + 1))} `))) k++;
        redAt = Math.min(k, list.length - 1); draw(); $('#after').innerHTML = `<p class="en-note bad">${T.retry}</p>`; live(T.retry);
      };
      $('.en-bank').onclick = ev => { const b = ev.target.closest('.tile'); if (!b || b.disabled) return; redAt = -1; line.push(tiles.find(t => t.i === +b.dataset.i)); $('#after').innerHTML = ''; chime('tap'); draw(ev.detail === 0); };
      $('.en-line').onclick = ev => { const b = ev.target.closest('.tile'); if (!b || over) return; redAt = -1; line = line.filter(t => t.i !== +b.dataset.i); $('#after').innerHTML = ''; draw(ev.detail === 0); };
      left(''); draw(); $('.en-ask').focus({ preventScroll: true });
    };
    next();
  }
  // Word lessons: two boards of pairs, then words to listen to
  function pairs(board, good, of) {
    const boards = 2, hearing = canSay && !['syn', 'ant', 'pair', 'one', 'idiom'].includes(L.k) ? 4 : 0, steps = boards + (hearing ? 1 : 0);
    if (board === boards) {
      if (!hearing) return ended(T.gameT, 'g', good, of, [T.toAsk, () => open(2)]);
      const qs = shuffle(L.w.map((_, i) => i)).slice(0, hearing).map(i => ({ ...C.wordQuestion(L.k === 'spell' ? { ...L, k: '' } : L, i, lang, Math.random, true, 2), key: '', where }));
      return round(qs, (r, n) => ended(T.gameT, 'g', good + r, of + n, [T.toAsk, () => open(2)]));
    }
    const list = C.pairsFor(L, lang), side = [shuffle(list.map((p, i) => [p[0], i])), shuffle(list.map((p, i) => [p[1], i]))], wrong = new Set(); let sel = null, found = 0;
    progress(board / steps);
    $('#st').innerHTML = `<section class="en-q"><p class="qno"><span>${N(board + 1)} / ${N(steps)}</span></p><h2 class="en-ask" tabindex="-1">${T.match}</h2><div class="en-pairs">${side.map((s, k) => `<div role="group">${s.map(([w, i]) => `<button type="button" class="tile" data-s="${k}" data-i="${i}" aria-pressed="false">${mark(w)}</button>`).join('')}</div>`).join('')}</div><div id="after"></div></section>`;
    left(''); go(T.next, () => pairs(board + 1, good + list.length - wrong.size, of + list.length), true); $('.en-ask').focus({ preventScroll: true });
    $('.en-pairs').onclick = ev => {
      const b = ev.target.closest('.tile'); if (!b || b.disabled) return; $$('.en-pairs .bad').forEach(x => x.classList.remove('bad'));
      if (!sel || sel.dataset.s === b.dataset.s) { sel?.setAttribute('aria-pressed', 'false'); sel = sel === b ? null : b; sel?.setAttribute('aria-pressed', 'true'); if (sel && b.dataset.s === '0') say(list[b.dataset.i][0]); return; }
      const a = sel; sel = null; a.setAttribute('aria-pressed', 'false'); const en = a.dataset.s === '0' ? a : b;
      if (a.dataset.i === b.dataset.i) {
        for (const t of [a, b]) { t.disabled = true; t.classList.add('ok'); } found++; chime('right'); store.recordAnswer({ correct: !wrong.has(+a.dataset.i), where }); save(); if (en === b) say(list[b.dataset.i][0]);
        if (found === list.length) { const t = pickOne(T.good); $('#after').innerHTML = `<div class="why"><b>${t}</b></div>`; live(t); go(T.next, $('#go').onclick); $('#go').focus({ preventScroll: true }); }
      } else { wrong.add(+en.dataset.i); for (const t of [a, b]) t.classList.add('bad'); chime('wrong'); }
    };
  }

  // 3. Questions: the lamp is lit here
  function asking() {
    round(C.quizFor(L, lang, { hear: canSay }).map(q => ({ ...q, key: `${id}:${q.id}`, where, redo: () => C.questionById(L, q.id, lang) })), (right, total) => {
      const ok = right / total >= C.PASS / 100, fresh = ok && addStar(id, 'q'); progress(1); left('');
      if (fresh) { confetti(); chime('win'); } else chime(ok ? 'star' : 'wrong');
      $('#st').innerHTML = `<section class="en-end"><div class="en-big">${lamp(ok || C.has(e, id, 'q') ? 'lit' : '')}</div><h2 tabindex="-1">${ok ? fresh ? T.doneT : pickOne(T.good) : T.notT}</h2><p>${ok ? `${T.score(right, total)}. ${fresh ? T.doneP : ''}` : T.notP(right, total)}</p><div class="row">${ok ? '' : `<button type="button" class="btn line" id="rd">${T.read}</button>`}<button type="button" class="btn line" id="re">${T.again}</button></div></section>`;
      $('#re').onclick = () => open(2); $('#rd')?.addEventListener('click', () => open(0)); go(ok ? T.toSay : T.again, () => open(ok ? 3 : 2)); $('#st h2').focus({ preventScroll: true }); live($('#st .en-end').textContent);
    });
  }

  // 4. Speak: listen, say it, see which words were heard
  function speaking() {
    const words = L.e.length < 4, list = shuffle(words ? L.w.map(w => [w[0], w[1 + li]]) : L.e.filter(x => x[0].split(' ').length <= 12).map(x => [x[0], x[1 + li]])).slice(0, words ? 6 : 4); let at = 0, good = 0;
    const next = () => {
      if (at === list.length) { const k = C.has(e, id, 's'); if (good / list.length >= C.PASS / 100) addStar(id, 's'); return finish(good, list.length, !k); }
      const [s, m] = list[at++]; let tries = 0, over = false; progress((at - 1) / list.length);
      $('#st').innerHTML = `<section class="en-q en-say"><p class="qno"><span>${N(at)} / ${N(list.length)}</span></p><h2 class="en-ask" tabindex="-1">${T.speak}</h2><p class="en-line2" id="tx" lang="en">${s.split(' ').map(w => `<span>${esc(w)}</span>`).join(' ')}</p><p class="en-mean">${esc(m)}</p><div class="row en-c">${canSay ? `<button type="button" class="btn line sm" data-say="${esc(s)}" data-slow="0">${ic('say')}${T.listen}</button><button type="button" class="btn line sm" data-say="${esc(s)}" data-slow="1">${ic('say')}${T.slow}</button>` : ''}</div>
${canHear ? `<div class="en-c"><button type="button" class="en-mic" id="mic">${ic('mic')}<span class="sr">${T.mic}</span></button><p id="mt">${T.mic}</p></div>` : ''}<div id="after" role="status">${canHear ? '' : `<p class="en-note">${T.noRec}</p>`}</div></section>`;
      left(`<button type="button" class="btn line sm" id="said">${T.iSaid}</button>`); go(T.next, next, true); $('#said').onclick = () => { if (!over) { over = true; good++; } hush(); stop(); next(); }; $('.en-ask').focus({ preventScroll: true });
      if (canSay) setTimeout(() => $('#tx') && !over && say(s), 350);
      if (canHear) $('#mic').onclick = async () => {
        const mic = $('#mic'); if (mic.classList.contains('on')) return stop(); mic.classList.add('on'); $('#mt').textContent = T.hearing; $('#after').innerHTML = '';
        const r = await listen(); if (!mic.isConnected) return; mic.classList.remove('on'); $('#mt').textContent = T.mic; if (r.error === 'stopped') return;
        if (!r.heard) { $('#after').innerHTML = `<p class="en-note bad">${r.error === 'not-allowed' || r.error === 'service-not-allowed' || r.error === 'audio-capture' ? T.noMic : r.error === 'network' ? T.noNet : T.silent}</p>`; return; }
        const x = C.compare(s, r.heard); tries++; $('#tx').innerHTML = x.parts.map(([w, ok]) => `<span class="${ok ? 'ok' : 'bad'}">${esc(w)}</span>`).join(' ');
        const text = x.ok ? x.miss ? T.nearly : T.said : T.sayRed; $('#after').innerHTML = `<div class="why ${x.ok ? '' : 'miss'}"><b>${text}</b>${T.heard} <span lang="en">${esc(x.heard)}</span></div>`;
        if (x.ok && !over) { over = true; good++; store.recordAnswer({ correct: true }); save(); } chime(x.ok ? x.miss ? 'right' : 'star' : 'wrong');
        if (x.ok || tries > 1) go(T.next, next); $('#after').scrollIntoView({ block: 'nearest' });
      };
    };
    next();
  }

  // The end of the lesson
  function finish(good, of, first) {
    hush(); const lit = C.has(e, id, 'q'), nx = C.nextStep(app.index, e), after = v.lessons[no], all = C.doneIn(v, e) === v.lessons.length, passed = C.levelPassed(e, v.n); progress(1); left(`<a class="btn line sm" href="english.html">${T.course}</a>`);
    if (lit && first && good / of >= .6) confetti(); chime(lit ? 'win' : 'right');
    $('#st').innerHTML = `<section class="en-end"><div class="en-big">${lamp(lit ? 'lit' : '')}</div><h2 tabindex="-1">${lit ? T.doneT : T.skipT}</h2><ul class="en-three">${['g', 'q', 's'].map((k, i) => `<li>${star(C.has(e, id, k))}<span>${T.star[i]}</span></li>`).join('')}</ul>${lit ? all && !passed ? `<p>${T.ready(v.n)}</p>` : '' : `<p>${T.skipP}</p>`}</section>`;
    if (!lit) go(T.toAsk, () => open(2)); else if (all && !passed) go(T.doTest(v.n), () => { location.href = testUrl(v.n); }); else if (after && !C.lessonDone(e, after.id) || after && !nx?.lesson) go(T.nextL, () => { location.href = lessonUrl(after.id); }); else if (nx?.lesson) go(T.nextL, () => { location.href = lessonUrl(nx.lesson.id); }); else go(T.course, () => { location.href = 'english.html'; });
    $('#st h2').focus({ preventScroll: true }); live($('#st .en-end').textContent);
  }
  open(Math.max(0, Math.min(3, (parseInt(location.hash.slice(1), 10) || 1) - 1)));
}
const C_STEP = ['', 'g', 'q', 's'];

// ---------- which page ----------
const failed = x => { console.warn(x); document.body.classList.remove('play'); main.className = 'wrap'; main.innerHTML = `<div class="empty"><b>${T.failT}</b>${T.failP}<br><button class="btn" data-reload>${T.reload}</button></div>`; };
document.documentElement.dataset.en = lang; main.lang = lang;
Promise.all([get('index'), catalog().catch(() => null)]).then(async ([index, c]) => {
  app = { index, c, owner: !!c?.owner && hasKey(c.owner), get, lessonUrl, testUrl, shutPage };
  const l = params.get('l'), topic = params.get('topic'), what = params.get('do');
  if (topic) { const x = index.levels.flatMap(v => v.lessons).find(y => y.en === topic); if (x) return lesson(x.id); }
  if (l) return lesson(l);
  if (what === 'talk') return (await import('./english-talk.js')).talk(app, params.get('id'));
  if (what) { const t = await import('./english-tools.js'); if (t[what]) return t[what](app, +params.get('n') || 1); }
  home();
}).catch(failed);
addEventListener('pageshow', ev => { if (ev.persisted) location.reload(); });      // back from a lesson: the new lamp must be there
