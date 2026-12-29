// PDF reader. Phones often cannot show a PDF inside a page, so pages are drawn with PDF.js,
// which is loaded only here. If it cannot load, the visitor still gets open and download links.
import { $, $$, catalog, params, esc, icon, store, markBtn, fileName, whereName, failed, share, lockGate } from './core.js';
import { readBytes } from './lock.js';

const VER = '4.10.38', CDN = `https://cdn.jsdelivr.net/npm/pdfjs-dist@${VER}/legacy/build/`;
const main = $('#main');

async function start() {
  let c; try { c = await catalog(); } catch { main.className = 'wrap'; return failed(main); }
  const m = c.materials.find(x => x.id === params.get('id'));
  if (!m && lockGate(c, main)) return;
  if (!m || !m.file) { main.className = 'wrap'; main.innerHTML = '<div class="empty"><b>This PDF is not here any more</b>It may have been replaced or removed.<br><a class="btn" href="library.html">See all study material</a></div>'; return; }
  document.title = `${m.title} | ${c.site.name}`;
  document.body.classList.add('play');
  const last = store.state().pdf[m.id];
  main.style.padding = '0';
  main.innerHTML = `<div class="bar"><div class="wrap"><a class="icon-btn" href="library.html" aria-label="Back to study material">${icon('prev')}</a><div class="t"><b>${esc(m.title)}</b><small>${esc(whereName(c, m))}${m.sample ? ' (sample)' : ''}</small></div>${markBtn('m', m.id, m.title)}${m.lock ? '' : `<a class="icon-btn" href="${esc(m.file)}" download="${esc(fileName(m))}" aria-label="Download" title="Download">${icon('down')}</a>`}</div></div>
<div class="reader"><div class="pages" id="pages"><p class="msg" id="msg" role="status">Opening the PDF…</p></div></div>
<div class="ctl"><div class="wrap"><button class="icon-btn" id="zo" aria-label="Smaller">${icon('minus')}</button><button class="icon-btn" id="zi" aria-label="Larger">${icon('plus')}</button><span class="grow" id="pg" style="text-align:center;font-weight:600" role="status"></span><button class="btn line sm" id="sh">${icon('share')}Share</button></div></div>`;
  $('#sh').onclick = () => share(m.title, m.lock ? `“${m.title}” (for students let in to ${m.lock}):` : `Read “${m.title}” free:`);
  const box = $('#pages');
  let bytes; if (m.lock) try { bytes = await readBytes(m); } catch { return failed(box); }
  try {
    const lib = await import(CDN + 'pdf.min.mjs');
    lib.GlobalWorkerOptions.workerSrc = CDN + 'pdf.worker.min.mjs';
    const doc = await lib.getDocument({ ...(bytes ? { data: bytes.slice() } : { url: m.file }), isEvalSupported: false, cMapUrl: `https://cdn.jsdelivr.net/npm/pdfjs-dist@${VER}/cmaps/`, cMapPacked: true, standardFontDataUrl: `https://cdn.jsdelivr.net/npm/pdfjs-dist@${VER}/standard_fonts/` }).promise;
    let zoom = 1, cur = Math.min(last?.page || 1, doc.numPages);
    const first = await doc.getPage(1), base = first.getViewport({ scale: 1 });
    box.innerHTML = Array.from({ length: doc.numPages }, (_, i) => `<div class="page" data-p="${i + 1}" role="img" aria-label="Page ${i + 1}"></div>`).join('');
    const width = () => Math.min(box.clientWidth - 16, 900) * zoom;
    const size = el => { const r = el._r || base.height / base.width, w = width(); el.style.width = w + 'px'; el.style.height = w * r + 'px'; };
    const jobs = new Map();
    const paint = async el => {
      const w = Math.round(width()); if (el._w === w) return; el._w = w;
      jobs.get(el)?.cancel?.();
      const p = await doc.getPage(+el.dataset.p), v1 = p.getViewport({ scale: 1 }); el._r = v1.height / v1.width; size(el);
      const v = p.getViewport({ scale: w / v1.width * Math.min(devicePixelRatio || 1, 2) });
      const cv = document.createElement('canvas'); cv.width = v.width; cv.height = v.height;
      const job = p.render({ canvasContext: cv.getContext('2d'), viewport: v }); jobs.set(el, job);
      try { await job.promise; if (el._w === w) el.replaceChildren(cv); } catch { /* cancelled by a zoom */ }
    };
    const near = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) paint(e.target); else if (e.target._w && Math.abs(e.target.dataset.p - cur) > 6) { e.target.replaceChildren(); e.target._w = 0; } }), { rootMargin: '900px 0px' });
    const pages = $$('.page', box); pages.forEach(size);
    const label = () => { $('#pg').textContent = `Page ${cur} of ${doc.numPages}`; };
    if (cur > 1) pages[cur - 1].scrollIntoView(); label();
    pages.forEach(p => near.observe(p));
    let t; addEventListener('scroll', () => {
      const mid = innerHeight * .4, i = pages.findIndex(p => p.getBoundingClientRect().bottom > mid); if (i < 0 || i + 1 === cur) return;
      cur = i + 1; label(); clearTimeout(t); t = setTimeout(() => { store.state().pdf[m.id] = { page: cur, of: doc.numPages, at: Date.now() }; store.save(); }, 600);
    }, { passive: true });
    const setZoom = z => { const keep = cur; zoom = Math.max(.6, Math.min(3, z)); pages.forEach(p => { size(p); }); pages[keep - 1].scrollIntoView(); pages.forEach(p => { const r = p.getBoundingClientRect(); if (r.bottom > -900 && r.top < innerHeight + 900) paint(p); else { p._w = 0; p.replaceChildren(); } }); };
    $('#zi').onclick = () => setZoom(zoom * 1.25); $('#zo').onclick = () => setZoom(zoom / 1.25);
    let rw = innerWidth; addEventListener('resize', () => { if (Math.abs(innerWidth - rw) > 8) { rw = innerWidth; setZoom(zoom); } });
    store.state().pdf[m.id] = { page: cur, of: doc.numPages, at: Date.now() }; store.save();
  } catch (e) {
    console.warn(e); const at = bytes ? URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' })) : m.file;
    box.innerHTML = `<p class="msg"><b>The PDF could not be shown here.</b><br>You can still <a href="${esc(at)}" target="_blank">open it in your browser</a>${m.lock ? '' : ` or <a href="${esc(m.file)}" download="${esc(fileName(m))}">download it</a>`}.</p>`;
  }
}
start();
