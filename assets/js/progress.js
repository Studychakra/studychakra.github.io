import { $, $$, catalog, store, url, esc, plural, num, fmtDate, groupName, ask, toast, mins } from './core.js';
import { wheel } from './wheel.js';
import { reviewLink } from './result.js';

const app = $('#app');

function heat(days) {
  const t = store.today(), d = store.fromKey(t), W = 17, back = (W - 1) * 7 + ((d.getDay() + 6) % 7);
  let k = store.addDays(t, -back), out = '';
  for (let i = 0; i < W * 7; i++, k = store.addDays(k, 1)) {
    const q = days[k]?.q || 0, l = !q ? 0 : q < 10 ? 1 : q < 25 ? 2 : q < 50 ? 3 : 4;
    out += `<i class="l${l}${k > t ? ' fut' : ''}${k === t ? ' now' : ''}" title="${fmtDate(k)}: ${plural(q, 'question')}"></i>`;
  }
  const active = Object.values(days).filter(x => x.q).length;
  return `<div class="heat" role="img" aria-label="Questions answered each day for the last ${W} weeks. ${plural(active, 'active day')} in total.">${out}</div><p class="key" style="align-items:center">Fewer <span style="display:inline-flex;gap:4px" class="heat"><i style="width:15px"></i><i class="l1" style="width:15px"></i><i class="l2" style="width:15px"></i><i class="l3" style="width:15px"></i><i class="l4" style="width:15px"></i></span> More. Each column is one week, Monday at the top.</p>`;
}

// One line, one scale: percentage score of the last 20 tests
function trend(at) {
  const a = at.filter(x => x.max > 0).slice(-20); if (a.length < 2) return '<p class="mute">Finish two tests to see your score line here.</p>';
  const W = Math.max(290, Math.min(640, innerWidth - 32)), H = Math.round(170 + W / 12), l = 42, r = 46, tp = 14, b = 26, x = i => l + i * (W - l - r) / (a.length - 1), pc = v => Math.max(0, v.score / v.max * 100), y = v => tp + (100 - v) / 100 * (H - tp - b);
  const pts = a.map((v, i) => `${x(i).toFixed(1)},${y(pc(v)).toFixed(1)}`), last = a[a.length - 1];
  return `<div style="position:relative"><svg class="trend" viewBox="0 0 ${W} ${H}" role="img" aria-label="Score of your last ${a.length} tests, from ${Math.round(pc(a[0]))}% to ${Math.round(pc(last))}%">${[0, 50, 100].map(v => `<line x1="${l}" x2="${W - r}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)"/><text x="${l - 8}" y="${y(v) + 4}" text-anchor="end">${v}%</text>`).join('')}
<polyline points="${pts.join(' ')}" fill="none" stroke="var(--blue)" stroke-width="2.500" stroke-linejoin="round"/>${a.map((v, i) => `<circle cx="${x(i).toFixed(1)}" cy="${y(pc(v)).toFixed(1)}" r="4.500" fill="var(--blue)" stroke="var(--paper)" stroke-width="2"/>`).join('')}
<text x="${W - r + 8}" y="${y(pc(last)) + 5}" style="font-weight:700;fill:var(--ink)">${Math.round(pc(last))}%</text><text x="${l}" y="${H - 4}">${fmtDate(a[0].date)}</text><text x="${W - r}" y="${H - 4}" text-anchor="end">${fmtDate(last.date)}</text>
${a.map((v, i) => `<rect data-tip="${esc(v.title)}, ${fmtDate(v.date)}: ${num(v.score)} of ${num(v.max)}" x="${(x(i) - (W - l - r) / (a.length - 1) / 2).toFixed(1)}" y="0" width="${((W - l - r) / (a.length - 1)).toFixed(1)}" height="${H}" fill="transparent"/>`).join('')}</svg><p id="tip" class="mute small" style="min-height:1.6em;margin:4px 0 0" role="status">Touch a point to see the test.</p></div>`;
}

