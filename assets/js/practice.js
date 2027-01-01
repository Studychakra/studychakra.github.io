import { $, $$, inGroup, catalog, store, url, icon, esc, plural, fmtDate, failed, mine, fieldName } from './core.js';

const app = $('#app');
catalog().then(all => {
  const c = mine(all), f = c.field;
  const s = store.state(), t = store.today(), d = s.daily[t], due = store.dueKeys().length, wrong = store.wrongKeys().length, nx = store.nextDue(), run = store.getRun(), saved = Object.keys(s.marks.q).length;
  const track = f?.id || (c.sec[s.prefs.track] ? s.prefs.track : 'mix');
  const row = (tone, n, href, b, small) => href ? `<a href="${href}" data-tone="${tone}"><span class="num">${n}</span><span><b>${b}</b><small>${small}</small></span></a>` : `<div class="line" data-tone="${tone}"><span class="num">${n}</span><span><b>${b}</b><small>${small}</small></span></div>`;
  const pool = c.sections.map(x => ({ x, g: x.groups.map(g => ({ g, n: c.tests.filter(q => !q.course && inGroup(q, x.id, g.id)).reduce((a, q) => a + q.count, 0) })).filter(o => o.n) })).filter(o => o.g.length);
  const weak = Object.entries(s.stats).map(([k, v]) => ({ k: k.split('|'), ...v })).filter(v => v.q >= 5 && v.c / v.q < .6 && v.k[2] && (!f || c.sections.some(x => x.id === v.k[0]))).sort((a, b) => a.c / a.q - b.c / b.q).slice(0, 3);
  app.innerHTML = `<div class="duo" style="align-items:start"><section><div class="todo">
${run && run.kind !== 'preview' ? row('red', icon('test'), esc(run.href), 'Continue your test', esc(run.title)) : ''}
${d ? row('blue', d.right, '', 'Daily quiz done', `You got ${d.right} of ${d.total} right. A new set opens after midnight.`) : row('blue', 10, url('test.html', { mode: 'daily', track }), 'Daily quiz', f ? `10 questions for ${esc(fieldName(f))}` : `10 questions, ${track === 'mix' ? 'mixed' : esc(c.sec[track].name)}. Choose the subject on the front page.`)}
${due ? row('leaf', due, 'test.html?mode=revise', 'Revise today', `${plural(due, 'question')} due now`) : row('leaf', 0, '', 'Nothing to revise today', nx ? `Next: ${plural(nx.count, 'question')} on ${fmtDate(nx.date)}` : 'Questions you miss or save come back after 1, 3, 7, 15 and 30 days.')}
${wrong ? row('plum', wrong, 'test.html?mode=wrong', 'Retry wrong answers', 'A question leaves this list once you get it right') : row('plum', 0, '', 'No wrong answers waiting', 'Mistakes from any test are collected here')}
${saved ? row('teal', saved, 'test.html?mode=saved', 'Practise saved questions', 'The questions you bookmarked') : ''}
${f && s.prefs.noForms ? '' : row('teal', icon('fx'), 'formulas.html?cards=1', 'Formula flash cards', 'Recall the formula, then turn the card')}</div>
${weak.length ? `<h2 style="margin:30px 0 8px">Topics to strengthen</h2><ul class="topics" style="grid-template-columns:1fr">${weak.map(w => `<li data-tone="red"><span>${esc(w.k[2])}: ${Math.round(w.c / w.q * 100)}% right so far</span>${w.k[0] === 'english' ? `<a href="${url('english.html', { topic: w.k[2] })}">Open the lesson</a>` : `<a href="${url('test.html', { mode: 'mix', from: w.k[0] + '/' + w.k[1], topic: w.k[2], n: 10 })}">Practise 10</a>`}</li>`).join('')}</ul>` : ''}</section>
<section class="panel"><h2>Make your own quiz</h2><form id="mk" style="margin-top:14px"><b class="lab">${f ? (f.groupWord === 'exam' ? 'Exams' : 'Subjects') : 'Subjects and exams'}</b><div style="max-height:300px;overflow:auto;margin-bottom:18px;border-bottom:2px solid var(--line)">
${pool.map(o => `<p style="margin:6px 0"><b>${esc(o.x.name)}</b></p>${o.g.map(g => `<label class="check"><input type="checkbox" name="g" value="${o.x.id}/${g.g.id}"><span>${esc(g.g.name)} <span class="mute">(${plural(g.n, 'question')})</span></span></label>`).join('')}`).join('') || '<p>No questions have been added yet.</p>'}</div>
<fieldset class="seg" style="margin-bottom:18px"><legend>Number of questions</legend>${[10, 20, 30, 50].map(n => `<label><input type="radio" name="n" value="${n}" ${n === 10 ? 'checked' : ''}><span>${n}</span></label>`).join('')}</fieldset>
<label class="check"><input type="checkbox" name="neg"><span>Take off ¼ mark for each wrong answer</span></label><button class="btn" ${pool.length ? '' : 'disabled'}>Make the quiz</button><small class="hint">Leave every box empty to mix all subjects.</small></form></section></div>`;
  $('#mk').onsubmit = e => { e.preventDefault(); const o = new FormData(e.target); location.href = url('test.html', { mode: 'mix', from: o.getAll('g').join(',') || f?.id, n: o.get('n'), neg: o.get('neg') ? 1 : '' }); };
}).catch(e => { console.warn(e); failed(app); });
