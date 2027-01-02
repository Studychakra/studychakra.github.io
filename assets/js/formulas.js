import { $, $$, params, esc, plain, icon, shuffle, plural, failed, url, catalog, lockBox } from './core.js';
import { formulaCard, formulaWords, toneOf } from './formula-card.js';

const app = $('#app');
Promise.all([fetch('content/formulas.json', { cache: 'no-cache' }).then(r => r.json()), catalog()]).then(([{ items }, c]) => {
  const el = document.createElement('div'); app.before(el); lockBox(c, el);
  if (c.formulas.length) { const all = [...items, ...c.formulas]; items = [...new Set(all.map(f => f.g))].flatMap(g => all.filter(f => f.g === g)); }   // keeps each subject together
  const groups = [...new Set(items.map(f => f.g))];
  let q = params.get('q') || '', g = params.get('g') || '', cards = params.has('cards');
  const seen = new Map(), words = f => seen.get(f) || (seen.set(f, plain(formulaWords(f)).toLowerCase()), seen.get(f));
  const pick = () => { const w = q.toLowerCase().split(/\s+/).filter(Boolean); return items.filter(f => (!g || f.g === g) && w.every(x => words(f).includes(x))); };
  const shell = () => {
    app.innerHTML = `<div class="filters"><div class="row"><fieldset class="seg"><legend class="sr">View</legend><label><input type="radio" name="v" value="" ${cards ? '' : 'checked'}><span>List</span></label><label><input type="radio" name="v" value="1" ${cards ? 'checked' : ''}><span>Flash cards</span></label></fieldset></div>
<div class="two" style="grid-template-columns:1fr 1fr">${cards ? '' : `<div class="search">${icon('search')}<input type="search" id="q" value="${esc(q)}" placeholder="Search formulas" aria-label="Search formulas"></div>`}<select id="g" aria-label="Subject"><option value="">Every subject</option>${groups.map(x => `<option ${x === g ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select></div></div><div id="out"></div>`;
    $$('[name=v]').forEach(r => r.onchange = () => { cards = !!r.value; shell(); });
    $('#g').onchange = e => { g = e.target.value; body(); }; $('#q')?.addEventListener('input', e => { q = e.target.value; body(); }); body();
  };
  const body = () => { history.replaceState(null, '', url('formulas.html', { g, cards: cards ? 1 : '' })); cards ? deck() : list(); };
  const list = () => { const r = pick(); $('#out').innerHTML = `<p class="mute" role="status">${plural(r.length, 'formula')}</p>${[...new Set(r.map(f => f.g))].map(x => { const l = r.filter(f => f.g === x); return `<section class="fset" data-tone="${toneOf(x)}"><h2>${esc(x)} <small>${l.length}</small></h2><div class="formulas">${l.map(f => formulaCard(f)).join('')}</div></section>`; }).join('')}${r.length ? '' : '<div class="empty"><b>No formula matches</b>Try another word or subject.</div>'}`; };
  const deck = () => {
    q = ''; let d = shuffle(pick()), i = 0, open = false, known = 0, again = [];
    const show = () => {
      const f = d[i];
      if (!f) { $('#out').innerHTML = `<div class="flip" style="cursor:default"><h3>${known} of ${d.length} recalled</h3><div class="row" style="justify-content:center">${again.length ? '<button class="btn" id="ag">Go through the ones you missed</button>' : ''}<button class="btn line" id="nw">Shuffle all again</button></div></div>`; $('#ag')?.addEventListener('click', () => { d = shuffle(again); i = known = 0; again = []; open = false; show(); }); $('#nw').onclick = deck; return; }
      $('#out').innerHTML = `<p class="mute">Card ${i + 1} of ${d.length}</p>${open ? `<div class="formulas one">${formulaCard(f, true)}</div>` : `<button class="flip" id="fl" data-tone="${toneOf(f.g)}"><span class="fsub">${esc(f.g)}</span><h3>${esc(f.t)}</h3><span class="mute">Say or write the formula, then tap to check</span></button>`}<div class="row deck-row">${open ? '<button class="btn" id="y">I knew it</button><button class="btn line" id="n">Not yet</button>' : '<button class="btn" id="s">Show the formula</button>'}</div>`;
      const flip = () => { open = true; show(); }; $('#fl')?.addEventListener('click', flip); $('#s')?.addEventListener('click', flip);
      $('#y')?.addEventListener('click', () => { known++; i++; open = false; show(); }); $('#n')?.addEventListener('click', () => { again.push(f); i++; open = false; show(); });
    };
    show();
  };
  shell();
}).catch(() => failed(app));