function draw(c) {
  const s = store.state(), st = store.streak(), t = store.today(), q = s.days[t]?.q || 0, lit = Math.min(8, Math.floor(q / s.goal * 8));
  const tot = Object.values(s.days).reduce((a, d) => ({ q: a.q + d.q, c: a.c + d.c }), { q: 0, c: 0 }), by = {};
  for (const [k, v] of Object.entries(s.stats)) { const [sec, g, tp] = k.split('|'), n = groupName(c, sec, g) || c.sec[sec]?.name || 'Other', o = by[n] ||= { q: 0, c: 0, tone: c.sec[sec]?.tone, sec, g, t: [] }; o.q += v.q; o.c += v.c; o.t.push([tp, v]); }
  const subj = Object.entries(by).sort((a, b) => b[1].q - a[1].q);
  app.innerHTML = `${store.storageBlocked() ? '<p class="empty"><b>This browser is not saving your progress</b>Private mode or blocked storage is on. Open the website in a normal window to keep your record.</p>' : ''}
<div class="duo"><section class="stack" style="align-content:start"><div class="goal">${wheel(lit)}<div><h2>${q >= s.goal ? 'Goal reached today' : `${q} of ${s.goal} today`}</h2><p class="mute" style="margin:6px 0 10px">${q >= s.goal ? 'Every spoke is lit.' : `${plural(s.goal - q, 'question')} to light every spoke.`}</p><fieldset class="seg"><legend class="sr">Daily goal</legend>${[10, 20, 40, 60].map(g => `<label><input type="radio" name="goal" value="${g}" ${g === s.goal ? 'checked' : ''}><span style="min-height:40px;padding:4px 13px">${g}</span></label>`).join('')}</fieldset><small class="hint">Questions a day</small></div></div>
<dl class="facts"><div><dt>Streak now</dt><dd>${plural(st.now, 'day')}</dd></div><div><dt>Best streak</dt><dd>${plural(st.best, 'day')}</dd></div><div><dt>Questions answered</dt><dd>${tot.q}</dd></div><div><dt>Right answers</dt><dd>${tot.q ? Math.round(tot.c / tot.q * 100) + '%' : 'None yet'}</dd></div></dl>
<p class="mute small">A day counts once you answer ${store.COUNT_FOR_STREAK} questions. ${st.doneToday ? 'Today is done.' : `${plural(store.COUNT_FOR_STREAK - q, 'question')} to go today.`}</p></section>
<section><h2 style="margin-bottom:14px">Days you practised</h2>${heat(s.days)}</section></div>
<div class="duo sect"><section><h2 style="margin-bottom:12px">Test scores</h2>${trend(s.attempts)}</section>
<section><h2 style="margin-bottom:14px">Right answers by subject</h2>${subj.length ? `<ul class="bars">${subj.map(([n, o]) => { const w = o.t.filter(([k, v]) => k && v.q >= 3).sort((a, b) => a[1].c / a[1].q - b[1].c / b[1].q)[0]; return `<li data-tone="${o.tone || 'blue'}"><div class="lbl"><span>${esc(n)}</span><span>${Math.round(o.c / o.q * 100)}% of ${o.q}</span></div><div class="trk"><i style="width:${o.c / o.q * 100}%"></i></div>${w && w[1].c / w[1].q < .7 ? `<small class="mute">Weakest: ${esc(w[0])}. ${o.sec === 'english' ? `<a href="${url('english.html', { topic: w[0] })}">Open the lesson</a>` : `<a href="${url('test.html', { mode: 'mix', from: o.sec + '/' + o.g, topic: w[0], n: 10 })}">Practise it</a>`}</small>` : ''}</li>`; }).join('')}</ul>` : '<p class="mute">Answer a few questions and each subject will show up here.</p><a class="btn" href="tests.html">Take a test</a>'}</section></div>
${s.attempts.length ? `<details class="group sect"><summary><h2>All attempts (${s.attempts.length})</h2><span></span></summary><div style="overflow-x:auto"><table style="border-collapse:collapse;width:100%;margin-bottom:16px"><thead><tr>${['Date', 'Test', 'Score', 'Right', 'Wrong', 'Skipped', 'Time'].map(h => `<th style="text-align:left;padding:8px 14px 8px 0;border-bottom:2px solid var(--ink)">${h}</th>`).join('')}</tr></thead><tbody>${[...s.attempts].reverse().slice(0, 100).map(a => `<tr>${[fmtDate(a.date), reviewLink(a) ? `<a href="${reviewLink(a)}">${esc(a.title)}</a>` : esc(a.title), `${num(a.score)} of ${num(a.max)}`, a.right, a.wrong, a.skip ?? '', mins(a.time)].map(v => `<td style="padding:8px 14px 8px 0;border-bottom:1px solid var(--line)">${v}</td>`).join('')}</tr>`).join('')}</tbody></table></div></details>` : ''}
<div class="duo sect"><section class="panel"><h3>Keep a copy of your progress</h3><p class="mute" style="margin-top:6px">Clearing browser data erases this record. Save a copy, or use it to move to another phone.</p><div class="row"><button class="btn" id="ex">Save a copy</button><label class="btn line">Bring back a copy<input type="file" id="im" accept=".json,application/json" class="sr"></label></div></section>
<section class="panel"><h3>Text size and reset</h3><fieldset class="seg" style="margin:10px 0 16px"><legend class="sr">Text size</legend>${[['', 'Normal'], ['l', 'Large'], ['xl', 'Extra large']].map(([v, n]) => `<label><input type="radio" name="size" value="${v}" ${(document.documentElement.dataset.size || '') === v ? 'checked' : ''}><span>${n}</span></label>`).join('')}</fieldset><button class="btn red line sm" id="rs">Erase my progress</button></section></div>`;
  $$('[name=goal]').forEach(r => r.onchange = () => { s.goal = +r.value; store.save(); draw(c); });
  $$('[name=size]').forEach(r => r.onchange = () => { document.documentElement.dataset.size = r.value; try { localStorage.setItem('sc.size', r.value); } catch { /* blocked */ } });
  const tip = e => { const v = e.target.dataset?.tip; if (v) $('#tip').textContent = v; }, tr = $('.trend'); if (tr) { tr.onpointermove = tip; tr.onclick = tip; }
  $('#ex').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([store.exportAll()], { type: 'application/json' })); a.download = `my-study-progress-${t}.json`; a.click(); toast('Copy saved to your downloads.'); };
  $('#im').onchange = async e => { const f = e.target.files[0]; if (!f) return; try { const txt = await f.text(); if (await ask('Replace the progress on this device?', 'The copy will take the place of everything recorded here now.', 'Replace')) { store.importAll(txt); draw(c); toast('Your progress is back.'); } } catch (x) { toast(x instanceof SyntaxError ? 'This file is not a progress copy.' : x.message); } e.target.value = ''; };
  $('#rs').onclick = async () => { if (await ask('Erase all progress on this device?', 'Your streak, scores, saved items and revision list will be gone. This cannot be undone.', 'Erase everything', { danger: true })) { store.resetAll(); draw(c); toast('Progress erased.'); } };
}
catalog().catch(() => ({ sec: {}, tests: [], materials: [], sections: [], site: {} })).then(draw);
